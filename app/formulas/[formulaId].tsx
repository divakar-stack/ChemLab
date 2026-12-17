import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { useLearning } from '@/context/LearningContext';
import { FORMULA_CATEGORIES, FORMULAS } from '@/data/formulaData';
import {
  explainFormulaHybrid,
  FormulaExplainResult,
  FormulaRearrangeResult,
  rearrangeFormulaSymbolic,
} from '@/services/formulaApi';
import { FormulaExplainModal } from '@/components/formulas/FormulaExplainModal';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';

export default function FormulaDetailScreen() {
  const { formulaId } = useLocalSearchParams<{ formulaId: string }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const { recordFormulaView } = useLearning();
  const router = useRouter();

  const [rearrangingVar, setRearrangingVar] = useState<string | null>(null);
  const [rearrangeLoading, setRearrangeLoading] = useState(false);
  const [rearrangeResult, setRearrangeResult] = useState<FormulaRearrangeResult | null>(null);
  const [rearrangeError, setRearrangeError] = useState<string | null>(null);

  const [explainVisible, setExplainVisible] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);
  const [explainResult, setExplainResult] = useState<FormulaExplainResult | null>(null);

  const formula = FORMULAS.find((f) => f.id === formulaId);
  const category = formula
    ? FORMULA_CATEGORIES.find((c) => c.id === formula.categoryId)
    : undefined;

  useEffect(() => {
    if (formula) {
      recordFormulaView(formula.id);
    }
  }, [formula, recordFormulaView]);

  if (!formula) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Formula Not Found"
          message="We could not locate that formula in the library."
          actionLabel="Back to Formulas"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const accent = category?.accent ?? theme.colors.primary;
  const bookmarked = isBookmarked(formula.id);
  const relatedFormulas = formula.relatedFormulaIds
    .map((id) => FORMULAS.find((f) => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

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
          <Text style={[theme.typography.label, { color: accent }]} numberOfLines={1}>
            {category?.title.toUpperCase()}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {formula.name}
          </Text>
        </View>

        <Pressable
          onPress={() => toggleBookmark(formula.id)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark formula'}
          style={[
            styles.circleBtn,
            {
              backgroundColor: bookmarked ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: bookmarked ? theme.colors.primary : theme.colors.glassBorder,
            },
          ]}>
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={bookmarked ? theme.colors.primary : theme.colors.text}
          />
        </Pressable>
      </View>

      {/* 1 & 2. Formula Name & Expression */}
      <GlassCard accentColor={accent} style={styles.cardGap}>
        <Badge label={category?.title ?? 'Formula'} color={accent} />
        <Text style={[theme.typography.h1, { color: theme.colors.text, marginTop: 10 }]}>
          {formula.name}
        </Text>
        <View
          style={[
            styles.expressionBanner,
            {
              backgroundColor: theme.colors.backgroundSecondary,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Text
            style={{
              color: accent,
              fontFamily: 'SpaceMono',
              fontSize: 18,
              fontWeight: '700',
            }}>
            {formula.expression}
          </Text>
        </View>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 12 }]}>
          {formula.explanation}
        </Text>

        {formula.examTip ? (
          <View
            style={[
              styles.tipBox,
              {
                backgroundColor: `${theme.colors.accentAmber}16`,
                borderColor: `${theme.colors.accentAmber}44`,
              },
            ]}>
            <Ionicons name="bulb-outline" size={16} color={theme.colors.accentAmber} />
            <Text style={[theme.typography.caption, { color: theme.colors.text, flex: 1 }]}>
              Exam Tip: {formula.examTip}
            </Text>
          </View>
        ) : null}

        <View style={styles.actionRow}>
          {formula.linkedCalculatorRoute ? (
            <Pressable
              onPress={() => router.push(formula.linkedCalculatorRoute as never)}
              style={[styles.primaryActionBtn, { backgroundColor: theme.colors.primary }]}>
              <Ionicons name="calculator-outline" size={16} color="#04121f" />
              <Text style={styles.primaryActionText}>Calculate →</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={async () => {
              setExplainVisible(true);
              setExplainLoading(true);
              setExplainError(null);
              setExplainResult(null);
              try {
                const res = await explainFormulaHybrid(formula.name);
                setExplainResult(res);
              } catch (err) {
                setExplainError(
                  err instanceof Error ? err.message : 'Unable to explain formula.'
                );
              } finally {
                setExplainLoading(false);
              }
            }}
            style={[
              styles.secondaryActionBtn,
              {
                backgroundColor: theme.colors.secondarySoft,
                borderColor: theme.colors.secondary,
              },
            ]}>
            <Ionicons name="sparkles" size={15} color={theme.colors.secondary} />
            <Text style={[styles.secondaryActionText, { color: theme.colors.secondary }]}>
              Explain in Detail ✨
            </Text>
          </Pressable>
        </View>
      </GlassCard>

      {/* Symbolic Variable Rearranger (SymPy) */}
      {formula.sympyExpr && formula.variables && formula.variables.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <View style={styles.cardTopRow}>
            <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
              Symbolic Rearranger (SymPy)
            </Text>
            <Badge label="Tap Variable" color={theme.colors.primary} />
          </View>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
            Tap any variable below to algebraically isolate it:
          </Text>
          <View style={styles.varChipRow}>
            {formula.variables.map((v) => {
              const active = rearrangingVar === v.symbol;
              return (
                <Pressable
                  key={v.symbol}
                  onPress={async () => {
                    setRearrangingVar(v.symbol);
                    setRearrangeLoading(true);
                    setRearrangeError(null);
                    try {
                      const res = await rearrangeFormulaSymbolic(
                        formula.sympyExpr!,
                        v.symbol
                      );
                      setRearrangeResult(res);
                    } catch (err) {
                      setRearrangeError(
                        err instanceof Error
                          ? err.message
                          : 'Connect to backend for symbolic rearrangement.'
                      );
                      setRearrangeResult(null);
                    } finally {
                      setRearrangeLoading(false);
                    }
                  }}
                  style={[
                    styles.varChip,
                    {
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.backgroundSecondary,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}>
                  <Text
                    style={{
                      color: active ? '#04121f' : theme.colors.text,
                      fontFamily: 'SpaceMono',
                      fontSize: 13,
                      fontWeight: '700',
                    }}>
                    Solve for {v.symbol}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {rearrangeLoading ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginTop: 8 }} />
          ) : rearrangeError ? (
            <Text style={[theme.typography.caption, { color: theme.colors.error, marginTop: 8 }]}>
              {rearrangeError}
            </Text>
          ) : rearrangeResult ? (
            <View
              style={[
                styles.expressionBanner,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: theme.colors.primary,
                },
              ]}>
              <Text
                style={{
                  color: theme.colors.primary,
                  fontFamily: 'SpaceMono',
                  fontSize: 15,
                  fontWeight: '700',
                }}>
                {rearrangeResult.rearranged_equation}
              </Text>
            </View>
          ) : null}
        </GlassCard>
      ) : null}

      {/* 3. Explanation of Every Symbol */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Symbol Definitions
        </Text>
        <View style={{ gap: 8 }}>
          {formula.symbols.map((item) => (
            <View
              key={item.symbol}
              style={[
                styles.symbolRow,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: theme.colors.border,
                },
              ]}>
              <Text
                style={{
                  color: accent,
                  fontFamily: 'SpaceMono',
                  fontWeight: '700',
                  fontSize: 14,
                  minWidth: 72,
                }}>
                {item.symbol}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.text, flex: 1 }]}>
                {item.meaning}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      {/* 4. Units & 5. Conditions of Applicability */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
          Units
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          {formula.units}
        </Text>

        <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 14 }]}>
          Conditions of Applicability
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          {formula.conditions}
        </Text>
      </GlassCard>

      {/* 6. Derivation / Origin */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
          Derivation & Theoretical Basis
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 6 }]}>
          {formula.derivation}
        </Text>
      </GlassCard>

      {/* 7. Solved Example */}
      <GlassCard accentColor={theme.colors.secondary} style={styles.cardGap}>
        <Badge label="SOLVED EXAMPLE" color={theme.colors.secondary} />
        <Text style={[theme.typography.bodyMedium, { color: theme.colors.text, marginTop: 10 }]}>
          {formula.workedExample.problem}
        </Text>
        <View style={{ gap: 6, marginTop: 10 }}>
          {formula.workedExample.steps.map((step, idx) => (
            <Text key={step} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              {idx + 1}. {step}
            </Text>
          ))}
        </View>
        <View
          style={[
            styles.resultBox,
            { backgroundColor: theme.colors.secondarySoft, borderColor: theme.colors.secondary },
          ]}>
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.secondary }]}>
            Result: {formula.workedExample.result}
          </Text>
        </View>
      </GlassCard>

      {/* 8. Common Mistakes */}
      <GlassCard accentColor={theme.colors.warning} style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          Common Mistakes to Avoid
        </Text>
        <View style={{ gap: 8 }}>
          {formula.commonMistakes.map((mistake) => (
            <View key={mistake} style={styles.mistakeRow}>
              <Ionicons name="alert-circle-outline" size={17} color={theme.colors.warning} />
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, flex: 1 }]}>
                {mistake}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      {/* 9. Related Formulas */}
      {relatedFormulas.length > 0 ? (
        <View style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
            Related Formulas
          </Text>
          <View style={{ gap: 10 }}>
            {relatedFormulas.map((rel) => {
              const relCat = FORMULA_CATEGORIES.find((c) => c.id === rel.categoryId);
              return (
                <GlassCard
                  key={rel.id}
                  onPress={() => router.push(`/formulas/${rel.id}` as never)}
                  accentColor={relCat?.accent}>
                  <View style={styles.relatedRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                        {rel.name}
                      </Text>
                      <Text
                        style={{
                          color: relCat?.accent ?? theme.colors.primary,
                          fontFamily: 'SpaceMono',
                          fontSize: 13,
                          marginTop: 2,
                        }}>
                        {rel.expression}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
                  </View>
                </GlassCard>
              );
            })}
          </View>
        </View>
      ) : null}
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
  cardGap: {
    marginBottom: 14,
  },
  expressionBanner: {
    marginTop: 14,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  symbolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  resultBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  mistakeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryActionText: {
    color: '#04121f',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryActionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  varChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  varChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
});
