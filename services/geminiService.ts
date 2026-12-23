import { ApiError, apiRequest } from '@/services/apiClient';
import { buildOfflineReply } from '@/services/aiTutorService';

export type ChemAIMode =
  | 'tutor'
  | 'mechanism'
  | 'lab-partner'
  | 'mistake-analyzer'
  | 'lab-report';

export interface ChemAIResponse {
  text: string;
  mode: ChemAIMode;
  model: string;
  isFallback: boolean;
  detectedLanguage?: 'english' | 'tamil' | 'tanglish';
  error?: string;
}

export interface ChemAIHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface MechanismStep {
  stepNumber: number;
  title: string;
  electronFlow: string;
  intermediateOrState: string;
  explanation: string;
}

export interface MechanismStepsResponse {
  reactionName: string;
  summary: string;
  steps: MechanismStep[];
  isFallback: boolean;
  model?: string;
  detectedLanguage?: 'english' | 'tamil' | 'tanglish';
  error?: string;
}

interface ChemistryAIResponse {
  text: string;
  mode: ChemAIMode;
  model: string;
  steps: MechanismStep[];
  detected_language: 'english' | 'tamil' | 'tanglish';
}

const ERROR_MESSAGES: Record<string, string> = {
  authentication: 'The AI service credentials are invalid. Please contact support.',
  rate_limit: 'The AI service is busy. Please wait a moment and try again.',
  model_unavailable: 'The configured AI model is unavailable. Please contact support.',
  invalid_request: 'The AI service could not process that question. Please rephrase it.',
  timeout: 'The chemistry request took too long. Please try again.',
  network_error: 'Could not connect to the chemistry server. Check your connection.',
  server_error: 'The chemistry service is temporarily unavailable. Please try again.',
  not_configured: 'Live AI is not configured on the chemistry server.',
  empty_response: 'The AI returned an empty answer. Please try again.',
  invalid_response: 'The AI returned an incomplete answer. Please try again.',
};

function isApiConfigured(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_API_URL?.trim());
}

export function isBackendUrlConfigured(): boolean {
  return isApiConfigured();
}

function getErrorDetails(error: unknown): { code: string; status: number; message: string } {
  if (error instanceof ApiError) {
    const code = error.code in ERROR_MESSAGES ? error.code : 'server_error';
    return {
      code,
      status: error.status,
      message: ERROR_MESSAGES[code],
    };
  }
  return {
    code: 'network_error',
    status: 0,
    message: ERROR_MESSAGES.network_error,
  };
}

async function requestChemistryAI(
  prompt: string,
  mode: ChemAIMode,
  history: ChemAIHistoryMessage[]
): Promise<ChemistryAIResponse> {
  return apiRequest<ChemistryAIResponse>('/api/ai/chemistry', {
    method: 'POST',
    timeoutMs: 25000,
    body: { prompt, mode, history: history.slice(-6) },
  });
}

export function sanitizeChemAIText(raw: string): string {
  if (!raw) return '';
  let text = raw.replace(/```[a-zA-Z0-9_-]*\s*\n?/g, '').replace(/```/g, '').trim();

  if (text.startsWith('{') && text.endsWith('}')) {
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      if (typeof parsed.text === 'string' && parsed.text.trim()) {
        text = parsed.text.trim();
      } else if (typeof parsed.summary === 'string' && parsed.summary.trim()) {
        text = parsed.summary.trim();
      }
    } catch {
      // Keep original text if not valid JSON
    }
  }
  text = text
    .replace(/\\ce\{([^}]+)\}/g, '$1')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\rightleftharpoons/g, '⇌')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\times/g, '×')
    .replace(/\$([^$]+)\$/g, '$1');
  text = text.replace(/^#{1,6}\s+/gm, '');
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

export async function checkBackendHealth(): Promise<boolean> {
  if (!isApiConfigured()) return false;
  try {
    const res = await apiRequest<{ status?: string }>('/api/v1/health', {
      method: 'GET',
      timeoutMs: 5000,
    });
    return res?.status === 'ok';
  } catch {
    return false;
  }
}

function logFailure(error: unknown, elapsedMs: number): string {
  const details = getErrorDetails(error);
  console.warn(
    '[ChemLab AI]',
    JSON.stringify({
      model: 'backend-configured',
      duration_ms: elapsedMs,
      http_status: details.status || null,
      category: details.code,
      message: details.message,
    })
  );
  return details.message;
}

function buildOfflineAskFallback(
  prompt: string,
  mode: ChemAIMode,
  reason: string
): ChemAIResponse {
  const topic = prompt.trim() || 'your chemistry question';
  const fallbackByMode: Record<ChemAIMode, string> = {
    tutor: `Live chemistry AI is unavailable: ${reason} You can still use ChemLab's offline formula library and calculators.`,
    mechanism: `Live mechanism help is unavailable: ${reason} Review the reaction's nucleophile, electrophile, and intermediates.`,
    'lab-partner': `Live lab help is unavailable: ${reason} Follow your institution's lab safety procedures.`,
    'mistake-analyzer': `Live error analysis for "${topic}" is unavailable: ${reason} Recheck measurements, units, and procedure.`,
    'lab-report': `Live report assistance is unavailable: ${reason}\n\nAim: ${topic}\nObservations:\nCalculation:\nConclusion:`,
  };

  return {
    text: fallbackByMode[mode],
    mode,
    model: 'offline-fallback',
    isFallback: true,
    error: reason,
  };
}

function buildOfflineMechanismFallback(
  reactionName: string,
  reason: string
): MechanismStepsResponse {
  return {
    reactionName: reactionName.trim() || 'Chemical Reaction',
    summary: `Live mechanism help is unavailable: ${reason}`,
    steps: [],
    isFallback: true,
    error: reason,
  };
}

export async function askChemAI(
  prompt: string,
  mode: ChemAIMode = 'tutor',
  history: ChemAIHistoryMessage[] = []
): Promise<ChemAIResponse> {
  const cleanPrompt = prompt.trim();
  if (!cleanPrompt) {
    return buildOfflineAskFallback('', mode, 'Enter a chemistry question first.');
  }

  const started = Date.now();
  try {
    const response = await requestChemistryAI(cleanPrompt, mode, history);
    return {
      text: response.text,
      mode,
      model: response.model,
      isFallback: false,
      detectedLanguage: response.detected_language,
    };
  } catch (error) {
    const reason = logFailure(error, Date.now() - started);
    const localReply = await buildOfflineReply(cleanPrompt, 'auto', false);
    return {
      text: localReply.content,
      mode,
      model: localReply.modelUsed ?? 'offline-fallback',
      isFallback: true,
      error: reason,
    };
  }
}

export async function getMechanismSteps(
  reactionName: string,
  history: ChemAIHistoryMessage[] = []
): Promise<MechanismStepsResponse> {
  const cleanName = reactionName.trim();
  if (!cleanName) {
    return buildOfflineMechanismFallback('', 'Enter a reaction name first.');
  }

  const started = Date.now();
  try {
    const response = await requestChemistryAI(cleanName, 'mechanism', history);
    return {
      reactionName: cleanName,
      summary: response.text,
      steps: response.steps,
      isFallback: false,
      model: response.model,
      detectedLanguage: response.detected_language,
    };
  } catch (error) {
    const reason = logFailure(error, Date.now() - started);
    const localReply = await buildOfflineReply(cleanName, 'auto', false);
    return {
      reactionName: cleanName,
      summary: localReply.content,
      steps: [],
      isFallback: true,
      model: localReply.modelUsed ?? 'offline-fallback',
      error: reason,
    };
  }
}
