import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import {
  ELEMENT_CATEGORY_META,
  ELEMENTS,
  ElementCategory,
  PeriodicElement,
} from '@/data/elementsData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';

type TrendKey =
  | 'atomicRadius'
  | 'ionization'
  | 'electronegativity'
  | 'metallic'
  | 'electronAffinity';

const TREND_INFO: Record<
  TrendKey,
  {
    title: string;
    unit: string;
    acrossPeriod: string;
    downGroup: string;
    explanation: string;
  }
> = {
  atomicRadius: {
    title: 'Atomic Radius',
    unit: 'pm',
    acrossPeriod: 'Decreases left → right',
    downGroup: 'Increases top → bottom',
    explanation:
      'Adding protons across a period increases effective nuclear charge, pulling valence shells closer. Moving down a group adds new electron shells, making atoms larger.',
  },
  ionization: {
    title: 'First Ionization Energy',
    unit: 'kJ/mol',
    acrossPeriod: 'Increases left → right',
    downGroup: 'Decreases top → bottom',
    explanation:
      'Tightly held valence electrons (higher Z_eff, smaller radius) require more energy to remove. Noble gases have peak values in each period.',
  },
  electronegativity: {
    title: 'Electronegativity (Pauling)',
    unit: 'Pauling',
    acrossPeriod: 'Increases left → right (excluding noble gases)',
    downGroup: 'Decreases top → bottom',
    explanation:
      'Measures how strongly an atom attracts bonding electrons. Fluorine (3.98) is the highest; noble gases like He and Ne have undefined Pauling values.',
  },
  metallic: {
    title: 'Metallic Character',
    unit: 'Qualitative',
    acrossPeriod: 'Decreases left → right',
    downGroup: 'Increases top → bottom',
    explanation:
      'Elements that lose valence electrons easily (lower ionization energy, larger radius) exhibit stronger metallic behavior—peaking at the bottom-left (Cs, Fr).',
  },
  electronAffinity: {
    title: 'Electron Affinity',
    unit: 'kJ/mol',
    acrossPeriod: 'Generally increases toward halogens',
    downGroup: 'Generally decreases down a group',
    explanation:
      'Energy released when a neutral gaseous atom gains an electron. Halogens (especially Cl, 349 kJ/mol) have high affinity; noble gases and some closed-subshell atoms have undefined/endothermic values.',
  },
};

const CELL_W = 46;
const CELL_H = 52;
const CELL_GAP = 3;

