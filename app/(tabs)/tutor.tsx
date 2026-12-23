import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChemLabTheme } from '@/context/ThemeContext';
import {
  askChemAI,
  checkBackendHealth,
  ChemAIHistoryMessage,
  ChemAIMode,
  getMechanismSteps,
  isBackendUrlConfigured,
  MechanismStep,
  sanitizeChemAIText,
} from '@/services/geminiService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';

interface TutorModeOption {
  id: ChemAIMode;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  placeholder: string;
  prompts: string[];
}

const TUTOR_MODES: TutorModeOption[] = [
  {
    id: 'tutor',
    label: 'Ask Doubt',
    icon: 'chatbubble-ellipses-outline',
    placeholder: 'Ask any chemistry question or balance an equation...',
    prompts: [
      'Explain SN1 vs SN2 simply',
      'Balance: Fe + O₂ → Fe₂O₃',
      "What is Le Chatelier's principle?",
    ],
  },
  {
    id: 'mechanism',
    label: 'Mechanism',
    icon: 'git-branch-outline',
    placeholder: 'Enter reaction name (e.g. Aldol Condensation)...',
    prompts: [
      'SN2 reaction of CH₃Br with OH⁻',
      'Aldol condensation of acetaldehyde',
      'Friedel-Crafts acylation of benzene',
    ],
  },
  {
    id: 'mistake-analyzer',
    label: 'Lab Mistake',
    icon: 'alert-circle-outline',
    placeholder: 'Describe what went wrong in your experiment...',
    prompts: [
      'Why did my titration turn dark pink?',
      'Why is my recrystallization yield low?',
      'Why did my pH meter reading drift?',
    ],
  },
  {
    id: 'lab-report',
    label: 'Lab Report',
    icon: 'document-text-outline',
    placeholder: 'Paste your lab readings to format a report...',
    prompts: [
      'Titration: 25 mL 0.1M HCl vs 24.8 mL NaOH',
      'Exothermic Mg + HCl temperature rise 24°C to 38°C',
      'Pb(NO₃)₂ + 2KI yellow PbI₂ precipitate',
    ],
  },
];

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  mode: ChemAIMode;
  text: string;
  mechanismSteps?: MechanismStep[];
  isFallback?: boolean;
  model?: string;
  error?: string;
  detectedLanguage?: 'english' | 'tamil' | 'tanglish';
  timestamp: string;
}

const INITIAL_GREETING: ChatEntry = {
  id: 'welcome-1',
  role: 'assistant',
  mode: 'tutor',
  text: 'Welcome to ChemLab AI Hub. Choose a mode above — Ask Doubt, Mechanism, Lab Mistake, or Lab Report — or tap any quick prompt below to start.',
  timestamp: 'Ready',
};

function isEquationLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return (
    trimmed.includes('→') ||
    trimmed.includes('->') ||
    trimmed.includes('⇌') ||
    trimmed.includes('=>') ||
    /^[A-Z0-9][A-Za-z0-9₀-₉⁺⁻()\s+]+=\s*[A-Za-z0-9₀-₉⁺⁻()\s+]+$/.test(trimmed)
  );
}

