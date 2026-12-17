import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { REACTIONS } from '@/data/reactionsData';
import { balanceChemicalEquation, EquationBalanceOutcome } from '@/services/equationBalancer';
import { getRecentSearches, saveRecentSearch } from '@/services/chemistryDataService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';

const REACTION_SUGGESTIONS = ['Neutralization', 'Esterification', 'CH4', 'NH3', 'SN2'];

const BALANCER_PRESETS = [
  'Fe + O2 -> Fe2O3',
  'CH4 + O2 -> CO2 + H2O',
  'Al + HCl -> AlCl3 + H2',
  'Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O',
];

export default function ReactionStudioScreen() {
  const { theme } = useChemLabTheme();
  const router = useRouter();

  const [mode, setMode] = useState<'explore' | 'balancer'>('explore');
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const [equationInput, setEquationInput] = useState('Fe + O2 -> Fe2O3');
  const [balanceOutcome, setBalanceOutcome] = useState<EquationBalanceOutcome>(() =>
    balanceChemicalEquation('Fe + O2 -> Fe2O3')
  );

  useEffect(() => {
    getRecentSearches('reactions').then(setRecentSearches);
  }, []);

  const normalized = query.trim().toLowerCase();

  const filteredReactions = useMemo(() => {
    if (!normalized) return REACTIONS;
    return REACTIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(normalized) ||
        r.type.toLowerCase().includes(normalized) ||
        r.balancedEquation.toLowerCase().includes(normalized) ||
        r.reactants.some((x) => x.toLowerCase().includes(normalized)) ||
        r.products.some((x) => x.toLowerCase().includes(normalized))
    );
  }, [normalized]);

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
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Reaction Studio
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            Mechanisms, 2D animations & deterministic equation balancing
          </Text>
        </View>
      </View>

      {/* Mode Switcher */}
      <View style={styles.modeRow}>
        {(
          [
            { id: 'explore', label: 'Reactions & Animations', icon: 'git-compare-outline' },
            { id: 'balancer', label: 'Equation Balancer', icon: 'scale-outline' },
          ] as const
        ).map((m) => {
          const active = mode === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => setMode(m.id)}
              style={[
                styles.modeBtn,
                {
                  backgroundColor: active ? theme.colors.secondarySoft : theme.colors.surface,
                  borderColor: active ? theme.colors.secondary : theme.colors.border,
                },
              ]}>
              <Ionicons
                name={m.icon}
                size={16}
                color={active ? theme.colors.secondary : theme.colors.textSecondary}
              />
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: active ? theme.colors.secondary : theme.colors.textSecondary,
                    fontWeight: '700',
                  },
                ]}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === 'explore' ? (
        <>
          <View style={styles.sectionGap}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              onSubmit={() => {
                if (query.trim()) saveRecentSearch('reactions', query).then(setRecentSearches);
              }}
              placeholder="Search reactions, reactants, products..."
            />
          </View>

          <View style={styles.sectionGap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsScroll}>
              {REACTION_SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => {
                    setQuery(s);
                    saveRecentSearch('reactions', s).then(setRecentSearches);
                  }}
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
                  onPress={() => setQuery(r)}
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
          </View>

          {filteredReactions.length === 0 ? (
            <EmptyState
              title="No matching reactions"
              message="Try searching for Neutralization, Esterification, Methane, Haber, or SN2."
              actionLabel="Show All"
              onAction={() => setQuery('')}
            />
          ) : (
            <View style={styles.listGap}>
              {filteredReactions.map((rxn) => (
                <GlassCard
                  key={rxn.id}
                  onPress={() => router.push(`/explore/reactions/${rxn.id}` as never)}
                  accentColor={theme.colors.secondary}>
                  <View style={styles.cardTop}>
                    <Badge label={rxn.type} color={theme.colors.secondary} />
                    {rxn.mechanismSupported ? (
                      <Badge label="Mechanism" color={theme.colors.primary} />
                    ) : null}
                  </View>
                  <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                    {rxn.name}
                  </Text>
                  <View
                    style={[
                      styles.eqStrip,
                      {
                        backgroundColor: theme.colors.backgroundSecondary,
                        borderColor: theme.colors.border,
                      },
                    ]}>
                    <Text
                      style={{
                        color: theme.colors.secondary,
                        fontFamily: 'SpaceMono',
                        fontSize: 13,
                        fontWeight: '600',
                      }}>
                      {rxn.balancedEquation}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={2}
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginTop: 8 },
                    ]}>
                    {rxn.explanation}
                  </Text>
                </GlassCard>
              ))}
            </View>
          )}
        </>
      ) : (
        /* Deterministic Equation Balancer */
        <View style={{ gap: 14 }}>
          <GlassCard accentColor={theme.colors.secondary}>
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
                <Badge label="BALANCED EQUATION" color={theme.colors.success} />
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
    paddingHorizontal: 8,
  },
  sectionGap: {
    marginBottom: 14,
  },
  chipsScroll: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  listGap: {
    gap: 12,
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
    borderRadius: 12,
    borderWidth: 1,
  },
  inputBox: {
    marginTop: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  balanceBtn: {
    marginTop: 12,
    minHeight: 46,
    borderRadius: 14,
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
    borderRadius: 10,
    borderWidth: 1,
  },
  stepBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  errRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
});
