import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from '@/services/apiClient';
import { balanceChemicalEquation } from '@/services/equationBalancer';
import { MOLECULES } from '@/data/moleculesData';
import { FORMULAS } from '@/data/formulaData';
import { searchOfflineCompounds } from '@/services/offlineCompoundDb';

export type TutorLanguage = 'auto' | 'english' | 'tamil' | 'tanglish';

export interface TutorSource {
  title: string;
  url: string;
  published_at?: string | null;
  source_type?: 'web_grounding' | 'curated_database';
}

export interface TutorMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  equations?: string[];
  toolSummaries?: string[];
  sources?: TutorSource[];
  modelUsed?: string;
  detectedLanguage?: string;
  uncertaintyNote?: string | null;
  timestamp: string;
}

export interface TutorConversation {
  id: string;
  backendId?: string;
  title: string;
  preview: string;
  updatedAt: string;
  messages: TutorMessageItem[];
}

const STORAGE_KEY = '@chemlab/tutor_conversations_v2';

export const SUGGESTED_QUESTIONS: Record<TutorLanguage, string[]> = {
  auto: [
    'What is chemical bonding?',
    'Balance Fe + O2 -> Fe2O3',
    'Chemical bonding ah simple ah explain pannu',
    'இந்த reaction எப்படி நடக்கிறது? HCl + NaOH',
  ],
  english: [
    'What is chemical bonding?',
    'Balance Fe + O2 -> Fe2O3',
    'Explain Le Chatelier’s Principle',
    'Calculate pH of 0.001 M HCl',
  ],
  tamil: [
    'வேதிப் பிணைப்பு (Chemical bonding) என்றால் என்ன?',
    'இந்த reaction எப்படி நடக்கிறது? HCl + NaOH',
    'சமநிலை: Fe + O2 -> Fe2O3',
  ],
  tanglish: [
    'Chemical bonding na enna?',
    'Chemical bonding ah simple ah explain pannu.',
    'SN1 vs SN2 difference simple ah sollu.',
  ],
};

export const WELCOME_MESSAGE: TutorMessageItem = {
  id: 'm-welcome',
  role: 'assistant',
  content:
    'Hello! I am ChemLab AI Tutor. Ask general chemistry questions in **English, தமிழ், or Tanglish**, balance equations, solve numerical problems step-by-step, or switch to **Paper Assistant** to analyze research abstracts.',
  equations: ['ΔG° = ΔH° − TΔS° = −RT ln K'],
  timestamp: 'Just now',
};

export async function loadLocalConversations(): Promise<TutorConversation[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [
        {
          id: 'session-default',
          title: 'General Chemistry Session',
          preview: 'Ask a chemistry question',
          updatedAt: 'Just now',
          messages: [WELCOME_MESSAGE],
        },
      ];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback below
  }
  return [
    {
      id: 'session-default',
      title: 'General Chemistry Session',
      preview: 'Ask a chemistry question',
      updatedAt: 'Just now',
      messages: [WELCOME_MESSAGE],
    },
  ];
}