export default function TutorScreen() {
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();
  const { topic, prompt: promptParam } = useLocalSearchParams<{
    topic?: string;
    prompt?: string;
  }>();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [activeMode, setActiveMode] = useState<ChemAIMode>('tutor');
  const [messages, setMessages] = useState<ChatEntry[]>([INITIAL_GREETING]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    const incoming = (typeof topic === 'string' && topic.trim()) ||
      (typeof promptParam === 'string' && promptParam.trim());
    if (incoming) {
      setInputText(incoming);
    }
  }, [topic, promptParam]);

  useEffect(() => {
    let mounted = true;
    checkBackendHealth().then((ok) => {
      if (mounted) setBackendOnline(ok);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const currentModeConfig =
    TUTOR_MODES.find((m) => m.id === activeMode) ?? TUTOR_MODES[0];

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 90);
  };

  const handleSend = async (overrideText?: string) => {
    const prompt = (overrideText ?? inputText).trim();
    if (!prompt || sendingRef.current) return;
    sendingRef.current = true;
    const history: ChemAIHistoryMessage[] = messages
      .filter((entry) => entry.id !== INITIAL_GREETING.id)
      .slice(-6)
      .map((entry) => ({
        role: entry.role,
        content: entry.text.slice(-4000),
      }));

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatEntry = {
      id: `u-${Date.now()}`,
      role: 'user',
      mode: activeMode,
      text: prompt,
      timestamp: nowLabel,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setInputText('');
    setSending(true);
    scrollToBottom();

    try {
      if (activeMode === 'mechanism') {
        const mech = await getMechanismSteps(prompt, history);
        const aiMsg: ChatEntry = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: 'mechanism',
          text: mech.summary,
          mechanismSteps: mech.steps,
          isFallback: mech.isFallback,
          model: mech.model ?? (mech.isFallback ? 'offline-fallback' : 'gemini'),
          error: mech.error,
          detectedLanguage: mech.detectedLanguage,
          timestamp: nowLabel,
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        const res = await askChemAI(prompt, activeMode, history);
        const aiMsg: ChatEntry = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: activeMode,
          text: res.text,
          isFallback: res.isFallback,
          model: res.model,
          error: res.error,
          detectedLanguage: res.detectedLanguage,
          timestamp: nowLabel,
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: activeMode,
          text: 'Could not complete the chemistry request.',
          error: error instanceof Error ? error.message : 'Please check your connection and try again.',
          isFallback: true,
          timestamp: nowLabel,
        },
      ]);
    } finally {
      sendingRef.current = false;
      setSending(false);
      scrollToBottom();
    }
  };

  const handleToggleSpeak = (entry: ChatEntry) => {
    if (speakingId === entry.id) {
      Speech.stop();
      setSpeakingId(null);
      return;
    }

    Speech.stop();
    const stepText = entry.mechanismSteps
      ? entry.mechanismSteps
          .map((s) => `Step ${s.stepNumber}: ${s.title}. ${s.explanation}`)
          .join(' ')
      : '';
    const spoken = `${entry.text} ${stepText}`.replace(/[*`#]/g, '').trim();
    if (!spoken) return;

    setSpeakingId(entry.id);
    Speech.speak(spoken, {
      language: entry.detectedLanguage === 'tamil' || entry.detectedLanguage === 'tanglish'
        ? 'ta-IN'
        : 'en-US',
      rate: 0.98,
      onDone: () => setSpeakingId((curr) => (curr === entry.id ? null : curr)),
      onStopped: () => setSpeakingId((curr) => (curr === entry.id ? null : curr)),
      onError: () => setSpeakingId((curr) => (curr === entry.id ? null : curr)),
    });
  };

  const handleCopy = async (entry: ChatEntry) => {
    const stepsText = entry.mechanismSteps
      ? '\n\n' +
        entry.mechanismSteps
          .map(
            (s) =>
              `Step ${s.stepNumber}: ${s.title}\nElectron Flow: ${s.electronFlow}\nSpecies: ${s.intermediateOrState}\n${s.explanation}`
          )
          .join('\n\n')
      : '';
    await Clipboard.setStringAsync(`${entry.text}${stepsText}`);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId((curr) => (curr === entry.id ? null : curr)), 1600);
  };

  const handleClearChat = () => {
    Speech.stop();
    setSpeakingId(null);
    setMessages([INITIAL_GREETING]);
  };

  const renderMessageText = (text: string, isUser: boolean) => {
    const baseColor = isUser ? '#04121F' : theme.colors.text;
    const displayText = isUser ? text : sanitizeChemAIText(text);
    const lines = displayText.split('\n');

    return (
      <View style={{ gap: 4 }}>
        {lines.map((line, lineIdx) => {
          if (isEquationLine(line) && !isUser) {
            return (
              <View
                key={lineIdx}
                style={[
                  styles.equationBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.glassBorder,
                  },
                ]}>
                <Text
                  style={{
                    color: theme.colors.primary,
                    fontFamily: 'SpaceMono',
                    fontSize: 13,
                    fontWeight: '700',
                  }}>
                  {line}
                </Text>
              </View>
            );
          }

          const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
          return (
            <Text key={lineIdx} style={[theme.typography.body, { color: baseColor }]}>
              {parts.map((part, idx) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return (
                    <Text key={idx} style={{ fontWeight: '700', color: baseColor }}>
                      {part.slice(2, -2)}
                    </Text>
                  );
                }
                if (part.startsWith('`') && part.endsWith('`')) {
                  return (
                    <Text
                      key={idx}
                      style={{
                        fontFamily: 'SpaceMono',
                        fontSize: 13,
                        color: isUser ? '#04121F' : theme.colors.primary,
                        fontWeight: '700',
                      }}>
                      {part.slice(1, -1)}
                    </Text>
                  );
                }
                return <Text key={idx}>{part}</Text>;
              })}
            </Text>
          );
        })}
      </View>
    );
  };

  const tabBarClearance = Math.max(insets.bottom, 8) + 64;
  const backendUrlConfigured = isBackendUrlConfigured();

  return (
    <ScreenContainer scrollable={false} contentStyle={{ paddingBottom: tabBarClearance }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleWrap}>
            <View style={[styles.aiBadge, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="sparkles" size={18} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[theme.typography.h2, { color: theme.colors.text }]} numberOfLines={1}>
                ChemLab AI Hub
              </Text>
              <Text
                style={[theme.typography.label, { color: theme.colors.textSecondary }]}
                numberOfLines={1}>
                {backendOnline === true
                  ? 'Live Gemini AI Connected'
                  : backendUrlConfigured
                    ? backendOnline === false
                      ? 'Backend unreachable · Local answers active'
                      : 'Checking AI server...'
                    : 'Local answers available'}{' '}
                · {currentModeConfig.label}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleClearChat}
            accessibilityRole="button"
            accessibilityLabel="Clear chat"
            style={[
              styles.clearBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
              },
            ]}>
            <Ionicons name="trash-outline" size={15} color={theme.colors.primary} />
            <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
              Clear Chat
            </Text>
          </Pressable>
        </View>

        {/* Top Mode Switcher Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modeScroll}
          style={styles.modeStrip}>
          {TUTOR_MODES.map((m) => {
            const active = activeMode === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setActiveMode(m.id)}
                style={[
                  styles.modePill,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Ionicons
                  name={m.icon}
                  size={15}
                  color={active ? '#04121F' : theme.colors.textSecondary}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    {
                      color: active ? '#04121F' : theme.colors.text,
                      fontWeight: '700',
                    },
                  ]}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 1-Tap Quick Prompt Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickScroll}
          style={styles.quickStrip}>
          {currentModeConfig.prompts.map((q) => (
            <Pressable
              key={q}
              onPress={() => handleSend(q)}
              disabled={sending}
              style={[
                styles.quickChip,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderColor: 'rgba(6, 182, 212, 0.35)',
                  opacity: sending ? 0.5 : 1,
                },
              ]}>
              <Ionicons name="flash-outline" size={13} color={theme.colors.primary} />
              <Text
                style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '600' }]}>
                {q}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Chat Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          onContentSizeChange={() => {
            if (sendingRef.current) scrollRef.current?.scrollToEnd({ animated: true });
          }}>
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSpeaking = speakingId === msg.id;

            return (
              <View
                key={msg.id}
                style={[
                  styles.msgRow,
                  { justifyContent: isUser ? 'flex-end' : 'flex-start' },
                ]}>
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: isUser
                        ? theme.colors.primary
                        : theme.colors.surface,
                      borderColor: isUser
                        ? theme.colors.primary
                        : theme.colors.glassBorder,
                    },
                  ]}>
                  {!isUser ? (
                    <View style={styles.bubbleMeta}>
                      <Badge
                        label={
                          TUTOR_MODES.find((m) => m.id === msg.mode)?.label ?? 'AI'
                        }
                        color={theme.colors.primary}
                      />
                      {msg.isFallback ? (
                        <Badge label="Local ChemLab" color={theme.colors.accentAmber} />
                      ) : (
                        <Badge label="Gemini" color={theme.colors.success} />
                      )}
                      <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                        {msg.timestamp}
                      </Text>
                    </View>
                  ) : null}

                  {renderMessageText(msg.text, isUser)}
                  {!isUser && msg.error ? (
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.accentAmber, lineHeight: 18 },
                      ]}>
                      {msg.error}
                    </Text>
                  ) : null}

                  {/* Structured Mechanism Step Cards */}
                  {!isUser && msg.mechanismSteps && msg.mechanismSteps.length > 0 ? (
                    <View style={styles.mechList}>
                      {msg.mechanismSteps.map((step) => (
                        <GlassCard
                          key={step.stepNumber}
                          accentColor={theme.colors.primary}
                          style={styles.mechCard}>
                          <View style={styles.mechTop}>
                            <Badge
                              label={`Step ${step.stepNumber}`}
                              color={theme.colors.primary}
                            />
                            <Text
                              style={[
                                theme.typography.caption,
                                { color: theme.colors.text, fontWeight: '700', flex: 1 },
                              ]}>
                              {step.title}
                            </Text>
                          </View>
                          <Text
                            style={{
                              color: theme.colors.primary,
                              fontFamily: 'SpaceMono',
                              fontSize: 12,
                              marginTop: 6,
                            }}>
                            {step.electronFlow}
                          </Text>
                          <Text
                            style={[
                              theme.typography.caption,
                              { color: theme.colors.secondary, fontWeight: '600', marginTop: 4 },
                            ]}>
                            Key Species: {step.intermediateOrState}
                          </Text>
                          <Text
                            style={[
                              theme.typography.caption,
                              { color: theme.colors.textSecondary, marginTop: 4, lineHeight: 18 },
                            ]}>
                            {step.explanation}
                          </Text>
                        </GlassCard>
                      ))}
                    </View>
                  ) : null}

                  {/* Assistant Action Bar: Voice Playback + Copy */}
                  {!isUser ? (
                    <View style={styles.bubbleActions}>
                      <Pressable
                        onPress={() => handleToggleSpeak(msg)}
                        style={[
                          styles.actionBtn,
                          {
                            backgroundColor: isSpeaking
                              ? theme.colors.primarySoft
                              : theme.colors.backgroundSecondary,
                            borderColor: isSpeaking
                              ? theme.colors.primary
                              : theme.colors.border,
                          },
                        ]}>
                        <Ionicons
                          name={isSpeaking ? 'stop-circle-outline' : 'volume-high-outline'}
                          size={15}
                          color={theme.colors.primary}
                        />
                        <Text
                          style={[
                            theme.typography.label,
                            { color: theme.colors.primary, fontWeight: '700' },
                          ]}>
                          {isSpeaking ? 'Stop' : 'Listen'}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => handleCopy(msg)}
                        style={[
                          styles.actionBtn,
                          {
                            backgroundColor: theme.colors.backgroundSecondary,
                            borderColor: theme.colors.border,
                          },
                        ]}>
                        <Ionicons
                          name={copiedId === msg.id ? 'checkmark-outline' : 'copy-outline'}
                          size={14}
                          color={theme.colors.textSecondary}
                        />
                        <Text
                          style={[
                            theme.typography.label,
                            { color: theme.colors.textSecondary },
                          ]}>
                          {copiedId === msg.id ? 'Copied' : 'Copy'}
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}

          {sending ? (
            <View style={[styles.loadingRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder }]}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Preparing your chemistry answer...
              </Text>
            </View>
          ) : null}
        </ScrollView>

        {/* Input Bar */}
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder={currentModeConfig.placeholder}
            placeholderTextColor={theme.colors.textMuted}
            multiline
            maxLength={600}
            style={[styles.input, { color: theme.colors.text }]}
          />
          <Pressable
            onPress={() => handleSend()}
            disabled={!inputText.trim() || sending}
            accessibilityLabel="Send message"
            style={[
              styles.sendBtn,
              {
                backgroundColor:
                  inputText.trim() && !sending
                    ? theme.colors.primary
                    : theme.colors.backgroundSecondary,
              },
            ]}>
            <Ionicons
              name="send"
              size={17}
              color={inputText.trim() && !sending ? '#04121F' : theme.colors.textMuted}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingRight: 52,
    marginBottom: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  aiBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  modeStrip: {
    maxHeight: 42,
    marginHorizontal: -16,
    marginBottom: 8,
  },
  modeScroll: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  quickStrip: {
    maxHeight: 38,
    marginHorizontal: -16,
    marginBottom: 10,
  },
  quickScroll: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    gap: 12,
    paddingBottom: 12,
  },
  msgRow: {
    flexDirection: 'row',
  },
  bubble: {
    maxWidth: '90%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  equationBox: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginVertical: 2,
  },
  mechList: {
    gap: 8,
    marginTop: 4,
  },
  mechCard: {
    padding: 10,
  },
  mechTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bubbleActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
  },
  input: {
    flex: 1,
    maxHeight: 96,
    fontSize: 14,
    paddingVertical: 4,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
