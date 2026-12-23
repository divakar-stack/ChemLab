import React, { memo, useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { useLearning } from '@/context/LearningContext';
import {
  COMMON_POLYATOMIC_IONS,
  FORMULA_CATEGORIES,
  FORMULAS,
  FormulaCategoryId,
  FUNDAMENTAL_CONSTANTS,
} from '@/data/formulaData';
import { explainFormulaHybrid, FormulaExplainResult } from '@/services/formulaApi';
import { FormulaExplainModal } from '@/components/formulas/FormulaExplainModal';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';
import { REFERENCE_FORMULAS, ReferenceFormula } from '@/data/formulas';

type FormulaTab = 'formulas' | 'syllabus' | 'constants' | 'finder';
type FormulaDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

const DIFFICULTY_LEVELS: ('All' | FormulaDifficulty)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

function getFormulaDifficulty(item: ReferenceFormula): FormulaDifficulty {
  if (item.level === 'Class 11') return 'Beginner';
  if (item.level === 'M.Sc') return 'Advanced';
  return 'Intermediate';
}

const ReferenceFormulaCard = memo(function ReferenceFormulaCard({
  item,
  accent,
  surfaceBorder,
  bgSecondary,
  textColor,
  mutedColor,
  secondaryColor,
  onExplain,
}: {
  item: ReferenceFormula;
  accent: string;
  surfaceBorder: string;
  bgSecondary: string;
  textColor: string;
  mutedColor: string;
  secondaryColor: string;
  onExplain: (query: string) => void;
}) {
  return (
    <GlassCard accentColor={accent}>
      <View style={styles.cardTop}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 }}>
          <Badge label={getFormulaDifficulty(item)} color={accent} />
          <Badge label={item.category} color={secondaryColor} />
        </View>
        <Pressable
          onPress={() => onExplain(`${item.name} (${item.equation})`)}
          hitSlop={8}
          style={[
            styles.calcBtn,
            { backgroundColor: `${accent}18`, borderColor: `${accent}55` },
          ]}>
          <Text style={[styles.calcBtnText, { color: accent }]}>Explain ✨</Text>
        </Pressable>
      </View>

      <Text style={{ color: textColor, fontSize: 16, fontWeight: '700', marginTop: 8 }}>
        {item.name}
      </Text>

      <View
        style={[
          styles.exprBox,
          { backgroundColor: bgSecondary, borderColor: surfaceBorder },
        ]}>
        <Text
          style={{
            color: accent,
            fontFamily: 'SpaceMono',
            fontSize: 14,
            fontWeight: '700',
          }}>
          {item.equation}
        </Text>
      </View>

      {item.variables ? (
        <Text style={{ color: mutedColor, fontSize: 12, marginTop: 8, lineHeight: 17 }}>
          {item.variables}
        </Text>
      ) : null}
    </GlassCard>
  );
});

const FINDER_VARS = [
  'P', 'V', 'n', 'T', 'm', 'M', 'rho', 'dG', 'dH', 'dS', 'pH', 'pKa', 'E', 'Q', 'k', 't', 'h', 'nu', 'IHD',
];

