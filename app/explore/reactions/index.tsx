import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { balanceChemicalEquation, EquationBalanceOutcome } from '@/services/equationBalancer';
import { getRecentSearches, saveRecentSearch } from '@/services/chemistryDataService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/StateViews';
import {
  ALL_REACTIONS,
  ReactionDifficulty,
  UnifiedReaction,
} from '@/data/reactionLibrary';

const DIFFICULTY_FILTERS: ('All' | ReactionDifficulty)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

const REACTION_SUGGESTIONS = ['Neutralization', 'Esterification', 'CH4', 'NH3', 'SN2'];

const BALANCER_PRESETS = [
  'Fe + O2 -> Fe2O3',
  'CH4 + O2 -> CO2 + H2O',
  'Al + HCl -> AlCl3 + H2',
  'Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O',
];

function getDifficultyColor(
  difficulty: ReactionDifficulty,
  colors: ReturnType<typeof useChemLabTheme>['theme']['colors']
): string {
  if (difficulty === 'Beginner') return colors.secondary;
  if (difficulty === 'Intermediate') return colors.primary;
  return colors.accentAmber;
}

const AllReactionCard = memo(function AllReactionCard({
  item,
  onPress,
  difficultyColor,
  accent,
  secondaryColor,
  violetColor,
  textColor,
  textSecondary,
  bgSecondary,
  borderColor,
}: {
  item: UnifiedReaction;
  onPress: (id: string) => void;
  difficultyColor: string;
  accent: string;
  secondaryColor: string;
  violetColor: string;
  textColor: string;
  textSecondary: string;
  bgSecondary: string;
  borderColor: string;
}) {
  return (
    <GlassCard
      variant="instrument"
      onPress={() => onPress(item.id)}
      accentColor={item.mechanismSupported ? secondaryColor : difficultyColor}
      accessibilityLabel={`Animate and view ${item.name}`}>
      <View style={styles.cardTop}>
        <Badge label={item.difficulty} color={difficultyColor} dot />
        <Badge label={item.type} color={secondaryColor} />
        {item.mechanismSupported ? (
          <Badge label="Mechanism" color={violetColor} dot />
        ) : null}
      </View>
      <Text style={{ color: textColor, fontSize: 15.5, fontWeight: '700', marginTop: 8 }}>
        {item.name}
      </Text>
      <View
        style={[
          styles.eqStrip,
          { backgroundColor: bgSecondary, borderColor },
        ]}>
        <Text
          style={{
            color: item.mechanismSupported ? secondaryColor : accent,
            fontFamily: 'SpaceMono',
            fontSize: 12.5,
            fontWeight: '700',
          }}>
          {item.balancedEquation}
        </Text>
      </View>
      <Text
        numberOfLines={2}
        style={{ color: textSecondary, fontSize: 12.5, lineHeight: 18, marginTop: 8 }}>
        {item.explanation}
      </Text>
      <View style={[styles.cardFooter, { borderTopColor: borderColor }]}>
        <View style={styles.cardFooterLeft}>
          <Ionicons
            name="play-circle-outline"
            size={15}
            color={item.mechanismSupported ? secondaryColor : accent}
          />
          <Text
            style={{
              color: item.mechanismSupported ? secondaryColor : accent,
              fontSize: 11.5,
              fontWeight: '700',
              letterSpacing: 0.3,
            }}>
            Animate & View Mechanism
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={15}
          color={item.mechanismSupported ? secondaryColor : accent}
        />
      </View>
    </GlassCard>
  );
});

