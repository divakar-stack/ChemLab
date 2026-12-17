import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { TitrationGraph } from '@/components/virtualLab/TitrationGraph';
import { useChemLabTheme } from '@/context/ThemeContext';
import {
  calculateTitrationPoint,
  generateTitrationCurve,
  TITRATION_PRESETS,
} from '@/services/virtualLab/simulationEngine';
import { LabTitrationVisualPayload } from '@/components/virtualLab/Lab3DCanvas';

interface TitrationPanelProps {
  onSync3D: (payload: LabTitrationVisualPayload) => void;
}

export const TitrationPanel: React.FC<TitrationPanelProps> = ({ onSync3D }) => {
  const { theme } = useChemLabTheme();
  const [presetId, setPresetId] = useState(TITRATION_PRESETS[0].id);
  const [addedVolumeMl, setAddedVolumeMl] = useState(0);
  const [stopcockOpen, setStopcockOpen] = useState(false);
  const [readings, setReadings] = useState<{ volumeMl: number; ph: number }[]>(() => {
    const initial = calculateTitrationPoint(TITRATION_PRESETS[0], 0);
    return [{ volumeMl: initial.volumeMl, ph: initial.ph }];
  });

  const preset = useMemo(
    () => TITRATION_PRESETS.find((p) => p.id === presetId) ?? TITRATION_PRESETS[0],
    [presetId]
  );

  const curvePoints = useMemo(() => generateTitrationCurve(preset), [preset]);
  const currentPoint = useMemo(
    () => calculateTitrationPoint(preset, addedVolumeMl),
    [preset, addedVolumeMl]
  );

  const syncScene = (
    vol: number,
    cockOpen: boolean,
    animateDrop: boolean,
    flaskColor: string
  ) => {
    onSync3D({
      active: true,
      buretteLevel: Math.max(0.02, 1 - vol / preset.maxBuretteMl),
      flaskLevel: Math.min(0.95, 0.35 + (vol / preset.maxBuretteMl) * 0.55),
      flaskColor,
      stopcockOpen: cockOpen,
      animateDrop,
    });
  };

  useEffect(() => {
    syncScene(addedVolumeMl, stopcockOpen, false, currentPoint.indicatorColorHex);
  }, [presetId]);

  const handleSelectPreset = (newId: string) => {
    const nextPreset = TITRATION_PRESETS.find((p) => p.id === newId) ?? TITRATION_PRESETS[0];
    const initPt = calculateTitrationPoint(nextPreset, 0);
    setPresetId(newId);
    setAddedVolumeMl(0);
    setStopcockOpen(false);
    setReadings([{ volumeMl: initPt.volumeMl, ph: initPt.ph }]);
    onSync3D({
      active: true,
      buretteLevel: 1,
      flaskLevel: 0.35,
      flaskColor: initPt.indicatorColorHex,
      stopcockOpen: false,
      animateDrop: false,
    });
  };

  const handleDispense = (deltaMl: number) => {
    const nextVol = Math.min(
      preset.maxBuretteMl,
      Number((addedVolumeMl + deltaMl).toFixed(2))
    );
    const pt = calculateTitrationPoint(preset, nextVol);
    setAddedVolumeMl(nextVol);
    setStopcockOpen(true);
    setReadings((prev) => {
      if (prev.some((r) => Math.abs(r.volumeMl - pt.volumeMl) < 0.01)) return prev;
      return [...prev, { volumeMl: pt.volumeMl, ph: pt.ph }];
    });
    syncScene(nextVol, true, true, pt.indicatorColorHex);
  };

  const handleToggleStopcock = () => {
    const next = !stopcockOpen;
    setStopcockOpen(next);
    syncScene(addedVolumeMl, next, false, currentPoint.indicatorColorHex);
  };

  const handleReset = () => {
    const initPt = calculateTitrationPoint(preset, 0);
    setAddedVolumeMl(0);
    setStopcockOpen(false);
    setReadings([{ volumeMl: initPt.volumeMl, ph: initPt.ph }]);
    syncScene(0, false, false, initPt.indicatorColorHex);
  };

  const remainingBurette = Math.max(0, preset.maxBuretteMl - addedVolumeMl);
  const progressPct = Math.min(100, (addedVolumeMl / preset.maxBuretteMl) * 100);

  return (
    <View style={styles.container}>
      {/* Preset Switcher */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Titration System
          </Text>
          <Badge label="Simulated Stoichiometry" color={theme.colors.secondary} />
        </View>
        <View style={styles.presetRow}>
          {TITRATION_PRESETS.map((p) => {
            const active = p.id === preset.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => handleSelectPreset(p.id)}
                style={[
                  styles.presetBtn,
                  {
                    backgroundColor: active
                      ? `${theme.colors.primary}22`
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? theme.colors.primary : theme.colors.text },
                  ]}
                >
                  {p.analyteFormula} + {p.titrantFormula}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.descText, { color: theme.colors.textSecondary }]}>
          {preset.description}
        </Text>
      </GlassCard>

      {/* Controls & Stopcock */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Burette Controls
          </Text>
          <Pressable
            onPress={handleToggleStopcock}
            style={[
              styles.stopcockPill,
              {
                backgroundColor: stopcockOpen
                  ? `${theme.colors.success}22`
                  : `${theme.colors.error}22`,
                borderColor: stopcockOpen ? theme.colors.success : theme.colors.error,
              },
            ]}
          >
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: stopcockOpen
                    ? theme.colors.success
                    : theme.colors.error,
                },
              ]}
            />
            <Text
              style={[
                styles.stopcockText,
                {
                  color: stopcockOpen ? theme.colors.success : theme.colors.error,
                },
              ]}
            >
              Stopcock: {stopcockOpen ? 'OPEN' : 'CLOSED'}
            </Text>
          </Pressable>
        </View>

        {/* Progress Bar */}
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceElevated }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${progressPct}%`, backgroundColor: theme.colors.primary },
            ]}
          />
        </View>

        <View style={styles.dispenseRow}>
          {[
            { label: '+0.1 mL Drop', val: 0.1 },
            { label: '+1.0 mL', val: 1.0 },
            { label: '+5.0 mL', val: 5.0 },
          ].map((btn) => (
            <Pressable
              key={btn.label}
              disabled={addedVolumeMl >= preset.maxBuretteMl}
              onPress={() => handleDispense(btn.val)}
              style={[
                styles.dispenseBtn,
                {
                  backgroundColor: theme.colors.primary,
                  opacity: addedVolumeMl >= preset.maxBuretteMl ? 0.45 : 1,
                },
              ]}
            >
              <Text style={styles.dispenseBtnText}>{btn.label}</Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityLabel="Reset and replay titration"
            onPress={handleReset}
            style={[
              styles.resetBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="refresh" size={17} color={theme.colors.text} />
          </Pressable>
        </View>

        {/* Live Metrics */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              Added Volume
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.text }]}>
              {currentPoint.volumeMl.toFixed(1)} mL
            </Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              Simulated pH
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.primary }]}>
              {currentPoint.ph.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              Burette Left
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.text }]}>
              {remainingBurette.toFixed(1)} mL
            </Text>
          </View>
        </View>

        {/* Indicator & Stage Observation */}
        <View
          style={[
            styles.indicatorRow,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.swatch,
              {
                backgroundColor: currentPoint.indicatorColorHex,
                borderColor: theme.colors.border,
              },
            ]}
          />
          <View style={styles.indicatorTextCol}>
            <Text style={[styles.indicatorTitle, { color: theme.colors.text }]}>
              {currentPoint.indicatorLabel}
            </Text>
            <Text style={[styles.indicatorDesc, { color: theme.colors.textSecondary }]}>
              {currentPoint.explanation}
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Graph Card */}
      <GlassCard style={styles.card}>
        <TitrationGraph
          curvePoints={curvePoints}
          recordedPoints={readings}
          currentPoint={{ volumeMl: currentPoint.volumeMl, ph: currentPoint.ph }}
          maxVolumeMl={preset.maxBuretteMl}
          equivalenceVolumeMl={preset.equivalenceVolumeMl}
        />
      </GlassCard>

      {/* Assumptions & Limitations */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionLabel, { color: theme.colors.warning }]}>
          Equivalence & Simulation Assumptions
        </Text>
        {preset.assumptions.map((a) => (
          <Text key={a} style={[styles.assumptionText, { color: theme.colors.textSecondary }]}>
            • {a}
          </Text>
        ))}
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
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  presetText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  descText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  stopcockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stopcockText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  dispenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dispenseBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dispenseBtnText: {
    color: '#04121f',
    fontSize: 12,
    fontWeight: '700',
  },
  resetBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  metricBox: {
    flex: 1,
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  metricVal: {
    fontSize: 15,
    fontWeight: '700',
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  swatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 2,
  },
  indicatorTextCol: {
    flex: 1,
    gap: 3,
  },
  indicatorTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  indicatorDesc: {
    fontSize: 12,
    lineHeight: 17.5,
  },
  assumptionText: {
    fontSize: 12,
    lineHeight: 17.5,
  },
});
