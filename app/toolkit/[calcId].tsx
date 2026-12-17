import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { TOOLKIT_CATEGORIES, getCalculatorById } from '@/data/toolkitData';
import {
  CalcInputMap,
  CalcUnitMap,
  CalculationOutcome,
  runChemistryCalculation,
} from '@/services/calculatorEngine';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';

const RECENT_CALC_KEY = '@chemlab/recent_calculators';

export default function CalculatorScreen() {
  const { calcId } = useLocalSearchParams<{ calcId: string }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const calc = calcId ? getCalculatorById(calcId) : undefined;
  const category = calc
    ? TOOLKIT_CATEGORIES.find((c) => c.id === calc.categoryId)
    : undefined;

  const [inputs, setInputs] = useState<CalcInputMap>({});
  const [units, setUnits] = useState<CalcUnitMap>({});
  const [outcome, setOutcome] = useState<CalculationOutcome | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!calc) return;
    const defaults: CalcUnitMap = {};
    calc.fields.forEach((f) => {
      if (f.defaultUnit) defaults[f.key] = f.defaultUnit;
    });
    if (calc.id === 'ph-calculator') defaults.acidType = 'strong-acid';
    if (calc.id === 'poh-calculator') defaults.baseType = 'strong-base';
    setUnits(defaults);
    setInputs({});
    setOutcome(null);

    AsyncStorage.getItem(RECENT_CALC_KEY)
      .then((raw) => {
        const list: string[] = raw ? JSON.parse(raw) : [];
        const next = [calc.id, ...list.filter((x) => x !== calc.id)].slice(0, 6);
        return AsyncStorage.setItem(RECENT_CALC_KEY, JSON.stringify(next));
      })
      .catch(() => {});
  }, [calc]);

  if (!calc) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Calculator Not Found"
          message="Could not locate the requested calculator."
          actionLabel="Back to Toolkit"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const accent = category?.accent ?? theme.colors.primary;
  const bookmarked = isBookmarked(calc.id);

  const handleCalculate = () => {
    setOutcome(runChemistryCalculation(calc.id, inputs, units));
  };

  const handleReset = () => {
    setInputs({});
    setOutcome(null);
  };

  const handleFillExample = () => {
    setInputs(calc.exampleInputs);
    if (calc.exampleUnits) {
      setUnits((prev) => ({ ...prev, ...calc.exampleUnits }));
    }
    setOutcome(
      runChemistryCalculation(calc.id, calc.exampleInputs, {
        ...units,
        ...(calc.exampleUnits ?? {}),
      })
    );
  };

  const handleCopyResult = async () => {
    if (outcome?.ok) {
      await Clipboard.setStringAsync(`${calc.title}: ${outcome.finalAnswer}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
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
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.label, { color: accent }]}>
            {category?.title.toUpperCase()}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {calc.title}
          </Text>
        </View>
        <Pressable
          onPress={() => toggleBookmark(calc.id)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark calculator'}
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

      {/* Explanation & Formula */}
      <GlassCard accentColor={accent} style={styles.cardGap}>
        <Text style={[theme.typography.h2, { color: theme.colors.text }]}>{calc.title}</Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          {calc.shortExplanation}
        </Text>
        <View
          style={[
            styles.formulaBox,
            {
              backgroundColor: theme.colors.backgroundSecondary,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Text style={[theme.typography.label, { color: accent, marginBottom: 4 }]}>
            RELEVANT FORMULA
          </Text>
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: 'SpaceMono',
              fontSize: 14,
              fontWeight: '700',
            }}>
            {calc.formula}
          </Text>
        </View>
      </GlassCard>

      {/* Inputs */}
      <GlassCard style={styles.cardGap}>
        <View style={styles.inputHeaderRow}>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>Inputs</Text>
          <Pressable
            onPress={handleFillExample}
            style={[styles.exampleBtn, { backgroundColor: theme.colors.primarySoft }]}>
            <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
              Fill Example
            </Text>
          </Pressable>
        </View>

        <View style={{ gap: 12, marginTop: 12 }}>
          {calc.fields.map((field) => {
            const isModeField =
              (calc.id === 'ph-calculator' && field.key === 'concentration') ||
              (calc.id === 'poh-calculator' && field.key === 'concentration');
            const unitKey =
              calc.id === 'ph-calculator' && field.key === 'concentration'
                ? 'acidType'
                : calc.id === 'poh-calculator' && field.key === 'concentration'
                ? 'baseType'
                : field.key;

            return (
              <View key={field.key}>
                <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 6 }]}>
                  {field.label}
                </Text>
                <TextInput
                  value={inputs[field.key] ?? ''}
                  onChangeText={(txt) => setInputs((prev) => ({ ...prev, [field.key]: txt }))}
                  placeholder={field.placeholder}
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType={field.keyboardType ?? 'default'}
                  autoCapitalize={field.keyboardType ? 'none' : 'sentences'}
                  autoCorrect={false}
                  style={[
                    styles.textInput,
                    theme.typography.body,
                    {
                      color: theme.colors.text,
                      backgroundColor: theme.colors.backgroundSecondary,
                      borderColor: theme.colors.border,
                    },
                  ]}
                />
                {field.units && field.units.length > 0 ? (
                  <View style={styles.unitsRow}>
                    {field.units.map((u) => {
                      const active = (units[unitKey] ?? field.defaultUnit) === u;
                      return (
                        <Pressable
                          key={u}
                          onPress={() => setUnits((prev) => ({ ...prev, [unitKey]: u }))}
                          style={[
                            styles.unitChip,
                            {
                              backgroundColor: active
                                ? `${accent}24`
                                : theme.colors.surfaceElevated,
                              borderColor: active ? accent : theme.colors.border,
                            },
                          ]}>
                          <Text
                            style={[
                              theme.typography.label,
                              { color: active ? accent : theme.colors.textSecondary },
                            ]}>
                            {isModeField ? u.replace('-', ' ') : u}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleCalculate}
            accessibilityRole="button"
            style={[styles.calcBtn, { backgroundColor: accent }]}>
            <Ionicons name="calculator-outline" size={18} color="#04111E" />
            <Text style={[theme.typography.bodyMedium, { color: '#04111E', fontWeight: '700' }]}>
              Calculate
            </Text>
          </Pressable>
          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            style={[
              styles.resetBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}>
            <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>Reset</Text>
          </Pressable>
        </View>
      </GlassCard>

      {/* Output / Error */}
      {outcome && !outcome.ok ? (
        <GlassCard accentColor={theme.colors.error} style={styles.cardGap}>
          <View style={styles.errRow}>
            <Ionicons name="alert-circle-outline" size={20} color={theme.colors.error} />
            <Text style={[theme.typography.body, { color: theme.colors.error, flex: 1 }]}>
              {outcome.error}
            </Text>
          </View>
        </GlassCard>
      ) : null}

      {outcome && outcome.ok ? (
        <GlassCard accentColor={theme.colors.success} style={styles.cardGap}>
          <View style={styles.resultHeader}>
            <Badge label="RESULT" color={theme.colors.success} />
            <View style={styles.resultMeta}>
              {outcome.significantFigures > 0 ? (
                <Badge label={`${outcome.significantFigures} sig figs`} color={theme.colors.primary} />
              ) : null}
              <Pressable
                onPress={handleCopyResult}
                style={[styles.copyBtn, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Ionicons
                  name={copied ? 'checkmark' : 'copy-outline'}
                  size={15}
                  color={theme.colors.primary}
                />
                <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                  {copied ? 'Copied' : 'Copy'}
                </Text>
              </Pressable>
            </View>
          </View>

          <Text
            style={{
              color: theme.colors.text,
              fontFamily: 'SpaceMono',
              fontSize: 17,
              fontWeight: '700',
              marginTop: 10,
            }}>
            {outcome.finalAnswer}
          </Text>

          <View style={styles.stepSection}>
            <Text style={[theme.typography.label, { color: accent }]}>1. GIVEN VALUES</Text>
            {outcome.given.map((g) => (
              <Text key={g} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                • {g}
              </Text>
            ))}

            <Text style={[theme.typography.label, { color: accent, marginTop: 8 }]}>
              2. REQUIRED QUANTITY
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.text }]}>
              {outcome.required}
            </Text>

            <Text style={[theme.typography.label, { color: accent, marginTop: 8 }]}>
              3. FORMULA & VARIABLES
            </Text>
            <Text style={{ color: theme.colors.text, fontFamily: 'SpaceMono', fontSize: 12.5 }}>
              {outcome.formula}
            </Text>
            {outcome.variableMeanings.map((vm) => (
              <Text key={vm} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                • {vm}
              </Text>
            ))}

            <Text style={[theme.typography.label, { color: accent, marginTop: 8 }]}>
              4. UNIT CONVERSIONS
            </Text>
            {outcome.unitConversions.map((uc) => (
              <Text key={uc} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                • {uc}
              </Text>
            ))}

            <Text style={[theme.typography.label, { color: accent, marginTop: 8 }]}>
              5. SUBSTITUTION & STEPS
            </Text>
            <Text style={{ color: theme.colors.secondary, fontFamily: 'SpaceMono', fontSize: 12.5 }}>
              {outcome.substitution}
            </Text>
            {outcome.steps.map((st, idx) => (
              <Text key={st} style={[theme.typography.caption, { color: theme.colors.text }]}>
                {idx + 1}. {st}
              </Text>
            ))}

            <Text style={[theme.typography.label, { color: theme.colors.warning, marginTop: 8 }]}>
              6. ASSUMPTIONS
            </Text>
            {outcome.assumptions.map((as) => (
              <Text key={as} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                • {as}
              </Text>
            ))}
          </View>
        </GlassCard>
      ) : null}

      {/* Common Mistakes & Limitations */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 6 }]}>
          Common Mistakes
        </Text>
        {calc.commonMistakes.map((m) => (
          <Text key={m} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
            • {m}
          </Text>
        ))}

        <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12, marginBottom: 6 }]}>
          Applicable Conditions & Limitations
        </Text>
        {calc.limitations.map((l) => (
          <Text key={l} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
            • {l}
          </Text>
        ))}
      </GlassCard>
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
  cardGap: {
    marginBottom: 14,
  },
  formulaBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  inputHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exampleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  unitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  unitChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  calcBtn: {
    flex: 2,
    minHeight: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resetBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stepSection: {
    marginTop: 14,
    gap: 4,
  },
});