export default function ReactionStudioScreen() {
  const { theme } = useChemLabTheme();
  const router = useRouter();

  const [mode, setMode] = useState<'reactions' | 'balancer'>('reactions');
  const [query, setQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | ReactionDifficulty>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const [equationInput, setEquationInput] = useState('Fe + O2 -> Fe2O3');
  const [balanceOutcome, setBalanceOutcome] = useState<EquationBalanceOutcome>(() =>
    balanceChemicalEquation('Fe + O2 -> Fe2O3')
  );

  useEffect(() => {
    getRecentSearches('reactions').then(setRecentSearches);
  }, []);

  const runBalancer = (raw?: string) => {
    const target = raw ?? equationInput;
    if (raw) setEquationInput(raw);
    setBalanceOutcome(balanceChemicalEquation(target));
  };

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
          <Text style={[theme.typography.eyebrow, { color: theme.colors.primary, marginBottom: 2 }]}>
            REACTION WORKBENCH
          </Text>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Reaction Studio
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            Complete reaction library, animations & deterministic equation balancing
          </Text>
        </View>
      </View>

      {/* Two-Tab Mode Switcher */}
      <View
        style={[
          styles.modeContainer,
          {
            backgroundColor: theme.colors.backgroundSecondary,
            borderColor: theme.colors.glassBorder,
          },
        ]}>
        {(
          [
            { id: 'reactions', label: 'All Reactions', icon: 'book-outline' },
            { id: 'balancer', label: 'Balancer', icon: 'scale-outline' },
          ] as const
        ).map((m) => {
          const active = mode === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => setMode(m.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.modeBtn,
                {
                  backgroundColor: active ? theme.colors.surfaceElevated : 'transparent',
                  borderColor: active ? `${theme.colors.primary}55` : 'transparent',
                },
              ]}>
              <Ionicons
                name={m.icon}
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
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === 'reactions' ? (
        <AllReactionsView
          query={query}
          onChangeQuery={setQuery}
          onSubmitSearch={() => {
            if (query.trim()) saveRecentSearch('reactions', query).then(setRecentSearches);
          }}
          recentSearches={recentSearches}
          onSelectSuggestion={(term) => {
            setQuery(term);
            saveRecentSearch('reactions', term).then(setRecentSearches);
          }}
          selectedDifficulty={selectedDifficulty}
          onSelectDifficulty={setSelectedDifficulty}
          selectedType={selectedType}
          onSelectType={setSelectedType}
          onSelectReaction={(id) => router.push(`/explore/reactions/${id}` as never)}
          theme={theme}
        />
      ) : (
        /* Deterministic Equation Balancer */
        <View style={{ gap: 14 }}>
          <GlassCard variant="instrument" accentColor={theme.colors.secondary}>
            <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
              Enter Unbalanced Equation
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 3 }]}>
              Uses exact rational Gaussian elimination and verifies atom conservation.
            </Text>

            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: theme.colors.glassBorder,
                },
              ]}>
              <TextInput
                value={equationInput}
                onChangeText={setEquationInput}
                placeholder="e.g. Fe + O2 -> Fe2O3"
                placeholderTextColor={theme.colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={() => runBalancer()}
                style={{
                  color: theme.colors.text,
                  fontFamily: 'SpaceMono',
                  fontSize: 14,
                  paddingVertical: 10,
                }}
              />
            </View>

            <Pressable
              onPress={() => runBalancer()}
              accessibilityRole="button"
              style={[styles.balanceBtn, { backgroundColor: theme.colors.secondary }]}>
              <Ionicons name="checkmark-done" size={18} color="#04111E" />
              <Text style={[theme.typography.bodyMedium, { color: '#04111E', fontWeight: '700' }]}>
                Balance Equation
              </Text>
            </Pressable>

            <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginTop: 14, marginBottom: 6 }]}>
              TRY AN EXAMPLE
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsScroll}>
              {BALANCER_PRESETS.map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => runBalancer(preset)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: theme.colors.backgroundSecondary,
                      borderColor: theme.colors.border,
                    },
                  ]}>
                  <Text style={{ color: theme.colors.primary, fontFamily: 'SpaceMono', fontSize: 12 }}>
                    {preset}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </GlassCard>

          {balanceOutcome.ok ? (
            <>
              <GlassCard accentColor={theme.colors.success}>
                <Badge label="BALANCED EQUATION" color={theme.colors.success} dot />
                <Text
                  style={{
                    color: theme.colors.text,
                    fontFamily: 'SpaceMono',
                    fontSize: 16,
                    fontWeight: '700',
                    marginTop: 10,
                  }}>
                  {balanceOutcome.balancedEquation}
                </Text>

                <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginTop: 14, marginBottom: 6 }]}>
                  ATOM CONSERVATION CHECK
                </Text>
                <View style={styles.atomCheckGrid}>
                  {balanceOutcome.atomCheck.map((ac) => (
                    <View
                      key={ac.element}
                      style={[
                        styles.atomBadge,
                        {
                          backgroundColor: theme.colors.backgroundSecondary,
                          borderColor: theme.colors.border,
                        },
                      ]}>
                      <Text style={[theme.typography.caption, { color: theme.colors.success, fontWeight: '700' }]}>
                        {ac.element}: {ac.lhs} = {ac.rhs} ✓
                      </Text>
                    </View>
                  ))}
                </View>
              </GlassCard>

              <GlassCard>
                <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
                  Step-by-Step Balancing Process
                </Text>
                <View style={{ gap: 10 }}>
                  {balanceOutcome.steps.map((st) => (
                    <View
                      key={st.title}
                      style={[
                        styles.stepBox,
                        {
                          backgroundColor: theme.colors.backgroundSecondary,
                          borderColor: theme.colors.border,
                        },
                      ]}>
                      <Text style={[theme.typography.bodyMedium, { color: theme.colors.primary }]}>
                        {st.title}
                      </Text>
                      <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 3 }]}>
                        {st.detail}
                      </Text>
                    </View>
                  ))}
                </View>
              </GlassCard>
            </>
          ) : (
            <GlassCard accentColor={theme.colors.error}>
              <View style={styles.errRow}>
                <Ionicons name="alert-circle-outline" size={22} color={theme.colors.error} />
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.h3, { color: theme.colors.error }]}>
                    Unable to Balance
                  </Text>
                  <Text style={[theme.typography.body, { color: theme.colors.text, marginTop: 4 }]}>
                    {balanceOutcome.error}
                  </Text>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 6 }]}>
                    Hint: {balanceOutcome.hint}
                  </Text>
                </View>
              </View>
            </GlassCard>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}

