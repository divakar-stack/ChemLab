import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { Phase4Category, Phase4Domain, Phase4Topic } from '@/data/phase4Types';
import { getPhase4Recent } from '@/services/phase4HistoryService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';

interface ModuleHubScreenProps {
  domain: Phase4Domain;
  title: string;
  subtitle: string;
  baseRoute: string;
  categories: Phase4Category[];
  topics: Phase4Topic[];
  bannerNotice?: string;
  bannerAccent?: string;
  aiAssistantPrompt?: string;
}

export function ModuleHubScreen({
  domain,
  title,
  subtitle,
  baseRoute,
  categories,
  topics,
  bannerNotice,
  bannerAccent,
  aiAssistantPrompt,
}: ModuleHubScreenProps) {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      getPhase4Recent(domain).then(setRecentIds);
    }, [domain])
  );

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const recentTopics = useMemo(
    () =>
      recentIds
        .map((id) => topics.find((t) => t.id === id))
        .filter((t): t is Phase4Topic => Boolean(t)),
    [recentIds, topics]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((t) => {
      if (selectedCat !== 'all' && t.categoryId !== selectedCat) return false;
      if (bookmarkedOnly && !isBookmarked(t.id)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.keyConcepts.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [topics, selectedCat, bookmarkedOnly, query, isBookmarked]);

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.circleBtn,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>{title}</Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {subtitle}
          </Text>
        </View>
        <Pressable
          onPress={() => setBookmarkedOnly((b) => !b)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Filter bookmarked topics"
          style={[
            styles.circleBtn,
            {
              backgroundColor: bookmarkedOnly ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: bookmarkedOnly ? theme.colors.primary : theme.colors.glassBorder,
            },
          ]}>
          <Ionicons
            name={bookmarkedOnly ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={bookmarkedOnly ? theme.colors.primary : theme.colors.text}
          />
        </Pressable>
      </View>

      {bannerNotice ? (
        <GlassCard accentColor={bannerAccent ?? theme.colors.warning} style={styles.sectionGap}>
          <View style={styles.noticeRow}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={bannerAccent ?? theme.colors.warning}
            />
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, flex: 1 }]}>
              {bannerNotice}
            </Text>
          </View>
          {aiAssistantPrompt ? (
            <Pressable
              onPress={() =>
                router.navigate({
                  pathname: '/(tabs)/tutor',
                  params: { topic: aiAssistantPrompt },
                } as never)
              }
              style={[styles.aiBtn, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="sparkles-outline" size={15} color={theme.colors.primary} />
              <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                Open AI Research Assistant
              </Text>
            </Pressable>
          ) : null}
        </GlassCard>
      ) : null}

      {/* Search */}
      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={`Search ${title.toLowerCase()} topics...`}
        />
      </View>

      {/* Category Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        <Pressable
          onPress={() => setSelectedCat('all')}
          style={[
            styles.chip,
            {
              backgroundColor: selectedCat === 'all' ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: selectedCat === 'all' ? theme.colors.primary : theme.colors.border,
            },
          ]}>
          <Text
            style={[
              theme.typography.caption,
              {
                color: selectedCat === 'all' ? theme.colors.primary : theme.colors.textSecondary,
                fontWeight: '600',
              },
            ]}>
            All ({topics.length})
          </Text>
        </Pressable>
        {categories.map((cat) => {
          const active = selectedCat === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCat(cat.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? `${cat.accent}22` : theme.colors.surface,
                  borderColor: active ? cat.accent : theme.colors.border,
                },
              ]}>
              <Text
                style={[
                  theme.typography.caption,
                  { color: active ? cat.accent : theme.colors.textSecondary, fontWeight: '600' },
                ]}>
                {cat.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Recently Viewed */}
      {recentTopics.length > 0 && query.trim().length === 0 && !bookmarkedOnly ? (
        <View style={styles.sectionGap}>
          <SectionHeader title="Recently Viewed" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentScroll}>
            {recentTopics.map((rt) => {
              const cat = catMap.get(rt.categoryId);
              return (
                <GlassCard
                  key={`rec-${rt.id}`}
                  onPress={() => router.push(`${baseRoute}/${rt.id}` as never)}
                  accentColor={cat?.accent}
                  style={styles.recentCard}>
                  <Badge label={cat?.title ?? 'Topic'} color={cat?.accent} />
                  <Text
                    numberOfLines={2}
                    style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                    {rt.title}
                  </Text>
                </GlassCard>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <SectionHeader
        title={selectedCat === 'all' ? 'Topics' : catMap.get(selectedCat)?.title ?? 'Topics'}
        subtitle={`${filtered.length} topic${filtered.length === 1 ? '' : 's'}`}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching topics"
          message="Try clearing your search or category/bookmark filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setSelectedCat('all');
            setBookmarkedOnly(false);
          }}
        />
      ) : (
        <View style={styles.listGap}>
          {filtered.map((t) => {
            const cat = catMap.get(t.categoryId);
            const bookmarked = isBookmarked(t.id);
            return (
              <GlassCard
                key={t.id}
                onPress={() => router.push(`${baseRoute}/${t.id}` as never)}
                accentColor={cat?.accent}>
                <View style={styles.cardTop}>
                  <View style={styles.badgeRow}>
                    <Badge label={cat?.title ?? 'Topic'} color={cat?.accent} />
                    {t.verificationStatus === 'requires-backend' ? (
                      <Badge label="Live Feed: Phase 5" color={theme.colors.warning} />
                    ) : null}
                  </View>
                  <Pressable
                    onPress={() => toggleBookmark(t.id)}
                    hitSlop={10}
                    accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark topic'}>
                    <Ionicons
                      name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={bookmarked ? theme.colors.primary : theme.colors.textMuted}
                    />
                  </Pressable>
                </View>

                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                  {t.title}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 4 },
                  ]}>
                  {t.shortDescription}
                </Text>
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
    marginBottom: 14,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionGap: {
    marginBottom: 16,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  aiBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  chipsScroll: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
  },
  recentScroll: {
    gap: 12,
    paddingRight: 8,
  },
  recentCard: {
    width: 210,
  },
  listGap: {
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
});