export async function saveLocalConversations(convs: TutorConversation[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function detectLocalLang(text: string, pref: TutorLanguage): string {
  if (pref !== 'auto') return pref;
  if (/[\u0B80-\u0BFF]/.test(text)) return 'tamil';
  const lower = text.toLowerCase();
  if (/\b(enna|epdi|eppadi|pannu|sollu|simple ah|na)\b/.test(lower)) return 'tanglish';
  return 'english';
}

export async function buildOfflineReply(
  message: string,
  langPref: TutorLanguage,
  paperMode: boolean
): Promise<TutorMessageItem> {
  const lang = detectLocalLang(message, langPref);
  const lower = message.toLowerCase();
  const localAnswerLabel = '**Local ChemLab answer — Gemini unavailable.**\n\n';
  const equations: string[] = [];
  const toolSummaries: string[] = [];

  if (/(->|=>|⇌|=)/.test(message) && message.includes('+')) {
    const eqMatch = message.match(
      /([A-Z][A-Za-z0-9()]*(?:\s*\+\s*[A-Z][A-Za-z0-9()]*)*\s*(?:->|=>|⇌|=)\s*[A-Z][A-Za-z0-9()]*(?:\s*\+\s*[A-Z][A-Za-z0-9()]*)*)/
    );
    const candidate = eqMatch ? eqMatch[1] : message;
    const bal = balanceChemicalEquation(candidate);
    if (bal.ok) {
      equations.push(bal.balancedEquation);
      toolSummaries.push(`Equation Balancer: ${bal.balancedEquation}`);
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content:
          localAnswerLabel +
            (lang === 'tamil'
              ? `**சமநிலைப்படுத்தப்பட்ட சமன்பாடு:** ${bal.balancedEquation}\n\n${bal.steps.map((s) => `• ${s.title}: ${s.detail}`).join('\n')}`
              : lang === 'tanglish'
              ? `**Balanced Equation:** ${bal.balancedEquation}\n\n${bal.steps.map((s) => `• ${s.detail}`).join('\n')}`
              : `**Balanced Equation:** ${bal.balancedEquation}\n\n${bal.steps.map((s) => `• **${s.title}**: ${s.detail}`).join('\n')}`),
        equations,
        toolSummaries,
        modelUsed: 'offline-deterministic-balancer',
        detectedLanguage: lang,
        uncertaintyNote: 'Backend offline — solved using local deterministic equation balancer.',
        timestamp: 'Just now',
      };
    }
  }

  const molMatch = MOLECULES.find(
    (m) => lower.includes(m.commonName.toLowerCase()) || lower.includes(m.formula.toLowerCase())
  );
  if (molMatch) {
    toolSummaries.push(`Molecular Explorer: ${molMatch.commonName} (${molMatch.formula})`);
    return {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: `${localAnswerLabel}**${molMatch.commonName} (${molMatch.formula})**\n• IUPAC: ${molMatch.iupacName}\n• Geometry: ${molMatch.geometry}\n• Molecular Weight: ${molMatch.molecularWeight.value ?? 'N/A'}\n\n${molMatch.description}`,
      equations: [`SMILES: ${molMatch.smiles}`],
      toolSummaries,
      modelUsed: 'offline-local-catalog',
      detectedLanguage: lang,
      uncertaintyNote: 'Backend server unreachable — showing verified local ChemLab data.',
      timestamp: 'Just now',
    };
  }

  const formMatch = FORMULAS.find((f) => lower.includes(f.name.toLowerCase()));
  if (formMatch) {
    equations.push(formMatch.expression);
    toolSummaries.push(`Formula Library: ${formMatch.name}`);
    return {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: `${localAnswerLabel}**${formMatch.name}**\n${formMatch.explanation}\n\n• **Units:** ${formMatch.units}\n• **Conditions:** ${formMatch.conditions}`,
      equations,
      toolSummaries,
      modelUsed: 'offline-local-catalog',
      detectedLanguage: lang,
      uncertaintyNote: 'Backend server unreachable — showing verified local Formula Library entry.',
      timestamp: 'Just now',
    };
  }

  const compoundQuery = message
    .replace(
      /^\s*(?:(?:what\s+is|what\s+are|describe|explain|tell\s+me\s+about|properties\s+of|molar\s+mass\s+of|molecular\s+formula\s+of|formula\s+of)\s+)/i,
      ''
    )
    .replace(/[?!.,;:]+$/g, '')
    .trim();
  if (compoundQuery) {
    const compounds = await searchOfflineCompounds(compoundQuery, 'All', 'All', 5);
    const compound = compounds.find((item) => {
      const query = compoundQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(query) ||
        (item.iupac_name?.toLowerCase().includes(query) ?? false) ||
        item.formula.toLowerCase() === query
      );
    });
    if (compound) {
      toolSummaries.push(`Offline Compound Database: ${compound.name} (${compound.formula})`);
      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: `${localAnswerLabel}**${compound.name} (${compound.formula})**\n• IUPAC: ${compound.iupac_name ?? 'Not listed'}\n• Molecular weight: ${compound.molecular_weight ?? 'Not listed'} g/mol\n• Category: ${compound.category}\n\n${compound.description ?? 'No additional description is available in the local compound database.'}`,
        equations,
        toolSummaries,
        modelUsed: 'offline-compound-database',
        detectedLanguage: lang,
        uncertaintyNote: 'Answered from ChemLab local compound data; Gemini was not used.',
        timestamp: 'Just now',
      };
    }
  }

  const offlineMsg =
    paperMode
      ? 'Paper Assistant requires the ChemLab FastAPI + Gemini backend to analyze full research abstracts. Start the backend server (`uvicorn app.main:app`) to enable live Gemini analysis.'
      : lang === 'tamil'
      ? 'ChemLab FastAPI + Gemini சேவையகம் தற்போது இணைக்கப்படவில்லை. சமன்பாடு சமநிலை (எ.கா: `Fe + O2 -> Fe2O3`) போன்ற கணக்கீடுகள் ஆஃப்லைனிலும் இயங்கும்.'
      : lang === 'tanglish'
      ? 'ChemLab FastAPI + Gemini backend server ippo connect aagala. Backend start panna udane full Gemini + Google Search answers kedaikkum. Equation balancing (`Fe + O2 -> Fe2O3`) offline-layum work aagum!'
      : 'ChemLab FastAPI + Gemini backend is currently unreachable. Start the FastAPI server for live Gemini & Google Search Grounding answers. Offline deterministic equation balancing (`Fe + O2 -> Fe2O3`) remains available.';

  return {
    id: `a-${Date.now()}`,
    role: 'assistant',
    content: `${localAnswerLabel}${offlineMsg}`,
    modelUsed: 'offline-fallback',
    detectedLanguage: lang,
    uncertaintyNote: 'Backend unreachable — offline fallback active.',
    timestamp: 'Just now',
  };
}