export default function PeriodicTableScreen() {
  const { theme } = useChemLabTheme();
  const router = useRouter();

  const [mode, setMode] = useState<'table' | 'trends'>('table');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ElementCategory>('all');
  const [selectedTrend, setSelectedTrend] = useState<TrendKey>('atomicRadius');
  const [trendPeriod, setTrendPeriod] = useState<2 | 3>(2);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingSet = useMemo(() => {
    const set = new Set<number>();
    ELEMENTS.forEach((el) => {
      if (selectedCategory !== 'all' && el.category !== selectedCategory) return;
      if (normalizedQuery) {
        const hit =
          el.name.toLowerCase().includes(normalizedQuery) ||
          el.symbol.toLowerCase().includes(normalizedQuery) ||
          String(el.atomicNumber) === normalizedQuery;
        if (!hit) return;
      }
      set.add(el.atomicNumber);
    });
    return set;
  }, [normalizedQuery, selectedCategory]);

  const isFiltered = normalizedQuery.length > 0 || selectedCategory !== 'all';

  const gridRows = useMemo(() => {
    const map = new Map<string, PeriodicElement>();
    ELEMENTS.forEach((el) => {
      map.set(`${el.tableRow}-${el.tableCol}`, el);
    });
    return map;
  }, []);

  const trendElements = useMemo(
    () => ELEMENTS.filter((e) => e.period === trendPeriod),
    [trendPeriod]
  );

  const getTrendValue = (el: PeriodicElement, key: TrendKey): number | null => {
    if (key === 'atomicRadius') return el.atomicRadiusPm;
    if (key === 'ionization') return el.firstIonizationKjMol;
    if (key === 'electronegativity') return el.electronegativity;
    if (key === 'electronAffinity') return el.electronAffinityKjMol;
    // Metallic character qualitative index based on group position in period
    if (el.category === 'alkali-metal') return 95;
    if (el.category === 'alkaline-earth') return 80;
    if (el.category === 'post-transition') return 60;
    if (el.category === 'metalloid') return 42;
    if (el.category === 'reactive-nonmetal') return 18;
    return 5;
  };

  const maxTrendVal = useMemo(() => {
    const vals = trendElements
      .map((e) => getTrendValue(e, selectedTrend))
      .filter((v): v is number => v !== null);
    return vals.length > 0 ? Math.max(...vals) : 1;
  }, [trendElements, selectedTrend]);

  const trendMeta = TREND_INFO[selectedTrend];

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
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Periodic Table
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            All 118 IUPAC elements & periodic trends
          </Text>
        </View>
      </View>

      {/* Mode Switcher */}
      <View style={styles.modeRow}>
        {(['table', 'trends'] as const).map((m) => {
          const active = mode === m;
          return (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[
                styles.modeBtn,
                {
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Ionicons
                name={m === 'table' ? 'grid-outline' : 'trending-up-outline'}
                size={16}
                color={active ? theme.colors.primary : theme.colors.textSecondary}
              />
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: active ? theme.colors.primary : theme.colors.textSecondary,
                    fontWeight: '700',
                  },
                ]}>
                {m === 'table' ? '118-Element Table' : 'Periodic Trends'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === 'table' ? (
        <>
          {/* Search & Category Filter */}
          <View style={styles.sectionGap}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Search by name, symbol, or number (e.g. Fe, 79)..."
            />
          </View>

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
                    selectedCategory === 'all'
                      ? theme.colors.primarySoft
                      : theme.colors.surface,
                  borderColor:
                    selectedCategory === 'all' ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color:
                      selectedCategory === 'all'
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    fontWeight: '600',
                  },
                ]}>
                All (118)
              </Text>
            </Pressable>

            {(Object.keys(ELEMENT_CATEGORY_META) as ElementCategory[]).map((cat) => {
              const meta = ELEMENT_CATEGORY_META[cat];
              const active = selectedCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? `${meta.color}24` : theme.colors.surface,
                      borderColor: active ? meta.color : theme.colors.border,
                    },
                  ]}>
                  <View style={[styles.catDot, { backgroundColor: meta.color }]} />
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: active ? meta.color : theme.colors.textSecondary,
                        fontWeight: '600',
                      },
                    ]}>
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {matchingSet.size === 0 ? (
            <EmptyState
              title="No matching elements"
              message="Try clearing your search or category filter."
              actionLabel="Reset"
              onAction={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
            />
          ) : (
            <GlassCard style={{ padding: 10 }}>
              <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginBottom: 8 }]}>
                Scroll horizontally to view all 18 groups · Tap any element for details
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator>
                <View>
                  {/* Group Headers */}
                  <View style={styles.gridRow}>
                    <View style={styles.periodHeaderSpacer} />
                    {Array.from({ length: 18 }, (_, i) => i + 1).map((grp) => (
                      <View key={`g-${grp}`} style={styles.groupHeaderCell}>
                        <Text style={[theme.typography.label, { color: theme.colors.textMuted, fontSize: 10 }]}>
                          {grp}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Rows 1..7 + Spacer + Rows 8..9 (Lanthanides & Actinides) */}
                  {[1, 2, 3, 4, 5, 6, 7, 0, 8, 9].map((rowNum, rIdx) => {
                    if (rowNum === 0) {
                      return <View key={`sp-${rIdx}`} style={{ height: 10 }} />;
                    }
                    const rowLabel =
                      rowNum <= 7 ? String(rowNum) : rowNum === 8 ? 'La' : 'Ac';

                    return (
                      <View key={`r-${rowNum}`} style={styles.gridRow}>
                        <View style={styles.periodHeaderCell}>
                          <Text style={[theme.typography.label, { color: theme.colors.textMuted, fontSize: 10 }]}>
                            {rowLabel}
                          </Text>
                        </View>
                        {Array.from({ length: 18 }, (_, i) => i + 1).map((colNum) => {
                          const el = gridRows.get(`${rowNum}-${colNum}`);
                          if (!el) {
                            // Show f-block placeholder marker in Period 6/7 col 3
                            if ((rowNum === 6 || rowNum === 7) && colNum === 3) {
                              return (
                                <View
                                  key={`f-${rowNum}-${colNum}`}
                                  style={[
                                    styles.emptyCell,
                                    {
                                      borderColor: theme.colors.border,
                                      borderWidth: 1,
                                      borderStyle: 'dashed',
                                    },
                                  ]}>
                                  <Text style={{ fontSize: 9, color: theme.colors.textMuted }}>
                                    {rowNum === 6 ? '57-71' : '89-103'}
                                  </Text>
                                </View>
                              );
                            }
                            return <View key={`e-${rowNum}-${colNum}`} style={styles.emptyCell} />;
                          }

                          const meta = ELEMENT_CATEGORY_META[el.category];
                          const matched = matchingSet.has(el.atomicNumber);
                          return (
                            <Pressable
                              key={el.atomicNumber}
                              onPress={() =>
                                router.push(`/explore/periodic-table/${el.atomicNumber}` as never)
                              }
                              accessibilityLabel={`${el.name}, atomic number ${el.atomicNumber}`}
                              style={({ pressed }) => [
                                styles.elCell,
                                {
                                  backgroundColor: `${meta.color}22`,
                                  borderColor: matched ? meta.color : theme.colors.border,
                                  opacity: isFiltered && !matched ? 0.22 : pressed ? 0.7 : 1,
                                },
                              ]}>
                              <Text style={{ fontSize: 9, color: meta.color, fontWeight: '700' }}>
                                {el.atomicNumber}
                              </Text>
                              <Text style={{ fontSize: 14, color: theme.colors.text, fontWeight: '700' }}>
                                {el.symbol}
                              </Text>
                              <Text
                                numberOfLines={1}
                                style={{ fontSize: 7.5, color: theme.colors.textSecondary }}>
                                {el.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            </GlassCard>
          )}
        </>
      ) : (
        /* Periodic Trends View */
        <View style={{ gap: 14 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}>
            {(Object.keys(TREND_INFO) as TrendKey[]).map((key) => {
              const active = selectedTrend === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setSelectedTrend(key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? theme.colors.primarySoft
                        : theme.colors.surface,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: active ? theme.colors.primary : theme.colors.textSecondary,
                        fontWeight: '600',
                      },
                    ]}>
                    {TREND_INFO[key].title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <GlassCard accentColor={theme.colors.primary}>
            <Badge label={`UNIT: ${trendMeta.unit}`} color={theme.colors.primary} />
            <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 8 }]}>
              {trendMeta.title}
            </Text>
            <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 6 }]}>
              {trendMeta.explanation}
            </Text>
            <View style={styles.trendBullets}>
              <Text style={[theme.typography.caption, { color: theme.colors.primary }]}>
                • Across Period: {trendMeta.acrossPeriod}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.secondary }]}>
                • Down Group: {trendMeta.downGroup}
              </Text>
            </View>
          </GlassCard>

          <GlassCard>
            <View style={styles.periodToggleRow}>
              <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
                Period {trendPeriod} Comparison
              </Text>
              <View style={styles.periodBtns}>
                {([2, 3] as const).map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => setTrendPeriod(p)}
                    style={[
                      styles.smallBtn,
                      {
                        backgroundColor:
                          trendPeriod === p
                            ? theme.colors.primarySoft
                            : theme.colors.backgroundSecondary,
                        borderColor:
                          trendPeriod === p ? theme.colors.primary : theme.colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        theme.typography.label,
                        {
                          color:
                            trendPeriod === p
                              ? theme.colors.primary
                              : theme.colors.textSecondary,
                        },
                      ]}>
                      P{p}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={{ gap: 10, marginTop: 12 }}>
              {trendElements.map((el) => {
                const val = getTrendValue(el, selectedTrend);
                const pct = val !== null ? Math.max(6, Math.round((val / maxTrendVal) * 100)) : 0;
                const meta = ELEMENT_CATEGORY_META[el.category];

                return (
                  <Pressable
                    key={el.atomicNumber}
                    onPress={() =>
                      router.push(`/explore/periodic-table/${el.atomicNumber}` as never)
                    }
                    style={styles.barRow}>
                    <Text
                      style={{
                        width: 34,
                        color: theme.colors.text,
                        fontWeight: '700',
                        fontSize: 13,
                      }}>
                      {el.symbol}
                    </Text>
                    <View
                      style={[
                        styles.barTrack,
                        { backgroundColor: theme.colors.backgroundSecondary },
                      ]}>
                      {val !== null ? (
                        <View
                          style={[
                            styles.barFill,
                            { width: `${pct}%`, backgroundColor: meta.color },
                          ]}
                        />
                      ) : null}
                    </View>
                    <Text
                      style={[
                        theme.typography.label,
                        {
                          width: 68,
                          textAlign: 'right',
                          color: val !== null ? theme.colors.text : theme.colors.textMuted,
                        },
                      ]}>
                      {val !== null ? `${val}` : 'Undefined'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>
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
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionGap: {
    marginBottom: 12,
  },
  chipsScroll: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 36,
  },
  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  gridRow: {
    flexDirection: 'row',
    gap: CELL_GAP,
    marginBottom: CELL_GAP,
  },
  periodHeaderSpacer: {
    width: 22,
  },
  groupHeaderCell: {
    width: CELL_W,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 2,
  },
  periodHeaderCell: {
    width: 22,
    height: CELL_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCell: {
    width: CELL_W,
    height: CELL_H,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  elCell: {
    width: CELL_W,
    height: CELL_H,
    borderRadius: 7,
    borderWidth: 1,
    paddingHorizontal: 3,
    paddingVertical: 3,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trendBullets: {
    marginTop: 10,
    gap: 4,
  },
  periodToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  periodBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
});
