import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import {
  COMPOUND_CATEGORIES,
  COMPOUNDS,
  CompoundCategoryId,
} from '@/data/compoundsData';
import {
  AcademicLevel,
  fetchAndCacheOnlineCompound,
  initOfflineCompoundDb,
  OfflineCompoundRecord,
  searchOfflineCompounds,
} from '@/services/offlineCompoundDb';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/StateViews';

const LEVEL_FILTERS: { id: 'All' | AcademicLevel; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'School (11-12)', label: 'Beginner' },
  { id: 'B.Sc.', label: 'Intermediate' },
  { id: 'M.Sc.', label: 'Advanced' },
  { id: 'Online Cache', label: 'Online Cache' },
];

function formatDifficultyLabel(rawLevel: string): string {
  if (rawLevel === 'School (11-12)') return 'Beginner';
  if (rawLevel === 'B.Sc.') return 'Intermediate';
  if (rawLevel === 'M.Sc.') return 'Advanced';
  return rawLevel;
}

export default function CompoundDatabaseScreen() {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CompoundCategoryId>('all');
  const [selectedLevel, setSelectedLevel] = useState<'All' | AcademicLevel>('All');
  const [offlineCount, setOfflineCount] = useState<number>(0);
  const [offlineResults, setOfflineResults] = useState<OfflineCompoundRecord[]>([]);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);

  useEffect(() => {
    initOfflineCompoundDb().then((info) => {
      setOfflineCount(info.count);
    });
  }, []);

  useEffect(() => {
    let active = true;
    searchOfflineCompounds(query, selectedLevel, 'All', 50).then((rows) => {
      if (active) setOfflineResults(rows);
    });
    return () => {
      active = false;
    };
  }, [query, selectedLevel]);

  const handleOnlineFallback = async () => {
    const q = query.trim();
    if (!q) return;
    setOnlineLoading(true);
    setOnlineError(null);
    try {
      const cached = await fetchAndCacheOnlineCompound(q);
      if (!cached) {
        setOnlineError(`No PubChem match found for "${q}".`);
      } else {
        const refreshed = await searchOfflineCompounds(q, selectedLevel, 'All', 50);
        setOfflineResults(refreshed.length > 0 ? refreshed : [cached]);
      }
    } catch (err) {
      setOnlineError(
        err instanceof Error ? err.message : 'Network unavailable for PubChem fallback.'
      );
    } finally {
      setOnlineLoading(false);
    }
  };

  const categoryMap = useMemo(
    () => new Map(COMPOUND_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPOUNDS.filter((c) => {
      if (selectedCategory !== 'all' && c.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        c.commonName.toLowerCase().includes(q) ||
        c.iupacName.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q) ||
        c.applications.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory]);

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.circleBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Compound Database
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {offlineCount > 0 ? `${offlineCount} offline SQLite + ` : ''}
            {COMPOUNDS.length} reference compounds
          </Text>
        </View>
      </View>

      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search compounds, formulas, or uses..."
        />
      </View>

      {/* Difficulty Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        {LEVEL_FILTERS.map((lvl) => {
          const active = selectedLevel === lvl.id;
          return (
            <Pressable
              key={lvl.id}
              onPress={() => setSelectedLevel(lvl.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.colors.secondarySoft : theme.colors.surface,
                  borderColor: active ? theme.colors.secondary : theme.colors.border,
                },
              ]}>
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: active ? theme.colors.secondary : theme.colors.textSecondary,
                    fontWeight: '700',
                  },
                ]}>
                {lvl.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 8 Category Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        <Pressable
          onPress={() => setSelectedCategory('all')}
          style={[
            styles.chip,
            {
              backgroundColor:
                selectedCategory === 'all' ? theme.colors.primarySoft : theme.colors.surface,
              borderColor:
                selectedCategory === 'all' ? theme.colors.primary : theme.colors.border,
            },
          ]}>
          <Text
            style={[
              theme.typography.caption,
              {
                color:
                  selectedCategory === 'all' ? theme.colors.primary : theme.colors.textSecondary,
                fontWeight: '600',
              },
            ]}>
            All ({COMPOUNDS.length})
          </Text>
        </Pressable>

        {COMPOUND_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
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
                  {
                    color: active ? cat.accent : theme.colors.textSecondary,
                    fontWeight: '600',
                  },
                ]}>
                {cat.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Offline SQLite Syllabus Bundle + Online Cache */}
      {(offlineResults.length > 0 || query.trim().length > 0) && (
        <View style={styles.sectionGap}>
          <SectionHeader
            title="Offline SQLite Syllabus Bundle"
            subtitle={`${offlineResults.length} local match${offlineResults.length === 1 ? '' : 'es'}`}
          />
          {offlineResults.length === 0 && query.trim().length > 0 ? (
            <GlassCard style={{ padding: 14, gap: 10 }}>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                No offline SQLite match for &ldquo;{query.trim()}&rdquo;
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Search PubChem online and automatically cache the result for future offline use.
              </Text>
              <Pressable
                onPress={handleOnlineFallback}
                disabled={onlineLoading}
                style={[
                  styles.onlineBtn,
                  { backgroundColor: theme.colors.primary, opacity: onlineLoading ? 0.6 : 1 },
                ]}>
                {onlineLoading ? (
                  <ActivityIndicator size="small" color="#04121f" />
                ) : (
                  <Ionicons name="cloud-download-outline" size={16} color="#04121f" />
                )}
                <Text style={styles.onlineBtnText}>
                  {onlineLoading ? 'Fetching PubChem...' : 'Search PubChem Online & Cache'}
                </Text>
              </Pressable>
              {onlineError ? (
                <Text style={[theme.typography.caption, { color: theme.colors.error }]}>
                  {onlineError}
                </Text>
              ) : null}
            </GlassCard>
          ) : (
            <View style={styles.listGap}>
              {offlineResults.slice(0, 20).map((item) => (
                <GlassCard
                  key={`${item.source}-${item.id}-${item.name}`}
                  onPress={() =>
                    router.push(
                      `/explore/molecules/offline-${item.cid ?? item.id}?cid=${item.cid ?? ''}&offlineId=${item.id}&name=${encodeURIComponent(item.name)}` as never
                    )
                  }
                  accentColor={theme.colors.primary}>
                  <View style={styles.cardTop}>
                    <View style={styles.badgeRow}>
                      <Badge label={formatDifficultyLabel(item.academic_level)} color={theme.colors.secondary} />
                      <Badge label={item.formula} color={theme.colors.primary} />
                      {item.sdf_3d ? (
                        <Badge label="3D SDF" color={theme.colors.accentEmerald} />
                      ) : null}
                    </View>
                  </View>
                  <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                    {item.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                    {item.iupac_name || item.category}
                    {item.molecular_weight ? ` · ${item.molecular_weight.toFixed(2)} g/mol` : ''}
                    {item.atom_count > 0 ? ` · ${item.atom_count} atoms` : ''}
                  </Text>
                  <View style={styles.cardFooter}>
                    <Text
                      numberOfLines={1}
                      style={[theme.typography.caption, { color: theme.colors.textMuted, flex: 1 }]}>
                      {item.description || item.category}
                    </Text>
                    <Badge label="View 2D/3D" color={theme.colors.primary} />
                  </View>
                </GlassCard>
              ))}
            </View>
          )}
        </View>
      )}

      <SectionHeader
        title={
          selectedCategory === 'all'
            ? 'Curated Reference Compounds'
            : categoryMap.get(selectedCategory)?.title ?? 'Compounds'
        }
        subtitle={`${filtered.length} compound${filtered.length === 1 ? '' : 's'}`}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No compounds found"
          message="Try clearing your search or switching the category filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setSelectedCategory('all');
          }}
        />
      ) : (
        <View style={styles.listGap}>
          {filtered.map((comp) => {
            const cat = categoryMap.get(comp.categoryId);
            const bookmarked = isBookmarked(comp.id);

            return (
              <GlassCard
                key={comp.id}
                onPress={() => router.push(`/explore/compounds/${comp.id}` as never)}
                accentColor={cat?.accent}>
                <View style={styles.cardTop}>
                  <View style={styles.badgeRow}>
                    <Badge label={cat?.title ?? 'Compound'} color={cat?.accent} />
                    <Badge label={comp.formula} color={theme.colors.primary} />
                  </View>
                  <Pressable
                    onPress={() => toggleBookmark(comp.id)}
                    hitSlop={10}
                    accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark compound'}>
                    <Ionicons
                      name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={bookmarked ? theme.colors.primary : theme.colors.textMuted}
                    />
                  </Pressable>
                </View>

                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                  {comp.commonName}
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                  IUPAC: {comp.iupacName} · {comp.molecularWeight}
                </Text>

                <View style={styles.cardFooter}>
                  <Text
                    numberOfLines={1}
                    style={[theme.typography.caption, { color: theme.colors.textMuted, flex: 1 }]}>
                    {comp.applications[0]}
                  </Text>
                  {comp.moleculeId ? (
                    <Badge label="3D/2D Linked" color={theme.colors.secondary} />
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
    marginBottom: 14,
  },
  chipsScroll: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
    justifyContent: 'center',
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
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  onlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  onlineBtnText: {
    color: '#04121f',
    fontSize: 13,
    fontWeight: '700',
  },
});
