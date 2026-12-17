import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { useLearning } from '@/context/LearningContext';
import {
  LearningLevel,
  getCategoryById,
  getChaptersByCategory,
} from '@/data/learningData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, ErrorState } from '@/components/ui/StateViews';

const LEVELS: ('All' | LearningLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function CategoryChaptersScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const { isChapterCompleted } = useLearning();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | LearningLevel>('All');

  const category = categoryId ? getCategoryById(categoryId) : undefined;
  const allChapters = useMemo(
    () => (category ? getChaptersByCategory(category.id) : []),
    [category]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allChapters.filter((ch) => {
      if (levelFilter !== 'All' && ch.level !== levelFilter) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q)
      );
    });
  }, [allChapters, query, levelFilter]);

  if (!category) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Category Not Found"
          message="We could not find that chemistry category."
          actionLabel="Back to Learn"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.backBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]} numberOfLines={1}>
            {category.title}
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {category.levelRange}
          </Text>
        </View>
      </View>

      {/* Syllabus Notice */}
      <GlassCard accentColor={category.accent} style={styles.noticeCard}>
        <Text style={[theme.typography.body, { color: theme.colors.text }]}>
          {category.description}
        </Text>
        <View style={styles.noticeRow}>
          <Ionicons name="information-circle-outline" size={16} color={category.accent} />
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, flex: 1 }]}>
            {category.syllabusNotice}
          </Text>
        </View>
      </GlassCard>

      {/* Search & Level Filter */}
      <View style={styles.controls}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search chapters in this branch..."
        />
        <View style={styles.chipRow}>
          {LEVELS.map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <Pressable
                key={lvl}
                onPress={() => setLevelFilter(lvl)}
                accessibilityRole="button"
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? `${category.accent}22` : theme.colors.surface,
                    borderColor: active ? category.accent : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    theme.typography.caption,
                    {
                      color: active ? category.accent : theme.colors.textSecondary,
                      fontWeight: '600',
                    },
                  ]}>
                  {lvl}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Chapter List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No chapters match your filter"
          message="Try switching the level filter or clearing your search."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setLevelFilter('All');
          }}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((ch) => {
            const isAvailable = ch.status === 'available';
            const completed = isChapterCompleted(ch.id);
            const bookmarked = isBookmarked(ch.id);

            return (
              <GlassCard
                key={ch.id}
                onPress={
                  isAvailable
                    ? () => router.push(`/learn/chapter/${ch.id}` as never)
                    : undefined
                }
                accentColor={isAvailable ? category.accent : undefined}
                style={!isAvailable ? { opacity: 0.72 } : undefined}>
                <View style={styles.cardHeader}>
                  <View style={styles.badgesRow}>
                    <Badge label={`Ch. ${ch.order}`} color={category.accent} />
                    <Badge label={ch.level} color={theme.colors.secondary} />
                    {!isAvailable ? (
                      <Badge label="In Preparation" color={theme.colors.warning} />
                    ) : null}
                  </View>

                  {isAvailable ? (
                    <View style={styles.cardActions}>
                      {completed ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={theme.colors.success}
                        />
                      ) : null}
                      <Pressable
                        onPress={() => toggleBookmark(ch.id)}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark chapter'}>
                        <Ionicons
                          name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                          size={19}
                          color={bookmarked ? theme.colors.primary : theme.colors.textMuted}
                        />
                      </Pressable>
                    </View>
                  ) : null}
                </View>

                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
                  {ch.title}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 4 },
                  ]}>
                  {ch.subtitle}
                </Text>

                <View style={styles.cardFooter}>
                  <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                    {isAvailable ? `${ch.estimatedMinutes} min read` : 'Syllabus roadmap item'}
                  </Text>
                  {isAvailable ? (
                    <View style={styles.openLink}>
                      <Text style={[theme.typography.caption, { color: category.accent, fontWeight: '700' }]}>
                        Study
                      </Text>
                      <Ionicons name="arrow-forward" size={14} color={category.accent} />
                    </View>
                  ) : null}
                </View>
              </GlassCard>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeCard: {
    marginBottom: 16,
    gap: 10,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  controls: {
    gap: 10,
    marginBottom: 16,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
  },
  list: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  openLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
