import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useChemLabTheme } from '@/context/ThemeContext';
import { useLearning } from '@/context/LearningContext';
import {
  CHAPTERS,
  LEARNING_CATEGORIES,
  getCategoryById,
  getChapterById,
  getChaptersByCategory,
} from '@/data/learningData';
import { REFERENCE_REACTIONS } from '@/data/reactions';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateViews';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const RECOMMENDED_IDS = [
  'foundations-atomic-structure',
  'organic-sn1-sn2',
  'physical-chemical-thermodynamics',
  'advanced-molecular-orbital-theory',
];

export default function LearnScreen() {
  const { theme } = useChemLabTheme();
  const {
    isHydrated,
    storageError,
    retryHydration,
    completedChapterIds,
    recentChapterIds,
    lastActiveChapterId,
  } = useLearning();
  const router = useRouter();
  const [query, setQuery] = useState('');

  const availableChapters = useMemo(
    () => CHAPTERS.filter((c) => c.status === 'available'),
    []
  );

  const continueChapter = useMemo(
    () =>
      (lastActiveChapterId ? getChapterById(lastActiveChapterId) : undefined) ??
      availableChapters[0],
    [lastActiveChapterId, availableChapters]
  );

  const recentChapters = useMemo(
    () =>
      recentChapterIds
        .map((id) => getChapterById(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c && c.status === 'available')),
    [recentChapterIds]
  );

  const recommendedChapters = useMemo(
    () =>
      RECOMMENDED_IDS.map((id) => getChapterById(id)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c && c.status === 'available')
      ),
    []
  );

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return availableChapters.filter((ch) => {
      const cat = getCategoryById(ch.categoryId);
      return (
        ch.title.toLowerCase().includes(normalizedQuery) ||
        ch.subtitle.toLowerCase().includes(normalizedQuery) ||
        ch.level.toLowerCase().includes(normalizedQuery) ||
        (cat?.title.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [normalizedQuery, availableChapters]);

  const completedCount = availableChapters.filter((c) =>
    completedChapterIds.includes(c.id)
  ).length;
  const progressPct =
    availableChapters.length > 0
      ? Math.round((completedCount / availableChapters.length) * 100)
      : 0;

  const [mixIdx, setMixIdx] = useState(() =>
    Math.floor(Math.random() * REFERENCE_REACTIONS.length)
  );
  const [mixRevealed, setMixRevealed] = useState(false);
  const mixRxn = REFERENCE_REACTIONS[mixIdx] ?? REFERENCE_REACTIONS[0];

  const handleNextMixReaction = () => {
    if (REFERENCE_REACTIONS.length <= 1) return;
    let next = Math.floor(Math.random() * REFERENCE_REACTIONS.length);
    if (next === mixIdx) {
      next = (mixIdx + 1) % REFERENCE_REACTIONS.length;
    }
    setMixIdx(next);
    setMixRevealed(false);
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[theme.typography.eyebrow, { color: theme.colors.primary, marginBottom: 4 }]}>
          CURRICULUM ENGINE
        </Text>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>
          Learning Centre
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          Structured chemistry modules from atomic foundations to advanced theory.
        </Text>
      </View>

      {!isHydrated ? (
        <LoadingState
          title="Loading Learning Progress"
          message="Restoring your completed chapters and recently viewed lessons..."
        />
      ) : null}

      {storageError ? (
        <View style={styles.sectionGap}>
          <ErrorState
            title="Storage Notice"
            message={storageError}
            actionLabel="Retry"
            onAction={retryHydration}
          />
        </View>
      ) : null}

      {/* Search Lessons */}
      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search lessons, topics, or levels..."
        />
      </View>

      {normalizedQuery.length > 0 ? (
        <View style={styles.sectionGap}>
          <SectionHeader
            title="Lesson Results"
            subtitle={`${searchResults.length} match${searchResults.length === 1 ? '' : 'es'}`}
            actionLabel="Clear"
            onActionPress={() => setQuery('')}
          />
          {searchResults.length === 0 ? (
            <EmptyState
              title="No matching lessons"
              message="Try searching for Atomic, Mole, VSEPR, SN2, Thermodynamics, or Beginner."
              actionLabel="Clear Search"
              onAction={() => setQuery('')}
            />
          ) : (
            <View style={styles.listGap}>
              {searchResults.map((ch) => {
                const cat = getCategoryById(ch.categoryId);
                const done = completedChapterIds.includes(ch.id);
                return (
                  <GlassCard
                    key={ch.id}
                    onPress={() => router.push(`/learn/chapter/${ch.id}` as never)}
                    accentColor={cat?.accent}>
                    <View style={styles.rowBetween}>
                      <Badge label={ch.level} color={cat?.accent ?? theme.colors.primary} />
                      {done ? (
                        <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
                      ) : null}
                    </View>
                    <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                      {ch.title}
                    </Text>
                    <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                      {cat?.title} · {ch.estimatedMinutes} min
                    </Text>
                  </GlassCard>
                );
              })}
            </View>
          )}
        </View>
      ) : (
        <>
          {/* Continue Learning */}
          {continueChapter ? (
            <Animated.View entering={FadeInDown.duration(280)} style={styles.sectionGap}>
              <GlassCard
                variant="instrument"
                onPress={() => router.push(`/learn/chapter/${continueChapter.id}` as never)}
                accentColor={theme.colors.primary}>
                <View style={styles.rowBetween}>
                  <Badge label="CONTINUE LEARNING" color={theme.colors.primary} dot />
                  <Badge
                    label={continueChapter.level}
                    color={theme.colors.secondary}
                  />
                </View>
                <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 10 }]}>
                  {continueChapter.title}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 4 },
                  ]}>
                  {getCategoryById(continueChapter.categoryId)?.title} ·{' '}
                  {continueChapter.estimatedMinutes} min read
                </Text>
                <View style={[styles.continueFooter, { borderTopColor: theme.colors.border }]}>
                  <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                    OPEN CHAPTER
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={theme.colors.primary} />
                </View>
              </GlassCard>
            </Animated.View>
          ) : null}

          {/* Learning Progress */}
          <View style={styles.sectionGap}>
            <GlassCard variant="elevated" accentColor={theme.colors.primary}>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View
                    style={[
                      styles.dualIcon,
                      {
                        backgroundColor: theme.colors.primarySoft,
                        borderColor: `${theme.colors.primary}38`,
                      },
                    ]}>
                    <Ionicons name="trophy-outline" size={18} color={theme.colors.primary} />
                  </View>
                  <View>
                    <Text style={[theme.typography.eyebrow, { color: theme.colors.textMuted }]}>
                      CURRICULUM PROGRESS
                    </Text>
                    <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 2 }]}>
                      {completedCount} / {availableChapters.length} Completed
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    theme.typography.mono,
                    { fontSize: 16, fontWeight: '700', color: theme.colors.primary },
                  ]}>
                  {progressPct}%
                </Text>
              </View>
              <View style={[styles.miniTrack, { backgroundColor: theme.colors.backgroundSecondary, marginTop: 12 }]}>
                <View
                  style={[
                    styles.miniFill,
                    { width: `${progressPct}%`, backgroundColor: theme.colors.primary },
                  ]}
                />
              </View>
            </GlassCard>
          </View>

          {/* Mix & Predict Interactive Card (from 200 Reactions) */}
          {mixRxn ? (
            <View style={styles.sectionGap}>
              <SectionHeader
                title="Mix & Predict"
                subtitle={`Random challenge from ${REFERENCE_REACTIONS.length} reactions`}
              />
              <GlassCard accentColor={theme.colors.secondary}>
                <View style={styles.mixTopRow}>
                  <View style={styles.mixBadgeGroup}>
                    <Badge label={mixRxn.level} color={theme.colors.primary} />
                    <Badge label={mixRxn.type} color={theme.colors.secondary} />
                  </View>
                  <Pressable
                    onPress={handleNextMixReaction}
                    hitSlop={8}
                    style={[
                      styles.mixNextBtn,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.border,
                      },
                    ]}>
                    <Ionicons name="shuffle-outline" size={14} color={theme.colors.primary} />
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.primary, fontWeight: '700' },
                      ]}>
                      Next Reaction
                    </Text>
                  </Pressable>
                </View>

                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
                  {mixRxn.name}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 4 },
                  ]}>
                  Predict the reactants, products, or mechanism before revealing:
                </Text>

                {mixRevealed ? (
                  <View
                    style={[
                      styles.mixRevealBox,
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
                      {mixRxn.equation}
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary, marginTop: 6, lineHeight: 18 },
                      ]}>
                      {mixRxn.definition}
                    </Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => setMixRevealed(true)}
                    style={[
                      styles.mixRevealBtn,
                      {
                        backgroundColor: theme.colors.secondarySoft,
                        borderColor: theme.colors.secondary,
                      },
                    ]}>
                    <Ionicons name="eye-outline" size={16} color={theme.colors.secondary} />
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.secondary, fontWeight: '700' },
                      ]}>
                      Tap to Reveal Equation & Explanation
                    </Text>
                  </Pressable>
                )}
              </GlassCard>
            </View>
          ) : null}

          {/* Recently Viewed Chapters */}
          {recentChapters.length > 0 ? (
            <View style={styles.sectionGap}>
              <SectionHeader title="Recently Viewed Chapters" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}>
                {recentChapters.map((ch) => {
                  const cat = getCategoryById(ch.categoryId);
                  return (
                    <GlassCard
                      key={ch.id}
                      onPress={() => router.push(`/learn/chapter/${ch.id}` as never)}
                      style={styles.recentCard}>
                      <Badge label={ch.level} color={cat?.accent ?? theme.colors.primary} />
                      <Text
                        numberOfLines={2}
                        style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                        {ch.title}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[
                          theme.typography.caption,
                          { color: theme.colors.textSecondary, marginTop: 4 },
                        ]}>
                        {cat?.title}
                      </Text>
                    </GlassCard>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {/* Recommended Topics */}
          <View style={styles.sectionGap}>
            <SectionHeader
              title="Recommended Topics"
              subtitle="Curated progression from Beginner to Advanced"
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScroll}>
              {recommendedChapters.map((ch) => {
                const cat = getCategoryById(ch.categoryId);
                return (
                  <GlassCard
                    key={ch.id}
                    onPress={() => router.push(`/learn/chapter/${ch.id}` as never)}
                    accentColor={cat?.accent}
                    style={styles.recentCard}>
                    <View style={styles.rowBetween}>
                      <Badge label={ch.level} color={cat?.accent} />
                      <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                        {ch.estimatedMinutes}m
                      </Text>
                    </View>
                    <Text
                      numberOfLines={2}
                      style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                      {ch.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary, marginTop: 4 },
                      ]}>
                      {cat?.title}
                    </Text>
                  </GlassCard>
                );
              })}
            </ScrollView>
          </View>

          {/* Learning Categories */}
          <View style={styles.sectionGap}>
            <SectionHeader
              title="Learning Categories"
              subtitle="Select a branch to browse chapters"
            />
            <View style={styles.listGap}>
              {LEARNING_CATEGORIES.map((cat, idx) => {
                const catChapters = getChaptersByCategory(cat.id);
                const published = catChapters.filter((c) => c.status === 'available');
                const done = published.filter((c) => completedChapterIds.includes(c.id)).length;
                const pct = published.length > 0 ? Math.round((done / published.length) * 100) : 0;

                return (
                  <Animated.View key={cat.id} entering={FadeInDown.delay(idx * 35).duration(250)}>
                    <GlassCard
                      onPress={() => router.push(`/learn/${cat.id}` as never)}
                      accentColor={cat.accent}
                      accessibilityLabel={cat.title}>
                      <View style={styles.catTop}>
                        <View style={[styles.catIcon, { backgroundColor: `${cat.accent}20` }]}>
                          <Ionicons
                            name={cat.icon as IoniconName}
                            size={22}
                            color={cat.accent}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.rowBetween}>
                            <Text
                              style={[theme.typography.h3, { color: theme.colors.text, flex: 1 }]}
                              numberOfLines={1}>
                              {cat.title}
                            </Text>
                            <Ionicons
                              name="chevron-forward"
                              size={18}
                              color={theme.colors.textMuted}
                            />
                          </View>
                          <Text
                            style={[
                              theme.typography.caption,
                              { color: theme.colors.textSecondary, marginTop: 2 },
                            ]}>
                            {cat.subtitle}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.catMetaRow}>
                        <Badge label={cat.levelRange} color={cat.accent} />
                        <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                          {published.length} chapter{published.length === 1 ? '' : 's'} · {done}/{published.length} completed
                        </Text>
                      </View>

                      <View style={[styles.miniTrack, { backgroundColor: theme.colors.backgroundSecondary, marginTop: 10 }]}>
                        <View
                          style={[
                            styles.miniFill,
                            { width: `${pct}%`, backgroundColor: cat.accent },
                          ]}
                        />
                      </View>
                    </GlassCard>
                  </Animated.View>
                );
              })}
            </View>
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 16,
  },
  sectionGap: {
    marginBottom: 20,
  },
  listGap: {
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  continueInner: {
    padding: 18,
  },
  continueFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 6,
  },
  dualRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dualCard: {
    flex: 1,
  },
  dualIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTrack: {
    height: 5,
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 3,
  },
  horizontalScroll: {
    gap: 12,
    paddingRight: 8,
  },
  recentCard: {
    width: 210,
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  mixTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mixBadgeGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  mixNextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  mixRevealBtn: {
    marginTop: 12,
    minHeight: 42,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mixRevealBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 9,
    borderWidth: 1,
  },
});
