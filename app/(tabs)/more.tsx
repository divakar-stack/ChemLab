import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemePreference, useChemLabTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useLearning } from '@/context/LearningContext';
import { MORE_ITEMS, MoreItem } from '@/data/chemlabData';
import { getChapterById } from '@/data/learningData';
import { FORMULAS } from '@/data/formulaData';
import { getCalculatorById } from '@/data/toolkitData';
import { EVERYDAY_TOPICS } from '@/data/everydayData';
import { RESEARCH_TOPICS } from '@/data/researchData';
import { ENVIRONMENTAL_TOPICS } from '@/data/environmentalData';
import { SAFETY_TOPICS } from '@/data/safetyData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/StateViews';
import { DetailModal, DetailModalContent } from '@/components/ui/DetailModal';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export default function MoreScreen() {
  const {
    theme,
    preference,
    setPreference,
    hapticsEnabled,
    setHapticsEnabled,
    bookmarks,
    toggleBookmark,
  } = useChemLabTheme();
  const { user, login, register, logout, syncProgressToBackend, syncStatus } = useAuth();
  const { completedChapterIds, recentChapterIds, recentFormulaIds } = useLearning();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [detailData, setDetailData] = useState<DetailModalContent | null>(null);
  const [bookmarksVisible, setBookmarksVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const handleAuthSubmit = async () => {
    setAuthMsg(null);
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await login(emailInput.trim(), passwordInput);
        setAuthMsg('Signed in successfully.');
      } else {
        await register(emailInput.trim(), passwordInput, nameInput.trim() || 'ChemLab Researcher');
        setAuthMsg('Account created and signed in.');
      }
      setPasswordInput('');
    } catch (err) {
      setAuthMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSyncNow = async () => {
    const res = await syncProgressToBackend({
      completedChapters: completedChapterIds,
      bookmarks,
      recentChapters: recentChapterIds,
      recentFormulas: recentFormulaIds,
    });
    setAuthMsg(res ? 'Progress & bookmarks synced with backend.' : 'Backend unreachable — local progress preserved.');
  };

  const referenceItems = MORE_ITEMS.filter((i) => i.group === 'reference');
  const discoveryItems = MORE_ITEMS.filter(
    (i) => i.group === 'discovery' && i.id !== 'virtual-lab'
  );
  const personalItems = MORE_ITEMS.filter((i) => i.group === 'personal');

  const handleItemPress = (item: MoreItem) => {
    if (item.id === 'formula-library') {
      router.push('/formulas' as never);
      return;
    }
    if (item.id === 'chemistry-toolkit') {
      router.push('/toolkit' as never);
      return;
    }
    if (item.id === 'virtual-lab') {
      router.push('/virtual-lab' as never);
      return;
    }
    if (item.id === 'everyday-chemistry') {
      router.push('/everyday' as never);
      return;
    }
    if (item.id === 'research-innovation') {
      router.push('/research' as never);
      return;
    }
    if (item.id === 'environmental-chemistry') {
      router.push('/environmental' as never);
      return;
    }
    if (item.id === 'chemical-safety') {
      router.push('/safety' as never);
      return;
    }
    if (item.id === 'bookmarks') {
      setBookmarksVisible(true);
      return;
    }
    if (item.id === 'profile-settings') {
      setSettingsVisible(true);
      return;
    }
    setDetailData({
      title: item.title,
      subtitle: item.subtitle,
      badge: 'ChemLab Resource',
      accent: item.accent,
      description: item.description,
      facts: item.sampleItems,
      bookmarkId: item.id,
    });
  };

  const renderGroup = (title: string, items: MoreItem[], delayOffset: number) => (
    <View style={styles.sectionGap}>
      <SectionHeader title={title} />
      <View style={styles.groupList}>
        {items.map((item, idx) => (
          <Animated.View
            key={item.id}
            entering={FadeInDown.delay(delayOffset + idx * 35).duration(260)}>
            <GlassCard
              onPress={() => handleItemPress(item)}
              accessibilityLabel={item.title}>
              <View style={styles.itemRow}>
                <View style={[styles.itemIcon, { backgroundColor: `${item.accent}20` }]}>
                  <Ionicons name={item.icon as IoniconName} size={21} color={item.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginTop: 2 },
                    ]}>
                    {item.subtitle}
                  </Text>
                </View>
                {item.id === 'bookmarks' ? (
                  <View
                    style={[
                      styles.countPill,
                      { backgroundColor: theme.colors.primarySoft },
                    ]}>
                    <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                      {bookmarks.length}
                    </Text>
                  </View>
                ) : null}
                <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
              </View>
            </GlassCard>
          </Animated.View>
        ))}
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>More</Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          Reference libraries, safety guides, bookmarks, and preferences.
        </Text>
      </View>

      {renderGroup('Reference & Safety', referenceItems, 0)}
      {renderGroup('Science & Society', discoveryItems, 100)}
      {renderGroup('Personal', personalItems, 200)}

      {/* Resource Detail Modal */}
      <DetailModal
        visible={detailData !== null}
        data={detailData}
        onClose={() => setDetailData(null)}
      />

      {/* Bookmarks Modal */}
      <Modal
        visible={bookmarksVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setBookmarksVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setBookmarksVisible(false)} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
                paddingBottom: Math.max(insets.bottom, 20),
              },
            ]}>
            <View style={styles.sheetHeader}>
              <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
                Bookmarks ({bookmarks.length})
              </Text>
              <Pressable
                onPress={() => setBookmarksVisible(false)}
                hitSlop={10}
                style={[styles.closeBtn, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Ionicons name="close" size={20} color={theme.colors.text} />
              </Pressable>
            </View>

            {bookmarks.length === 0 ? (
              <EmptyState
                title="No bookmarks yet"
                message="Tap the bookmark icon on any molecule, reaction, or learning track to save it here."
              />
            ) : (
              <View style={{ gap: 10 }}>
                {bookmarks.map((id) => {
                  const chapter = getChapterById(id);
                  const formula = FORMULAS.find((f) => f.id === id);
                  const calculator = getCalculatorById(id);
                  const p4Topic = [
                    ...EVERYDAY_TOPICS,
                    ...RESEARCH_TOPICS,
                    ...ENVIRONMENTAL_TOPICS,
                    ...SAFETY_TOPICS,
                  ].find((t) => t.id === id);

                  const title =
                    chapter?.title ??
                    formula?.name ??
                    calculator?.title ??
                    p4Topic?.title ??
                    id.replace(/-/g, ' ');
                  const kind = chapter
                    ? 'Chapter'
                    : formula
                    ? 'Formula'
                    : calculator
                    ? 'Calculator'
                    : p4Topic
                    ? p4Topic.domain.charAt(0).toUpperCase() + p4Topic.domain.slice(1)
                    : 'Saved Item';
                  const targetRoute = chapter
                    ? `/learn/chapter/${chapter.id}`
                    : formula
                    ? `/formulas/${formula.id}`
                    : calculator
                    ? `/toolkit/${calculator.id}`
                    : p4Topic
                    ? `/${p4Topic.domain}/${p4Topic.id}`
                    : null;

                  return (
                    <GlassCard
                      key={id}
                      onPress={
                        targetRoute
                          ? () => {
                              setBookmarksVisible(false);
                              router.push(targetRoute as never);
                            }
                          : undefined
                      }>
                      <View style={styles.bookmarkRow}>
                        <Ionicons name="bookmark" size={18} color={theme.colors.primary} />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              theme.typography.bodyMedium,
                              {
                                color: theme.colors.text,
                                textTransform: chapter || formula ? 'none' : 'capitalize',
                              },
                            ]}>
                            {title}
                          </Text>
                          <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                            {kind}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => toggleBookmark(id)}
                          hitSlop={10}
                          accessibilityLabel={`Remove ${title} bookmark`}>
                          <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                        </Pressable>
                      </View>
                    </GlassCard>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Profile & Settings Modal */}
      <Modal
        visible={settingsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsVisible(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSettingsVisible(false)} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
                paddingBottom: Math.max(insets.bottom, 20),
              },
            ]}>
            <View style={styles.sheetHeader}>
              <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
                Profile & Settings
              </Text>
              <Pressable
                onPress={() => setSettingsVisible(false)}
                hitSlop={10}
                style={[styles.closeBtn, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Ionicons name="close" size={20} color={theme.colors.text} />
              </Pressable>
            </View>

            <GlassCard style={{ marginBottom: 14 }}>
              <View style={styles.profileRow}>
                <View style={[styles.bigAvatar, { backgroundColor: theme.colors.primarySoft }]}>
                  <Text style={[theme.typography.h2, { color: theme.colors.primary }]}>
                    {user ? user.displayName.slice(0, 2).toUpperCase() : 'CL'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
                    {user ? user.displayName : 'Guest Mode (Local)'}
                  </Text>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    {user ? user.email : 'Sign in to sync progress across devices'}
                  </Text>
                </View>
              </View>

              {user ? (
                <View style={styles.authActionsRow}>
                  <Pressable
                    onPress={handleSyncNow}
                    style={[styles.syncBtn, { backgroundColor: theme.colors.primarySoft }]}>
                    <Ionicons name="cloud-upload-outline" size={16} color={theme.colors.primary} />
                    <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                      {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Progress'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={logout}
                    style={[styles.syncBtn, { backgroundColor: `${theme.colors.error}20` }]}>
                    <Ionicons name="log-out-outline" size={16} color={theme.colors.error} />
                    <Text style={[theme.typography.label, { color: theme.colors.error }]}>
                      Sign Out
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View style={{ marginTop: 12, gap: 8 }}>
                  <View style={styles.authToggleRow}>
                    {(['login', 'register'] as const).map((m) => (
                      <Pressable
                        key={m}
                        onPress={() => setAuthMode(m)}
                        style={[
                          styles.authTab,
                          {
                            backgroundColor:
                              authMode === m
                                ? theme.colors.primarySoft
                                : theme.colors.backgroundSecondary,
                            borderColor: authMode === m ? theme.colors.primary : theme.colors.border,
                          },
                        ]}>
                        <Text
                          style={[
                            theme.typography.label,
                            { color: authMode === m ? theme.colors.primary : theme.colors.textSecondary },
                          ]}>
                          {m === 'login' ? 'Sign In' : 'Create Account'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  {authMode === 'register' ? (
                    <TextInput
                      value={nameInput}
                      onChangeText={setNameInput}
                      placeholder="Display Name"
                      placeholderTextColor={theme.colors.textMuted}
                      style={[
                        styles.authInput,
                        { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.backgroundSecondary },
                      ]}
                    />
                  ) : null}
                  <TextInput
                    value={emailInput}
                    onChangeText={setEmailInput}
                    placeholder="Email address"
                    placeholderTextColor={theme.colors.textMuted}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={[
                      styles.authInput,
                      { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.backgroundSecondary },
                    ]}
                  />
                  <TextInput
                    value={passwordInput}
                    onChangeText={setPasswordInput}
                    placeholder="Password (min 8 chars)"
                    placeholderTextColor={theme.colors.textMuted}
                    secureTextEntry
                    style={[
                      styles.authInput,
                      { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.backgroundSecondary },
                    ]}
                  />
                  <Pressable
                    onPress={handleAuthSubmit}
                    disabled={authBusy}
                    style={[styles.authSubmitBtn, { backgroundColor: theme.colors.primary }]}>
                    <Text style={[theme.typography.bodyMedium, { color: '#04111E', fontWeight: '700' }]}>
                      {authBusy ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Register'}
                    </Text>
                  </Pressable>
                </View>
              )}

              {authMsg ? (
                <Text style={[theme.typography.caption, { color: theme.colors.primary, marginTop: 8 }]}>
                  {authMsg}
                </Text>
              ) : null}
            </GlassCard>

            <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginBottom: 8 }]}>
              APPEARANCE
            </Text>
            <View style={styles.themeRow}>
              {(['dark', 'light', 'system'] as ThemePreference[]).map((mode) => {
                const active = preference === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => setPreference(mode)}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: active
                          ? theme.colors.primarySoft
                          : theme.colors.backgroundSecondary,
                        borderColor: active ? theme.colors.primary : theme.colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color: active ? theme.colors.primary : theme.colors.textSecondary,
                          fontWeight: '700',
                          textTransform: 'capitalize',
                        },
                      ]}>
                      {mode}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <GlassCard style={{ marginTop: 14 }}>
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                    Haptic Feedback
                  </Text>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    Subtle tactile response on card interactions
                  </Text>
                </View>
                <Switch
                  value={hapticsEnabled}
                  onValueChange={setHapticsEnabled}
                  trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </GlassCard>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 18,
  },
  sectionGap: {
    marginBottom: 22,
  },
  groupList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bigAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  authActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  syncBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  authToggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  authTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  authInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  authSubmitBtn: {
    minHeight: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