export async function sendTutorMessage(params: {
  conversationId?: string;
  message: string;
  language: TutorLanguage;
  enableGrounding: boolean;
  paperMode: boolean;
}): Promise<{ backendConversationId?: string; reply: TutorMessageItem }> {
  try {
    const data = await apiRequest<{
      conversation_id?: string;
      message: {
        id: string;
        content: string;
        equations?: string[];
        tool_results?: { summary: string }[];
        sources?: TutorSource[];
        model_used?: string;
        detected_language?: string;
        uncertainty_note?: string | null;
      };
    }>('/api/ai/chat', {
      method: 'POST',
      timeoutMs: 4000,
      body: {
        conversation_id: params.conversationId ?? null,
        message: params.message,
        language: params.language,
        enable_grounding: params.enableGrounding,
        paper_mode: params.paperMode,
      },
    });

    const m = data.message;
    return {
      backendConversationId: data.conversation_id,
      reply: {
        id: m.id,
        role: 'assistant',
        content: m.content,
        equations: m.equations ?? [],
        toolSummaries: (m.tool_results ?? []).map((t: { summary: string }) => t.summary),
        sources: m.sources ?? [],
        modelUsed: m.model_used,
        detectedLanguage: m.detected_language,
        uncertaintyNote: m.uncertainty_note,
        timestamp: 'Just now',
      },
    };
  } catch {
    return {
      reply: await buildOfflineReply(params.message, params.language, params.paperMode),
    };
  }
}

export async function renameBackendConversation(
  backendId: string,
  title: string
): Promise<void> {
  try {
    await apiRequest(`/api/ai/conversations/${backendId}`, {
      method: 'PATCH',
      body: { title },
    });
  } catch {
    // Local rename still persists
  }
}

export async function deleteBackendConversation(backendId: string): Promise<void> {
  try {
    await apiRequest(`/api/ai/conversations/${backendId}`, {
      method: 'DELETE',
    });
  } catch {
    // Local delete still persists
  }
}