export default function FormulaLibraryScreen() {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const { recentFormulaIds } = useLearning();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<FormulaTab>('formulas');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | FormulaCategoryId>('all');
  const [refQuery, setRefQuery] = useState('');
  const [selectedRefLevel, setSelectedRefLevel] = useState<'All' | FormulaDifficulty>('All');
  const [selectedRefCategory, setSelectedRefCategory] = useState<string>('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);
  const [selectedFinderVars, setSelectedFinderVars] = useState<string[]>([]);

  // Hybrid AI / RDKit Explainer Modal state
  const [explainVisible, setExplainVisible] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);
  const [explainResult, setExplainResult] = useState<FormulaExplainResult | null>(null);

  const handleOpenExplain = useCallback(async (targetQuery: string) => {
    setExplainVisible(true);
    setExplainLoading(true);
    setExplainError(null);
    setExplainResult(null);
    try {
      const res = await explainFormulaHybrid(targetQuery);
      setExplainResult(res);
    } catch (err) {
      setExplainError(
        err instanceof Error ? err.message : 'Could not explain this formula.'
      );
    } finally {
      setExplainLoading(false);
    }
  }, []);

  const refCategories = useMemo(
    () => ['All', ...Array.from(new Set(REFERENCE_FORMULAS.map((f) => f.category)))],
    []
  );

  const filteredRefFormulas = useMemo(() => {
    const q = refQuery.trim().toLowerCase();
    return REFERENCE_FORMULAS.filter((f) => {
      if (selectedRefLevel !== 'All' && getFormulaDifficulty(f) !== selectedRefLevel) return false;
      if (selectedRefCategory !== 'All' && f.category !== selectedRefCategory) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.equation.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        (f.variables?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [refQuery, selectedRefLevel, selectedRefCategory]);

  const renderRefFormulaItem = useCallback(
    ({ item }: { item: ReferenceFormula }) => (
      <ReferenceFormulaCard
        item={item}
        accent={theme.colors.primary}
        surfaceBorder={theme.colors.glassBorder}
        bgSecondary={theme.colors.backgroundSecondary}
        textColor={theme.colors.text}
        mutedColor={theme.colors.textSecondary}
        secondaryColor={theme.colors.secondary}
        onExplain={handleOpenExplain}
      />
    ),
    [
      theme.colors.primary,
      theme.colors.glassBorder,
      theme.colors.backgroundSecondary,
      theme.colors.text,
      theme.colors.textSecondary,
      theme.colors.secondary,
      handleOpenExplain,
    ]
  );

  const handleCopyConstant = async (symbol: string, value: string) => {
    await Clipboard.setStringAsync(value);
    setCopiedSymbol(symbol);
    setTimeout(() => setCopiedSymbol((prev) => (prev === symbol ? null : prev)), 1500);
  };

  const toggleFinderVar = (sym: string) => {
    setSelectedFinderVars((prev) =>
      prev.includes(sym) ? prev.filter((x) => x !== sym) : [...prev, sym]
    );
  };

  const finderMatches = useMemo(() => {
    if (selectedFinderVars.length === 0) return FORMULAS;
    return FORMULAS.filter((f) => {
      const syms = new Set([
        ...(f.variables?.map((v) => v.symbol) ?? []),
        ...f.symbols.map((s) => s.symbol),
      ]);
      return selectedFinderVars.every((v) => syms.has(v));
    });
  }, [selectedFinderVars]);

  const categoryMap = useMemo(
    () => new Map(FORMULA_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const recentFormulas = useMemo(
    () =>
      recentFormulaIds
        .map((id) => FORMULAS.find((f) => f.id === id))
        .filter((f): f is NonNullable<typeof f> => Boolean(f)),
    [recentFormulaIds]
  );

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (selectedCategory !== 'all' && f.categoryId !== selectedCategory) return false;
      if (bookmarkedOnly && !isBookmarked(f.id)) return false;
      if (!q) return true;
      const catTitle = categoryMap.get(f.categoryId)?.title.toLowerCase() ?? '';
      return (
        f.name.toLowerCase().includes(q) ||
        f.expression.toLowerCase().includes(q) ||
        catTitle.includes(q) ||
        f.symbols.some(
          (s) =>
            s.symbol.toLowerCase().includes(q) ||
            s.meaning.toLowerCase().includes(q)
        )
      );
    });
  }, [query, selectedCategory, bookmarkedOnly, isBookmarked, categoryMap]);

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
            Formula Library
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {FORMULAS.length} equations · Constants · Formula Finder
          </Text>
        </View>

        <Pressable
          onPress={() => setBookmarkedOnly((prev) => !prev)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Toggle bookmarked formulas filter"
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

      {/* Top Sub-Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.chipsScroll, styles.sectionGap]}>
        {(
          [
            { id: 'formulas', label: 'Formulas' },
            { id: 'syllabus', label: `All ${REFERENCE_FORMULAS.length} Syllabus` },
            { id: 'constants', label: 'Constants & Ions' },
            { id: 'finder', label: 'Formula Finder' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.subTabBtn,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.subTabText,
                  { color: active ? '#04121f' : theme.colors.text },
                ]}
                numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {activeTab === 'syllabus' && (
        <View>
          <View style={styles.sectionGap}>
            <SearchBar
              value={refQuery}
              onChangeText={setRefQuery}
              placeholder="Search 200+ chemistry formulas..."
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
            style={styles.sectionGap}>
            {DIFFICULTY_LEVELS.map((lvl) => {
              const active = selectedRefLevel === lvl;
              return (
                <Pressable
                  key={lvl}
                  onPress={() => setSelectedRefLevel(lvl)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: active ? theme.colors.primary : theme.colors.textSecondary,
                        fontWeight: '700',
                      },
                    ]}>
                    {lvl}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
            style={styles.sectionGap}>
            {refCategories.map((cat) => {
              const active = selectedRefCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setSelectedRefCategory(cat)}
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
                        fontWeight: '600',
                      },
                    ]}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <SectionHeader
            title="Syllabus Formula Bank"
            subtitle={`${filteredRefFormulas.length} of ${REFERENCE_FORMULAS.length} formulas`}
          />

          {filteredRefFormulas.length === 0 ? (
            <EmptyState
              title="No matching formulas"
              message="Try clearing your search or selecting All levels."
              actionLabel="Reset Filters"
              onAction={() => {
                setRefQuery('');
                setSelectedRefLevel('All');
                setSelectedRefCategory('All');
              }}
            />
          ) : (
            <FlatList
              data={filteredRefFormulas}
              keyExtractor={(item) => item.id}
              renderItem={renderRefFormulaItem}
              scrollEnabled={false}
              initialNumToRender={12}
              maxToRenderPerBatch={12}
              windowSize={5}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            />
          )}
        </View>
      )}

      {activeTab === 'constants' && (
        <View style={styles.listGap}>
          <SectionHeader
            title="Fundamental Constants"
            subtitle="Tap any constant to copy its numerical value"
          />
          {FUNDAMENTAL_CONSTANTS.map((c) => (
            <GlassCard
              key={c.symbol}
              onPress={() => handleCopyConstant(c.symbol, c.copyValue)}>
              <View style={styles.cardTop}>
                <Badge label={c.symbol} color={theme.colors.primary} />
                <Text style={[theme.typography.caption, { color: theme.colors.secondary }]}>
                  {copiedSymbol === c.symbol ? 'Copied!' : 'Tap to copy'}
                </Text>
              </View>
              <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 6 }]}>
                {c.name}
              </Text>
              <Text
                style={{
                  color: theme.colors.primary,
                  fontFamily: 'SpaceMono',
                  fontSize: 15,
                  fontWeight: '700',
                  marginTop: 4,
                }}>
                {c.value}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textMuted, marginTop: 4 }]}>
                {c.note}
              </Text>
            </GlassCard>
          ))}

          <SectionHeader
            title="Common Polyatomic Ions"
            subtitle="Names, charges & example salts"
          />
          {COMMON_POLYATOMIC_IONS.map((ion) => (
            <GlassCard key={ion.formula}>
              <View style={styles.cardTop}>
                <Text
                  style={{
                    color: theme.colors.primary,
                    fontFamily: 'SpaceMono',
                    fontSize: 16,
                    fontWeight: '700',
                  }}>
                  {ion.formula}
                </Text>
                <Badge label={`Charge ${ion.charge}`} color={theme.colors.secondary} />
              </View>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.text, marginTop: 4 }]}>
                {ion.name}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
                Example: {ion.exampleCompound}
              </Text>
            </GlassCard>
          ))}
        </View>
      )}

      {activeTab === 'finder' && (
        <View style={styles.listGap}>
          <SectionHeader
            title="Which Formula Should I Use?"
            subtitle="Tap your known & unknown variables to filter matching equations"
          />
          <View style={styles.finderChipsWrap}>
            {FINDER_VARS.map((sym) => {
              const active = selectedFinderVars.includes(sym);
              return (
                <Pressable
                  key={sym}
                  onPress={() => toggleFinderVar(sym)}
                  style={[
                    styles.finderChip,
                    {
                      backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}>
                  <Text
                    style={{
                      color: active ? '#04121f' : theme.colors.text,
                      fontFamily: 'SpaceMono',
                      fontSize: 12.5,
                      fontWeight: '700',
                    }}>
                    {sym}
                  </Text>
                </Pressable>
              );
            })}
            {selectedFinderVars.length > 0 && (
              <Pressable
                onPress={() => setSelectedFinderVars([])}
                style={[
                  styles.finderChip,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.border,
                  },
                ]}>
                <Text style={[theme.typography.caption, { color: theme.colors.error }]}>
                  Clear
                </Text>
              </Pressable>
            )}
          </View>

          <SectionHeader
            title="Matching Formulas"
            subtitle={`${finderMatches.length} match${finderMatches.length === 1 ? '' : 'es'}`}
          />
          {finderMatches.map((f) => {
            const cat = categoryMap.get(f.categoryId);
            return (
              <GlassCard
                key={`finder-${f.id}`}
                onPress={() => router.push(`/formulas/${f.id}` as never)}
                accentColor={cat?.accent}>
                <Badge label={cat?.title ?? 'Formula'} color={cat?.accent} />
                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 6 }]}>
                  {f.name}
                </Text>
                <Text
                  style={{
                    color: cat?.accent ?? theme.colors.primary,
                    fontFamily: 'SpaceMono',
                    fontSize: 14,
                    marginTop: 4,
                  }}>
                  {f.expression}
                </Text>
              </GlassCard>
            );
          })}
        </View>
      )}

      {activeTab === 'formulas' && (
        <>
          {/* Search */}
      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search formulas, symbols, or concepts..."
        />
      </View>

      {/* 11 Category Filter Chips */}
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
            All ({FORMULAS.length})
          </Text>
        </Pressable>
        {FORMULA_CATEGORIES.map((cat) => {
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

      {/* Recently Viewed Formulas */}
      {recentFormulas.length > 0 && query.trim().length === 0 && !bookmarkedOnly ? (
        <View style={styles.sectionGap}>
          <SectionHeader title="Recently Viewed Formulas" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentScroll}>
            {recentFormulas.map((f) => {
              const cat = categoryMap.get(f.categoryId);
              return (
                <GlassCard
                  key={f.id}
                  onPress={() => router.push(`/formulas/${f.id}` as never)}
                  accentColor={cat?.accent}
                  style={styles.recentCard}>
                  <Badge label={cat?.title ?? 'Formula'} color={cat?.accent} />
                  <Text
                    numberOfLines={1}
                    style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                    {f.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: theme.colors.primary,
                      fontFamily: 'SpaceMono',
                      fontSize: 13,
                      marginTop: 4,
                    }}>
                    {f.expression}
                  </Text>
                </GlassCard>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Formula List */}
      <SectionHeader
        title={
          selectedCategory === 'all'
            ? 'All Formulas'
            : categoryMap.get(selectedCategory)?.title ?? 'Formulas'
        }
        subtitle={`${filteredFormulas.length} formula${filteredFormulas.length === 1 ? '' : 's'}`}
      />

      {filteredFormulas.length === 0 ? (
        <View style={{ gap: 12 }}>
          {query.trim().length > 0 && (
            <Pressable
              onPress={() => handleOpenExplain(query)}
              style={[styles.explainBtn, { backgroundColor: theme.colors.primary }]}>
              <Ionicons name="sparkles" size={17} color="#04121f" />
              <Text style={styles.explainBtnText}>
                Explain &ldquo;{query.trim()}&rdquo; with AI & RDKit ✨
              </Text>
            </Pressable>
          )}
          <EmptyState
            title="No formulas found"
            message="Try clearing your search or use the Smart Formula Explainer above."
            actionLabel="Reset Filters"
            onAction={() => {
              setQuery('');
              setSelectedCategory('all');
              setBookmarkedOnly(false);
            }}
          />
        </View>
      ) : (
        <View style={styles.listGap}>
          {query.trim().length > 0 && (
            <Pressable
              onPress={() => handleOpenExplain(query)}
              style={[styles.explainBtn, { backgroundColor: theme.colors.secondarySoft, borderWidth: 1, borderColor: theme.colors.secondary }]}>
              <Ionicons name="sparkles" size={16} color={theme.colors.secondary} />
              <Text style={[styles.explainBtnText, { color: theme.colors.secondary }]}>
                Explain Any Formula / Equation: &ldquo;{query.trim()}&rdquo; ✨
              </Text>
            </Pressable>
          )}
          {filteredFormulas.map((f) => {
            const cat = categoryMap.get(f.categoryId);
            const bookmarked = isBookmarked(f.id);
            return (
              <GlassCard
                key={f.id}
                onPress={() => router.push(`/formulas/${f.id}` as never)}
                accentColor={cat?.accent}>
                <View style={styles.cardTop}>
                  <Badge label={cat?.title ?? 'Formula'} color={cat?.accent} />
                  <Pressable
                    onPress={() => toggleBookmark(f.id)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark formula'}>
                    <Ionicons
                      name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={bookmarked ? theme.colors.primary : theme.colors.textMuted}
                    />
                  </Pressable>
                </View>

                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                  {f.name}
                </Text>

                <View
                  style={[
                    styles.exprBox,
                    {
                      backgroundColor: theme.colors.backgroundSecondary,
                      borderColor: theme.colors.border,
                    },
                  ]}>
                  <Text
                    style={{
                      color: cat?.accent ?? theme.colors.primary,
                      fontFamily: 'SpaceMono',
                      fontSize: 14,
                      fontWeight: '600',
                    }}>
                    {f.expression}
                  </Text>
                </View>

                <View style={styles.cardFooter}>
                  <Text
                    numberOfLines={1}
                    style={[theme.typography.caption, { color: theme.colors.textSecondary, flex: 1 }]}>
                    {f.units}
                  </Text>
                  {f.linkedCalculatorRoute ? (
                    <Pressable
                      onPress={() => router.push(f.linkedCalculatorRoute as never)}
                      style={[
                        styles.calcBtn,
                        {
                          backgroundColor: theme.colors.primarySoft,
                          borderColor: theme.colors.primary,
                        },
                      ]}>
                      <Text style={[styles.calcBtnText, { color: theme.colors.primary }]}>
                        Calculate →
                      </Text>
                    </Pressable>
                  ) : (
                    <Ionicons name="chevron-forward" size={17} color={theme.colors.textMuted} />
                  )}
                </View>
              </GlassCard>
            );
          })}
        </View>
      )}
        </>
      )}

      <FormulaExplainModal
        visible={explainVisible}
        loading={explainLoading}
        error={explainError}
        result={explainResult}
        onClose={() => setExplainVisible(false)}
      />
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
    paddingHorizontal: 14,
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
    width: 215,
  },
  listGap: {
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exprBox: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  subTabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  subTabBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  finderChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  finderChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  explainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  explainBtnText: {
    color: '#04121f',
    fontSize: 13,
    fontWeight: '700',
  },
  calcBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  calcBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
