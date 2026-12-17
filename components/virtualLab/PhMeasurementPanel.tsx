import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { useChemLabTheme } from '@/context/ThemeContext';
import {
  measurePhSample,
  PH_SAMPLE_PROFILES,
} from '@/services/virtualLab/simulationEngine';
import { PhMeasurementResult } from '@/types/virtualLab';
import { LabPhVisualPayload } from '@/components/virtualLab/Lab3DCanvas';

interface PhMeasurementPanelProps {
  onSync3D: (payload: LabPhVisualPayload) => void;
}

export const PhMeasurementPanel: React.FC<PhMeasurementPanelProps> = ({
  onSync3D,
}) => {
  const { theme } = useChemLabTheme();
  const [selectedSampleId, setSelectedSampleId] = useState(PH_SAMPLE_PROFILES[0].id);
  const [probeImmersed, setProbeImmersed] = useState(false);
  const [measuring, setMeasuring] = useState(false);
  const [result, setResult] = useState<PhMeasurementResult | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sample = useMemo(
    () =>
      PH_SAMPLE_PROFILES.find((s) => s.id === selectedSampleId) ??
      PH_SAMPLE_PROFILES[0],
    [selectedSampleId]
  );

  useEffect(() => {
    onSync3D({
      active: true,
      probeImmersed,
      sampleColor: sample.sampleColorHex,
    });
  }, [probeImmersed, sample.sampleColorHex]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectSample = (id: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const next = PH_SAMPLE_PROFILES.find((s) => s.id === id) ?? PH_SAMPLE_PROFILES[0];
    setSelectedSampleId(id);
    setProbeImmersed(false);
    setMeasuring(false);
    setResult(null);
    onSync3D({
      active: true,
      probeImmersed: false,
      sampleColor: next.sampleColorHex,
    });
  };

  const handleMeasure = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setProbeImmersed(true);
    setMeasuring(true);
    onSync3D({
      active: true,
      probeImmersed: true,
      sampleColor: sample.sampleColorHex,
    });

    timerRef.current = setTimeout(() => {
      const computed = measurePhSample(sample);
      setResult(computed);
      setMeasuring(false);
    }, 450);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setProbeImmersed(false);
    setMeasuring(false);
    setResult(null);
    onSync3D({
      active: true,
      probeImmersed: false,
      sampleColor: sample.sampleColorHex,
    });
  };

  const classificationColor =
    result?.classification === 'Acidic'
      ? '#f59e0b'
      : result?.classification === 'Alkaline'
        ? '#14b8a6'
        : '#38bdf8';

  return (
    <View style={styles.container}>
      {/* Sample Selector */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Select Educational Sample
          </Text>
          <Badge label="25 °C Simulated" color={theme.colors.secondary} />
        </View>

        <View style={styles.sampleGrid}>
          {PH_SAMPLE_PROFILES.map((s) => {
            const active = s.id === sample.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => handleSelectSample(s.id)}
                style={[
                  styles.sampleChip,
                  {
                    backgroundColor: active
                      ? `${theme.colors.primary}22`
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: s.sampleColorHex }]} />
                <Text
                  style={[
                    styles.sampleChipText,
                    { color: active ? theme.colors.primary : theme.colors.text },
                  ]}
                  numberOfLines={1}
                >
                  {s.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sampleDesc, { color: theme.colors.textSecondary }]}>
          {sample.formulaOrSource} — {sample.description}
        </Text>
      </GlassCard>

      {/* Probe & Measurement Controls */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Digital pH Meter & Electrode
          </Text>
          <Text style={[styles.probeStatus, { color: theme.colors.textMuted }]}>
            Probe: {probeImmersed ? 'Immersed' : 'Standby'}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleMeasure}
            style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}
          >
            <Ionicons name="analytics-outline" size={18} color="#04121f" />
            <Text style={styles.primaryBtnText}>
              {probeImmersed ? 'Re-measure pH' : 'Immerse Probe & Measure'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel="Reset pH meter"
            onPress={handleReset}
            style={[
              styles.resetBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="refresh" size={18} color={theme.colors.text} />
          </Pressable>
        </View>

        {measuring && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
              Stabilizing glass electrode reading...
            </Text>
          </View>
        )}

        {result && !measuring && (
          <View style={styles.resultBlock}>
            <View style={styles.readoutRow}>
              <View>
                <Text style={[styles.readoutLabel, { color: theme.colors.textMuted }]}>
                  Simulated pH Reading
                </Text>
                <Text style={[styles.phValue, { color: classificationColor }]}>
                  {result.ph.toFixed(2)}
                </Text>
              </View>
              <Badge label={result.classification} color={classificationColor} />
            </View>

            {/* 0-14 pH Scale Bar */}
            <View style={styles.scaleWrap}>
              <View style={styles.scaleBar}>
                <View style={[styles.scaleSeg, { backgroundColor: '#ef4444' }]} />
                <View style={[styles.scaleSeg, { backgroundColor: '#f59e0b' }]} />
                <View style={[styles.scaleSeg, { backgroundColor: '#22c55e' }]} />
                <View style={[styles.scaleSeg, { backgroundColor: '#06b6d4' }]} />
                <View style={[styles.scaleSeg, { backgroundColor: '#3b82f6' }]} />
              </View>
              <View
                style={[
                  styles.scaleMarker,
                  {
                    left: `${Math.max(2, Math.min(98, (result.ph / 14) * 100))}%`,
                    borderColor: theme.colors.text,
                  },
                ]}
              />
              <View style={styles.scaleLabels}>
                <Text style={[styles.scaleNum, { color: theme.colors.textMuted }]}>0 (Acidic)</Text>
                <Text style={[styles.scaleNum, { color: theme.colors.textMuted }]}>7 (Neutral)</Text>
                <Text style={[styles.scaleNum, { color: theme.colors.textMuted }]}>14 (Alkaline)</Text>
              </View>
            </View>

            {/* Ion Concentrations */}
            <View style={styles.ionGrid}>
              <View style={[styles.ionBox, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Text style={[styles.ionLabel, { color: theme.colors.textMuted }]}>[H⁺] Conc.</Text>
                <Text style={[styles.ionVal, { color: theme.colors.text }]}>
                  {result.hydrogenIonM.toExponential(2)} M
                </Text>
              </View>
              <View style={[styles.ionBox, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Text style={[styles.ionLabel, { color: theme.colors.textMuted }]}>[OH⁻] Conc.</Text>
                <Text style={[styles.ionVal, { color: theme.colors.text }]}>
                  {result.hydroxideIonM.toExponential(2)} M
                </Text>
              </View>
            </View>

            <Text style={[styles.formulaText, { color: theme.colors.primary }]}>
              {result.formula}
            </Text>
            <Text style={[styles.explainText, { color: theme.colors.textSecondary }]}>
              {result.explanation}
            </Text>
          </View>
        )}
      </GlassCard>

      {/* Safety & Assumptions */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionLabel, { color: theme.colors.warning }]}>
          Safety & Scientific Notes
        </Text>
        <Text style={[styles.explainText, { color: theme.colors.textSecondary }]}>
          • {sample.safetyNote}
        </Text>
        <Text style={[styles.explainText, { color: theme.colors.textSecondary }]}>
          • pH = −log₁₀([H⁺]) is a logarithmic scale: each 1-unit drop in pH represents a
          10× increase in hydrogen ion concentration.
        </Text>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginBottom: 20,
  },
  card: {
    padding: 14,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sampleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sampleChip: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  sampleChipText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  sampleDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  probeStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#04121f',
    fontSize: 13.5,
    fontWeight: '700',
  },
  resetBtn: {
    width: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  loadingText: {
    fontSize: 12.5,
  },
  resultBlock: {
    gap: 10,
    marginTop: 4,
  },
  readoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readoutLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  phValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  scaleWrap: {
    gap: 4,
    position: 'relative',
  },
  scaleBar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  scaleSeg: {
    flex: 1,
  },
  scaleMarker: {
    position: 'absolute',
    top: -3,
    marginLeft: -4,
    width: 8,
    height: 16,
    borderRadius: 3,
    borderWidth: 2,
    backgroundColor: '#ffffff',
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scaleNum: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  ionGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  ionBox: {
    flex: 1,
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  ionLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  ionVal: {
    fontSize: 14,
    fontWeight: '700',
  },
  formulaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  explainText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
});
