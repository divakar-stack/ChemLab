import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Modal,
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
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChemLabTheme } from '@/context/ThemeContext';
import {
  SUGGESTED_QUESTIONS,
  TutorConversation,
  TutorLanguage,
  TutorMessageItem,
  WELCOME_MESSAGE,
  deleteBackendConversation,
  loadLocalConversations,
  renameBackendConversation,
  saveLocalConversations,
  sendTutorMessage,
} from '@/services/aiTutorService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';

const LANGUAGES: { id: TutorLanguage; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'english', label: 'English' },
  { id: 'tamil', label: 'தமிழ்' },
  { id: 'tanglish', label: 'Tanglish' },
];

export default function TutorScreen() {
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [sessions, setSessions] = useState<TutorConversation[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('session-default');
  const [inputText, setInputText] = useState('');
  const [language, setLanguage] = useState<TutorLanguage>('auto');
  const [enableGrounding, setEnableGrounding] = useState(true);
  const [paperMode, setPaperMode] = useState(false);

  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [voiceNotice, setVoiceNotice] = useState(false);

  useEffect(() => {
    loadLocalConversations().then((loaded) => {
      setSessions(loaded);
      if (loaded[0]) setActiveSessionId(loaded[0].id);
    });
  }, []);

  useEffect(() => {
    if (typeof topic === 'string' && topic.trim().length > 0) {
      setInputText(topic.trim());
    }
  }, [topic]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ??
    sessions[0] ?? {
      id: 'session-default',
      title: 'General Chemistry Session',
      preview: '',
      updatedAt: 'Just now',
      messages: [WELCOME_MESSAGE],
    };

  const updateAndPersist = (updater: (prev: TutorConversation[]) => TutorConversation[]) => {
    setSessions((prev) => {
      const next = updater(prev);
      saveLocalConversations(next);
      return next;
    });
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || sending) return;

    const userMsg: TutorMessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: 'Just now',
    };

    const targetId = activeSession.id;
    const backendCid = activeSession.backendId;

    updateAndPersist((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: s.messages.length <= 1 ? text.slice(0, 42) : s.title,
              preview: text,
              updatedAt: 'Just now',
              messages: [...s.messages, userMsg],
            }
          : s
      )
    );
    if (!overrideText) setInputText('');

    setSending(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

    const res = await sendTutorMessage({
      conversationId: backendCid,
      message: text,
      language,
      enableGrounding,
      paperMode,
    });

    updateAndPersist((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              backendId: res.backendConversationId ?? s.backendId,
              messages: [...s.messages, res.reply],
            }
          : s
      )
    );
    setSending(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleRetry = (assistantIndex: number) => {
    const prevUser = [...activeSession.messages]
      .slice(0, assistantIndex)
      .reverse()
      .find((m) => m.role === 'user');
    if (prevUser) {
      handleSend(prevUser.content);
    }
  };

  const handleCopy = async (msg: TutorMessageItem) => {
    await Clipboard.setStringAsync(msg.content);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId((curr) => (curr === msg.id ? null : curr)), 1800);
  };

  const startNewChat = () => {
    const newSession: TutorConversation = {
      id: `session-${Date.now()}`,
      title: 'New Chemistry Session',
      preview: 'Ask a chemistry question',
      updatedAt: 'Just now',
      messages: [WELCOME_MESSAGE],
    };
    updateAndPersist((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setHistoryVisible(false);
  };

  const clearCurrentChat = () => {
    updateAndPersist((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, messages: [], preview: 'Cleared conversation' }
          : s
      )
    );
  };

  const commitRename = (session: TutorConversation) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      updateAndPersist((prev) =>
        prev.map((s) => (s.id === session.id ? { ...s, title: trimmed } : s))
      );
      if (session.backendId) {
        renameBackendConversation(session.backendId, trimmed);
      }
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const removeConversation = (session: TutorConversation) => {
    if (session.backendId) {
      deleteBackendConversation(session.backendId);
    }
    updateAndPersist((prev) => {
      const remaining = prev.filter((s) => s.id !== session.id);
      if (remaining.length === 0) {
        const fresh: TutorConversation = {
          id: `session-${Date.now()}`,
          title: 'General Chemistry Session',
          preview: 'Ask a chemistry question',
          updatedAt: 'Just now',
          messages: [WELCOME_MESSAGE],
        };
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (session.id === activeSession.id) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const renderFormattedContent = (text: string, isUser: boolean) => {
    const baseColor = isUser ? '#04111E' : theme.colors.text;
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return (
      <Text style={[theme.typography.body, { color: baseColor }]}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <Text key={idx} style={{ fontWeight: '700', color: baseColor }}>
                {part.slice(2, -2)}
              </Text>
            );
          }
          return <Text key={idx}>{part}</Text>;
        })}
      </Text>
    );
  };

  const tabBarClearance = Math.max(insets.bottom, 8) + 64;
  const suggestedList = SUGGESTED_QUESTIONS[language] ?? SUGGESTED_QUESTIONS.auto;

  return (
    <ScreenContainer scrollable={false} contentStyle={{ paddingBottom: tabBarClearance }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}>
        {/* Top Bar */}
        <View style={styles.header}>
          <View style={styles.titleWrap}>
            <View style={[styles.aiBadge, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="sparkles" size={18} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[theme.typography.h2, { color: theme.colors.text }]} numberOfLines={1}>
                AI Tutor
              </Text>
              <Text style={[theme.typography.label, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {activeSession.title}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={startNewChat}
              accessibilityRole="button"
              accessibilityLabel="New chat"
              style={[
                styles.iconOnlyBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
              ]}>
              <Ionicons name="add" size={20} color={theme.colors.primary} />
            </Pressable>
            <Pressable
              onPress={() => setHistoryVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Conversation history"
              style={[
                styles.iconOnlyBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
              ]}>
              <Ionicons name="time-outline" size={18} color={theme.colors.text} />
            </Pressable>
            <Pressable
              onPress={clearCurrentChat}
              accessibilityRole="button"
              accessibilityLabel="Clear chat"
              style={[
                styles.iconOnlyBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
              ]}>
              <Ionicons name="trash-outline" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Language, Grounding & Paper Mode Controls */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.controlsScroll}
          style={{ flexGrow: 0, marginBottom: 8 }}>
          {LANGUAGES.map((lang) => {
            const active = language === lang.id;
            return (
              <Pressable
                key={lang.id}
                onPress={() => setLanguage(lang.id)}
                style={[
                  styles.miniChip,
                  {
                    backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    theme.typography.label,
                    { color: active ? theme.colors.primary : theme.colors.textSecondary },
                  ]}>
                  {lang.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => setEnableGrounding((g) => !g)}
            style={[
              styles.miniChip,
              {
                backgroundColor: enableGrounding ? theme.colors.secondarySoft : theme.colors.surface,
                borderColor: enableGrounding ? theme.colors.secondary : theme.colors.border,
              },
            ]}>
            <Ionicons
              name="globe-outline"
              size={13}
              color={enableGrounding ? theme.colors.secondary : theme.colors.textMuted}
            />
            <Text
              style={[
                theme.typography.label,
                { color: enableGrounding ? theme.colors.secondary : theme.colors.textSecondary },
              ]}>
              Search {enableGrounding ? 'ON' : 'OFF'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPaperMode((p) => !p)}
            style={[
              styles.miniChip,
              {
                backgroundColor: paperMode ? `${theme.colors.accentViolet}22` : theme.colors.surface,
                borderColor: paperMode ? theme.colors.accentViolet : theme.colors.border,
              },
            ]}>
            <Ionicons
              name="document-text-outline"
              size={13}
              color={paperMode ? theme.colors.accentViolet : theme.colors.textMuted}
            />
            <Text
              style={[
                theme.typography.label,
                { color: paperMode ? theme.colors.accentViolet : theme.colors.textSecondary },
              ]}>
              Paper Assistant
            </Text>
          </Pressable>
        </ScrollView>

        {voiceNotice ? (
          <View
            style={[
              styles.noticeBanner,
              { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
            ]}>
            <Ionicons name="mic-outline" size={16} color={theme.colors.primary} />
            <Text style={[theme.typography.caption, { color: theme.colors.text, flex: 1 }]}>
              Voice input UI placeholder — speech-to-text will be added in a future update.
            </Text>
            <Pressable onPress={() => setVoiceNotice(false)} hitSlop={8}>
              <Ionicons name="close" size={16} color={theme.colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {/* Chat Stream */}
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.chatList}>
          {activeSession.messages.length === 0 ? (
            <EmptyState
              title="Conversation cleared"
              message="Ask any chemistry question in English, Tamil, or Tanglish."
              actionLabel="Restore Welcome"
              onAction={() =>
                updateAndPersist((prev) =>
                  prev.map((s) =>
                    s.id === activeSession.id ? { ...s, messages: [WELCOME_MESSAGE] } : s
                  )
                )
              }
            />
          ) : (
            activeSession.messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <View
                  key={msg.id}
                  style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowAssistant]}>
                  <View
                    style={[
                      styles.bubble,
                      isUser
                        ? { backgroundColor: theme.colors.primary, borderBottomRightRadius: 4 }
                        : {
                            backgroundColor: theme.colors.surface,
                            borderColor: theme.colors.glassBorder,
                            borderWidth: 1,
                            borderBottomLeftRadius: 4,
                          },
                    ]}>
                    {renderFormattedContent(msg.content, isUser)}

                    {/* Equations */}
                    {msg.equations && msg.equations.length > 0 ? (
                      <View
                        style={[
                          styles.eqBox,
                          {
                            backgroundColor: theme.colors.backgroundSecondary,
                            borderColor: theme.colors.glassBorder,
                          },
                        ]}>
                        <Text style={[theme.typography.label, { color: theme.colors.primary, marginBottom: 4 }]}>
                          EQUATIONS & FORMULAS
                        </Text>
                        {msg.equations.map((eq) => (
                          <Text
                            key={eq}
                            style={{
                              color: theme.colors.text,
                              fontFamily: 'SpaceMono',
                              fontSize: 13,
                              fontWeight: '600',
                              marginBottom: 2,
                            }}>
                            {eq}
                          </Text>
                        ))}
                      </View>
                    ) : null}

                    {/* Deterministic Tool Summaries */}
                    {msg.toolSummaries && msg.toolSummaries.length > 0 ? (
                      <View style={styles.toolsWrap}>
                        {msg.toolSummaries.map((ts) => (
                          <Badge key={ts} label={ts} color={theme.colors.secondary} />
                        ))}
                      </View>
                    ) : null}

                    {/* Grounded Source Cards */}
                    {msg.sources && msg.sources.length > 0 ? (
                      <View style={styles.sourcesWrap}>
                        <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                          SOURCES
                        </Text>
                        {msg.sources.map((src) => (
                          <Pressable
                            key={src.url}
                            onPress={() => Linking.openURL(src.url).catch(() => {})}
                            style={[
                              styles.sourceCard,
                              {
                                backgroundColor: theme.colors.backgroundSecondary,
                                borderColor: theme.colors.border,
                              },
                            ]}>
                            <Ionicons name="link-outline" size={14} color={theme.colors.primary} />
                            <Text
                              numberOfLines={1}
                              style={[theme.typography.caption, { color: theme.colors.primary, flex: 1 }]}>
                              {src.title}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}

                    {msg.uncertaintyNote ? (
                      <Text style={[theme.typography.label, { color: theme.colors.warning, marginTop: 6 }]}>
                        {msg.uncertaintyNote}
                      </Text>
                    ) : null}

                    {/* Footer: Copy / Retry / Timestamp */}
                    <View style={styles.msgFooter}>
                      <Text
                        style={[
                          theme.typography.label,
                          { color: isUser ? 'rgba(4,17,30,0.68)' : theme.colors.textMuted },
                        ]}>
                        {msg.modelUsed ? `${msg.modelUsed} · ` : ''}
                        {msg.timestamp}
                      </Text>
                      {!isUser ? (
                        <View style={styles.msgActions}>
                          <Pressable
                            onPress={() => handleCopy(msg)}
                            hitSlop={8}
                            style={styles.msgActionBtn}>
                            <Ionicons
                              name={copiedId === msg.id ? 'checkmark' : 'copy-outline'}
                              size={14}
                              color={theme.colors.textSecondary}
                            />
                            <Text style={[theme.typography.label, { color: theme.colors.textSecondary }]}>
                              {copiedId === msg.id ? 'Copied' : 'Copy'}
                            </Text>
                          </Pressable>
                          {idx > 0 ? (
                            <Pressable
                              onPress={() => handleRetry(idx)}
                              hitSlop={8}
                              style={styles.msgActionBtn}>
                              <Ionicons name="refresh" size={14} color={theme.colors.textSecondary} />
                              <Text style={[theme.typography.label, { color: theme.colors.textSecondary }]}>
                                Retry
                              </Text>
                            </Pressable>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>
              );
            })
          )}

          {sending ? (
            <View style={[styles.loadingBubble, { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder }]}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Thinking & verifying chemistry tools...
              </Text>
            </View>
          ) : null}
        </ScrollView>

        {/* Suggested Questions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestionsScroll}
          style={{ flexGrow: 0, marginBottom: 8 }}>
          {suggestedList.map((q) => (
            <Pressable
              key={q}
              onPress={() => handleSend(q)}
              style={[
                styles.suggestionChip,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
              ]}>
              <Ionicons name="sparkles-outline" size={13} color={theme.colors.primary} />
              <Text numberOfLines={1} style={[theme.typography.caption, { color: theme.colors.text }]}>
                {q}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Input Bar */}
        <View
          style={[
            styles.inputBar,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
          ]}>
          <Pressable
            onPress={() => setVoiceNotice((v) => !v)}
            accessibilityLabel="Voice input placeholder"
            style={[styles.micBtn, { backgroundColor: theme.colors.backgroundSecondary }]}>
            <Ionicons name="mic-outline" size={20} color={theme.colors.secondary} />
          </Pressable>

          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder={
              paperMode
                ? 'Paste paper abstract or methodology...'
                : 'Ask in English, தமிழ், or Tanglish...'
            }
            placeholderTextColor={theme.colors.textMuted}
            multiline
            maxLength={2000}
            style={[styles.textInput, theme.typography.body, { color: theme.colors.text }]}
          />

          <Pressable
            onPress={() => handleSend()}
            disabled={inputText.trim().length === 0 || sending}
            accessibilityLabel="Send message"
            style={[
              styles.sendBtn,
              {
                backgroundColor:
                  inputText.trim().length > 0 && !sending
                    ? theme.colors.primary
                    : theme.colors.surfaceElevated,
              },
            ]}>
            <Ionicons
              name="send"
              size={17}
              color={inputText.trim().length > 0 && !sending ? '#04111E' : theme.colors.textMuted}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Conversation History Modal */}
      <Modal
        visible={historyVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHistoryVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setHistoryVisible(false)} />
          <View
            style={[
              styles.historySheet,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
                paddingBottom: Math.max(insets.bottom, 20),
              },
            ]}>
            <View style={styles.historyHeader}>
              <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
                Conversations ({sessions.length})
              </Text>
              <Pressable
                onPress={startNewChat}
                style={[styles.newChatBtn, { backgroundColor: theme.colors.primarySoft }]}>
                <Ionicons name="add" size={16} color={theme.colors.primary} />
                <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
                  New Chat
                </Text>
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: 10 }}>
              {sessions.map((session) => {
                const isActive = session.id === activeSession.id;
                const isRenaming = renamingId === session.id;
                return (
                  <GlassCard
                    key={session.id}
                    accentColor={isActive ? theme.colors.primary : undefined}
                    onPress={
                      isRenaming
                        ? undefined
                        : () => {
                            setActiveSessionId(session.id);
                            setHistoryVisible(false);
                          }
                    }>
                    {isRenaming ? (
                      <View style={styles.renameRow}>
                        <TextInput
                          value={renameDraft}
                          onChangeText={setRenameDraft}
                          autoFocus
                          style={[
                            styles.renameInput,
                            theme.typography.body,
                            {
                              color: theme.colors.text,
                              borderColor: theme.colors.primary,
                              backgroundColor: theme.colors.backgroundSecondary,
                            },
                          ]}
                        />
                        <Pressable onPress={() => commitRename(session)} hitSlop={8}>
                          <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.sessionRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
                            {session.title}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                            {session.preview}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => {
                            setRenamingId(session.id);
                            setRenameDraft(session.title);
                          }}
                          hitSlop={10}>
                          <Ionicons name="pencil-outline" size={17} color={theme.colors.textSecondary} />
                        </Pressable>
                        <Pressable onPress={() => removeConversation(session)} hitSlop={10}>
                          <Ionicons name="trash-outline" size={17} color={theme.colors.error} />
                        </Pressable>
                      </View>
                    )}
                  </GlassCard>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  aiBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconOnlyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsScroll: {
    gap: 7,
    paddingVertical: 2,
  },
  miniChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  chatList: {
    paddingVertical: 8,
    gap: 12,
  },
  msgRow: {
    flexDirection: 'row',
  },
  msgRowUser: {
    justifyContent: 'flex-end',
  },
  msgRowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '90%',
    padding: 14,
    borderRadius: 18,
  },
  eqBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  toolsWrap: {
    marginTop: 8,
    gap: 6,
  },
  sourcesWrap: {
    marginTop: 10,
    gap: 6,
  },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  msgFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  msgActions: {
    flexDirection: 'row',
    gap: 12,
  },
  msgActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  suggestionsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 260,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    borderWidth: 1,
    padding: 6,
    gap: 8,
    marginBottom: 8,
  },
  micBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    maxHeight: 96,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
  },
  historySheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    gap: 4,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  renameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  renameInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
