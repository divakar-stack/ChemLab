import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ScientificGraph } from '@/components/virtualLab/ScientificGraph';
import { useChemLabTheme } from '@/context/ThemeContext';
import {
  calculateSolubilityAtTemp,
  SOLUBILITY_SOLUTES,
} from '@/services/virtualLab/simulationEngine';
import { LabSolubilityVisualPayload } from '@/components/virtualLab/Lab3DCanvas';

interface SolubilityPanelProps {
  onSync3D: (payload: LabSolubilityVisualPayload) => void;
}

const TEMP_PRESETS = [0, 20, 40, 60, 80];
const MASS_PRESETS = [20, 40, 70, 100];

export const SolubilityPanel: React.FC<SolubilityPanelProps> = ({ onSync3D }) => {
  const { theme } = useChemLabTheme();
  const [soluteId, setSoluteId] = useState(SOLUBILITY_SOLUTES[0].id);
  const [tempC, setTempC] = useState(20);
  const [addedMassG, setAddedMassG] = useState(40);

  const solute = useMemo(
    () => SOLUBILITY_SOLUTES.find((s) => s.id === soluteId) ?? SOLUBILITY_SOLUTES[0],
    [soluteId]
  );

  const result = useMemo(
    () => calculateSolubilityAtTemp(solute, tempC, addedMassG),
    [solute, tempC, addedMassG]
  );

  useEffect(() => {
    onSync3D({
      active: true,
      solutionColor: solute.solutionColorHex,
      precipitateFraction: result.precipitateG > 0 ? Math.min(1, result.precipitateG / 60) : 0,
      tempNorm: tempC / 80,
    });
  }, [solute.solutionColorHex, result.precipitateG, tempC]);

  const handleReset = () => {
    setSoluteId(SOLUBILITY_SOLUTES[0].id);
    setTempC(20);
    setAddedMassG(40);
  };

  const stateColor =
    result.saturationState === 'Precipitate Present'
      ? theme.colors.accentAmber
      : result.saturationState === 'Saturated'
        ? theme.colors.primary
        : theme.colors.success;

  return (
    <View style={styles.container}>
      {/* Solute Selector */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Solute (in 100.0 g H₂O)
          </Text>
          <Badge label="Simulated Equilibrium" color={theme.colors.secondary} />
        </View>
        <View style={styles.rowWrap}>
          {SOLUBILITY_SOLUTES.map((s) => {
            const active = s.id === solute.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSoluteId(s.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? `${theme.colors.primary}24`
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? theme.colors.primary : theme.colors.text },
                  ]}
                >
                  {s.formula}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.descText, { color: theme.colors.textSecondary }]}>
          {solute.name}: {solute.enthalpyNote}
        </Text>
      </GlassCard>

      {/* Temperature & Solute Mass Controls */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Temperature & Solute Controls
          </Text>
          <Pressable
            accessibilityLabel="Reset solubility simulation"
            onPress={handleReset}
            style={[
              styles.resetBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="refresh" size={16} color={theme.colors.text} />
          </Pressable>
        </View>

        <Text style={[styles.controlTitle, { color: theme.colors.text }]}>
          Water Temperature: {tempC} °C
        </Text>
        <View style={styles.rowWrap}>
          {TEMP_PRESETS.map((t) => {
            const active = tempC === t;
            return (
              <Pressable
                key={t}
                onPress={() => setTempC(t)}
                style={[
                  styles.smallBtn,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.smallBtnText,
                    { color: active ? '#04121f' : theme.colors.text },
                  ]}
                >
                  {t} °C
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.controlTitle, { color: theme.colors.text }]}>
          Added Solute Mass: {addedMassG} g / 100 g H₂O
        </Text>
        <View style={styles.rowWrap}>
          {MASS_PRESETS.map((m) => {
            const active = addedMassG === m;
            return (
              <Pressable
                key={m}
                onPress={() => setAddedMassG(m)}
                style={[
                  styles.smallBtn,
                  {
                    backgroundColor: active
                      ? theme.colors.secondary
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.secondary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.smallBtnText,
                    { color: active ? '#04121f' : theme.colors.text },
                  ]}
                >
                  {m} g
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Readings */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              Solubility Limit
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.primary }]}>
              {result.maxSolubilityG.toFixed(1)} g
            </Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              Dissolved
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.text }]}>
              {result.dissolvedG.toFixed(1)} g
            </Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              Precipitate
            </Text>
            <Text style={[styles.metricVal, { color: stateColor }]}>
              {result.precipitateG.toFixed(1)} g
            </Text>
          </View>
        </View>

        <View style={styles.rowBetween}>
          <Badge label={result.saturationState} color={stateColor} />
          <Text style={[styles.massPctText, { color: theme.colors.textMuted }]}>
            Solution: {result.massPercent.toFixed(1)} wt%
          </Text>
        </View>
        <Text style={[styles.descText, { color: theme.colors.textSecondary }]}>
          {result.explanation}
        </Text>
      </GlassCard>

      {/* Graph */}
      <GlassCard style={styles.card}>
        <ScientificGraph
          graph={{
            kind: 'temperature',
            title: `${solute.formula} Solubility Curve (g / 100 g H₂O)`,
            xLabel: 'Temperature',
            xUnit: '°C',
            yLabel: 'Solubility',
            yUnit: 'g/100g',
            series: solute.points.map((p) => ({
              x: p.tempC,
              y: p.solubilityGPer100g,
            })),
            highlightX: tempC,
            highlightLabel: `${tempC} °C → ${result.maxSolubilityG} g`,
          }}
        />
      </GlassCard>

      {/* Assumptions & Reference */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionLabel, { color: theme.colors.warning }]}>
          Assumptions & Data Source
        </Text>
        {result.assumptions.map((a) => (
          <Text key={a} style={[styles.assumptionText, { color: theme.colors.textSecondary }]}>
            • {a}
          </Text>
        ))}
        <Text style={[styles.assumptionText, { color: theme.colors.textMuted }]}>
          Source: {solute.reference}
        </Text>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12, marginBottom: 20 },
  card: { padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  chip: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  chipText: { fontSize: 13, fontWeight: '700' },
  descText: { fontSize: 12.5, lineHeight: 18 },
  controlTitle: { fontSize: 12.5, fontWeight: '700' },
  smallBtn: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 9, borderWidth: 1 },
  smallBtnText: { fontSize: 12, fontWeight: '700' },
  resetBtn: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  metricsGrid: { flexDirection: 'row', gap: 8 },
  metricBox: { flex: 1, borderRadius: 10, padding: 10, gap: 2 },
  metricLabel: { fontSize: 11, fontWeight: '600' },
  metricVal: { fontSize: 15, fontWeight: '700' },
  massPctText: { fontSize: 12, fontWeight: '600' },
  assumptionText: { fontSize: 12, lineHeight: 17.5 },
});
