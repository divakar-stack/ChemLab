import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
import { FORMULAS } from '@/data/formulaData';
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
  'physical-thermodynamics',
  'advanced-mo-theory',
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

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>
          Learning Centre
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          Structured chemistry chapters from beginner foundations to advanced theory.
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
                onPress={() => router.push(`/learn/chapter/${continueChapter.id}` as never)}
                accentColor={theme.colors.primary}
                style={{ padding: 0 }}>
                <LinearGradient
                  colors={
                    theme.mode === 'dark'
                      ? ['rgba(34, 211, 238, 0.20)', 'rgba(13, 22, 43, 0.94)']
                      : ['rgba(8, 145, 178, 0.14)', 'rgba(255, 255, 255, 0.96)']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.continueInner}>
                  <View style={styles.rowBetween}>
                    <Badge label="CONTINUE LEARNING" color={theme.colors.primary} />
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
                  <View style={styles.continueFooter}>
                    <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
                      Open chapter
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color={theme.colors.primary} />
                  </View>
                </LinearGradient>
              </GlassCard>
            </Animated.View>
          ) : null}

          {/* Formula Library Entry & Learning Progress */}
          <View style={[styles.sectionGap, styles.dualRow]}>
            <GlassCard
              onPress={() => router.push('/formulas' as never)}
              accentColor={theme.colors.secondary}
              style={styles.dualCard}>
              <View style={[styles.dualIcon, { backgroundColor: theme.colors.secondarySoft }]}>
                <Ionicons name="document-text-outline" size={20} color={theme.colors.secondary} />
              </View>
              <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
                Formula Library
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                {FORMULAS.length} verified equations
              </Text>
            </GlassCard>

            <GlassCard accentColor={theme.colors.primary} style={styles.dualCard}>
              <View style={[styles.dualIcon, { backgroundColor: theme.colors.primarySoft }]}>
                <Ionicons name="trophy-outline" size={20} color={theme.colors.primary} />
              </View>
              <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
                {completedCount} / {availableChapters.length} Done
              </Text>
              <View style={[styles.miniTrack, { backgroundColor: theme.colors.backgroundSecondary }]}>
                <View
                  style={[
                    styles.miniFill,
                    { width: `${progressPct}%`, backgroundColor: theme.colors.primary },
                  ]}
                />
              </View>
              <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginTop: 4 }]}>
                {progressPct}% curriculum
              </Text>
            </GlassCard>
          </View>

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

          {/* 8 Learning Categories */}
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
    justifyContent: 'flex-end',
    marginTop: 14,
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
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTrack: {
    height: 6,
    borderRadius: 999,
    marginTop: 8,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 999,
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
    width: 44,
    height: 44,
    borderRadius: 14,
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
});
