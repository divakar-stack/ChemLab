import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import {
  CALCULATORS,
  TOOLKIT_CATEGORIES,
  ToolkitCategoryId,
} from '@/data/toolkitData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';

const RECENT_CALC_KEY = '@chemlab/recent_calculators';

export default function ChemistryToolkitScreen() {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<'all' | ToolkitCategoryId>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem(RECENT_CALC_KEY)
        .then((raw) => {
          if (!raw) return;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setRecentIds(parsed.filter((x): x is string => typeof x === 'string'));
          }
        })
        .catch(() => {});
    }, [])
  );

  const categoryMap = useMemo(
    () => new Map(TOOLKIT_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const recentCalcs = useMemo(
    () =>
      recentIds
        .map((id) => CALCULATORS.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [recentIds]
  );

  const frequentCalcs = useMemo(
    () => CALCULATORS.filter((c) => c.frequentlyUsed),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((c) => {
      if (
        selectedCat !== 'all' &&
        c.categoryId !== selectedCat &&
        !(c.secondaryCategoryIds?.includes(selectedCat) ?? false)
      ) {
        return false;
      }
      if (favoritesOnly && !isBookmarked(c.id)) return false;
      if (!q) return true;
      const catTitle = categoryMap.get(c.categoryId)?.title.toLowerCase() ?? '';
      return (
        c.title.toLowerCase().includes(q) ||
        c.shortExplanation.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q) ||
        catTitle.includes(q)
      );
    });
  }, [query, selectedCat, favoritesOnly, isBookmarked, categoryMap]);

  const showDashboardSections =
    query.trim().length === 0 && selectedCat === 'all' && !favoritesOnly;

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
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Chemistry Toolkit
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {CALCULATORS.length} deterministic scientific calculators
          </Text>
        </View>
        <Pressable
          onPress={() => setFavoritesOnly((f) => !f)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Filter favorite calculators"
          style={[
            styles.circleBtn,
            {
              backgroundColor: favoritesOnly ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: favoritesOnly ? theme.colors.primary : theme.colors.glassBorder,
            },
          ]}>
          <Ionicons
            name={favoritesOnly ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={favoritesOnly ? theme.colors.primary : theme.colors.text}
          />
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search 24 calculators (e.g. Molarity, pH, Nernst)..."
        />
      </View>

      {/* 11 Categories */}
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
            All ({CALCULATORS.length})
          </Text>
        </Pressable>
        {TOOLKIT_CATEGORIES.map((cat) => {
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

      {/* Recently Used */}
      {showDashboardSections && recentCalcs.length > 0 ? (
        <View style={styles.sectionGap}>
          <SectionHeader title="Recently Used" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}>
            {recentCalcs.map((c) => {
              const cat = categoryMap.get(c.categoryId);
              return (
                <GlassCard
                  key={`rec-${c.id}`}
                  onPress={() => router.push(`/toolkit/${c.id}` as never)}
                  accentColor={cat?.accent}
                  style={styles.miniCard}>
                  <Badge label={cat?.title ?? 'Calc'} color={cat?.accent} />
                  <Text
                    numberOfLines={2}
                    style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                    {c.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: theme.colors.primary,
                      fontFamily: 'SpaceMono',
                      fontSize: 11.5,
                      marginTop: 4,
                    }}>
                    {c.formula}
                  </Text>
                </GlassCard>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Frequently Used */}
      {showDashboardSections ? (
        <View style={styles.sectionGap}>
          <SectionHeader title="Frequently Used" subtitle="Core lab & coursework calculators" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}>
            {frequentCalcs.map((c) => {
              const cat = categoryMap.get(c.categoryId);
              return (
                <GlassCard
                  key={`freq-${c.id}`}
                  onPress={() => router.push(`/toolkit/${c.id}` as never)}
                  accentColor={cat?.accent}
                  style={styles.miniCard}>
                  <Badge label={cat?.title ?? 'Calc'} color={cat?.accent} />
                  <Text
                    numberOfLines={2}
                    style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                    {c.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: theme.colors.secondary,
                      fontFamily: 'SpaceMono',
                      fontSize: 11.5,
                      marginTop: 4,
                    }}>
                    {c.formula}
                  </Text>
                </GlassCard>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* All / Filtered Calculators */}
      <SectionHeader
        title={
          selectedCat === 'all'
            ? favoritesOnly
              ? 'Bookmarked Calculators'
              : 'All Calculators'
            : categoryMap.get(selectedCat)?.title ?? 'Calculators'
        }
        subtitle={`${filtered.length} calculator${filtered.length === 1 ? '' : 's'}`}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching calculators"
          message="Try clearing your search or switching category/bookmark filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setSelectedCat('all');
            setFavoritesOnly(false);
          }}
        />
      ) : (
        <View style={styles.listGap}>
          {filtered.map((calc) => {
            const cat = categoryMap.get(calc.categoryId);
            const bookmarked = isBookmarked(calc.id);
            return (
              <GlassCard
                key={calc.id}
                onPress={() => router.push(`/toolkit/${calc.id}` as never)}
                accentColor={cat?.accent}>
                <View style={styles.cardTop}>
                  <Badge label={cat?.title ?? 'Calculator'} color={cat?.accent} />
                  <Pressable
                    onPress={() => toggleBookmark(calc.id)}
                    hitSlop={10}
                    accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark calculator'}>
                    <Ionicons
                      name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={bookmarked ? theme.colors.primary : theme.colors.textMuted}
                    />
                  </Pressable>
                </View>
                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                  {calc.title}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 3 },
                  ]}>
                  {calc.shortExplanation}
                </Text>
                <View
                  style={[
                    styles.formulaBar,
                    {
                      backgroundColor: theme.colors.backgroundSecondary,
                      borderColor: theme.colors.border,
                    },
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: cat?.accent ?? theme.colors.primary,
                      fontFamily: 'SpaceMono',
                      fontSize: 12.5,
                      fontWeight: '600',
                    }}>
                    {calc.formula}
                  </Text>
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
  horizontalScroll: {
    gap: 12,
    paddingRight: 8,
  },
  miniCard: {
    width: 210,
  },
  listGap: {
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formulaBar: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
});