function AllReactionsView({
  query,
  onChangeQuery,
  onSubmitSearch,
  recentSearches,
  onSelectSuggestion,
  selectedDifficulty,
  onSelectDifficulty,
  selectedType,
  onSelectType,
  onSelectReaction,
  theme,
}: {
  query: string;
  onChangeQuery: (q: string) => void;
  onSubmitSearch: () => void;
  recentSearches: string[];
  onSelectSuggestion: (term: string) => void;
  selectedDifficulty: 'All' | ReactionDifficulty;
  onSelectDifficulty: (d: 'All' | ReactionDifficulty) => void;
  selectedType: string;
  onSelectType: (t: string) => void;
  onSelectReaction: (id: string) => void;
  theme: ReturnType<typeof useChemLabTheme>['theme'];
}) {
  const types = useMemo(
    () => ['All', ...Array.from(new Set(ALL_REACTIONS.map((r) => r.type)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_REACTIONS.filter((r) => {
      if (selectedDifficulty !== 'All' && r.difficulty !== selectedDifficulty) return false;
      if (selectedType !== 'All' && r.type !== selectedType) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.balancedEquation.toLowerCase().includes(q) ||
        r.explanation.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.difficulty.toLowerCase().includes(q) ||
        r.reactants.some((x) => x.toLowerCase().includes(q)) ||
        r.products.some((x) => x.toLowerCase().includes(q))
      );
    });
  }, [query, selectedDifficulty, selectedType]);

  const renderItem = useCallback(
    ({ item }: { item: UnifiedReaction }) => (
      <AllReactionCard
        item={item}
        onPress={onSelectReaction}
        difficultyColor={getDifficultyColor(item.difficulty, theme.colors)}
        accent={theme.colors.primary}
        secondaryColor={theme.colors.secondary}
        violetColor={theme.colors.accentViolet}
        textColor={theme.colors.text}
        textSecondary={theme.colors.textSecondary}
        bgSecondary={theme.colors.backgroundSecondary}
        borderColor={theme.colors.glassBorder}
      />
    ),
    [onSelectReaction, theme.colors]
  );

  return (
    <View>
      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={onChangeQuery}
          onSubmit={onSubmitSearch}
          placeholder="Search all reactions, reagents, or definitions..."
        />
      </View>

      {/* Quick Suggestions & Recent Searches */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        {REACTION_SUGGESTIONS.map((s) => (
          <Pressable
            key={s}
            onPress={() => onSelectSuggestion(s)}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
              },
            ]}>
            <Text style={[theme.typography.caption, { color: theme.colors.secondary }]}>
              {s}
            </Text>
          </Pressable>
        ))}
        {recentSearches.map((r) => (
          <Pressable
            key={`rec-${r}`}
            onPress={() => onChangeQuery(r)}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.backgroundSecondary,
                borderColor: theme.colors.border,
              },
            ]}>
            <Ionicons name="time-outline" size={13} color={theme.colors.textSecondary} />
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              {r}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Difficulty Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        {DIFFICULTY_FILTERS.map((diff) => {
          const active = selectedDifficulty === diff;
          const chipColor =
            diff === 'All'
              ? theme.colors.primary
              : getDifficultyColor(diff, theme.colors);
          return (
            <Pressable
              key={diff}
              onPress={() => onSelectDifficulty(diff)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? `${chipColor}1E` : theme.colors.surface,
                  borderColor: active ? chipColor : theme.colors.border,
                },
              ]}>
              {diff !== 'All' ? (
                <View style={[styles.diffDot, { backgroundColor: chipColor }]} />
              ) : null}
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: active ? chipColor : theme.colors.textSecondary,
                    fontWeight: '700',
                  },
                ]}>
                {diff}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        {types.map((t) => {
          const active = selectedType === t;
          return (
            <Pressable
              key={t}
              onPress={() => onSelectType(t)}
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
                {t}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHeader
        eyebrow="COMPLETE REACTION LIBRARY"
        title="All Reactions"
        subtitle={`${filtered.length} of ${ALL_REACTIONS.length} reactions · Tap any reaction to animate`}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching reactions"
          message="Try clearing your search or selecting All difficulty levels."
          actionLabel="Reset Filters"
          onAction={() => {
            onChangeQuery('');
            onSelectDifficulty('All');
            onSelectType('All');
          }}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          scrollEnabled={false}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={5}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
    </View>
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
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    marginBottom: 16,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 40,
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 12,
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
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  diffDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cardTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  eqStrip: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  cardFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inputBox: {
    marginTop: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  balanceBtn: {
    marginTop: 12,
    minHeight: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  atomCheckGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  atomBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  stepBox: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  errRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
});
