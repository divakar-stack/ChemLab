import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';
import { Lab2DVisualizer } from '@/components/virtualLab/Lab2DVisualizer';
import { Lab3DVisualizer } from '@/components/virtualLab/Lab3DVisualizer';
import { useChemLabTheme } from '@/context/ThemeContext';
import { getApparatusById } from '@/data/virtualLab/apparatusData';
import { getRichExperimentById } from '@/data/virtualLab/richExperimentsData';

const RECENT_KEY = '@chemlab/virtual_lab_recent';

export default function VirtualLabExperimentDetailScreen() {
  const { theme } = useChemLabTheme();
  const params = useLocalSearchParams<{ experimentId: string; view?: '2D' | '3D' }>();
  const experimentId = params.experimentId;

  const experiment =
    typeof experimentId === 'string' ? getRichExperimentById(experimentId) : undefined;

  const [viewMode, setViewMode] = useState<'2D' | '3D'>(
    params.view === '3D' ? '3D' : '2D'
  );
  const [selectedMoleculeId, setSelectedMoleculeId] = useState<string | null>(
    experiment?.moleculeIds[0] ?? null
  );
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (!experiment) return;
    setSelectedMoleculeId(experiment.moleculeIds[0] ?? null);
    setActiveStepIndex(0);

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(RECENT_KEY);
        const list: string[] = raw ? JSON.parse(raw) : [];
        const updated = [experiment.id, ...list.filter((id) => id !== experiment.id)].slice(
          0,
          10
        );
        await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
    })();
  }, [experiment?.id]);

  useEffect(() => {
    if (params.view === '3D' || params.view === '2D') {
      setViewMode(params.view);
    }
  }, [params.view]);

  if (!experiment) {
    return (
      <ScreenContainer>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
          </Pressable>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
            Experiment Not Found
          </Text>
        </View>
        <ErrorState
          title="Experiment Not Found"
          message="This Virtual Lab experiment entry could not be located."
          actionLabel="Back to Virtual Lab"
          onAction={() => router.replace('/virtual-lab' as never)}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={styles.headerCol}>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={2}>
            {experiment.title}
          </Text>
        </View>
      </View>

      {/* Metadata Badges & Overview */}
      <GlassCard style={styles.card}>
        <View style={styles.badgeRow}>
          <Badge label={experiment.domain} color={theme.colors.secondary} />
          <Badge label={experiment.difficulty} color={theme.colors.primary} />
          {experiment.interactiveSimulationId && (
            <Badge label="Interactive 3D Sim" color={theme.colors.accentAmber} />
          )}
        </View>
        <Text style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
          {experiment.overview}
        </Text>
      </GlassCard>

      {/* 2D / 3D View Switcher (Preserves selectedMoleculeId & activeStepIndex) */}
      <View style={styles.toggleRow}>
        {Platform.OS === 'web' ? (
          <a
            href="?view=2D"
            style={{
              flex: 1,
              minHeight: 40,
              borderRadius: 11,
              border: `1px solid ${viewMode === '2D' ? theme.colors.primary : theme.colors.border}`,
              background: viewMode === '2D' ? theme.colors.primary : theme.colors.surfaceElevated,
              color: viewMode === '2D' ? '#04121f' : theme.colors.text,
              fontWeight: 700,
              cursor: 'pointer',
              textAlign: 'center',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            2D View
          </a>
        ) : (
          <Pressable
            onPress={() => setViewMode('2D')}
            style={[
              styles.toggleBtn,
              {
                backgroundColor:
                  viewMode === '2D'
                    ? theme.colors.primary
                    : theme.colors.surfaceElevated,
                borderColor:
                  viewMode === '2D' ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
          <Ionicons
            name="shapes-outline"
            size={16}
            color={viewMode === '2D' ? '#04121f' : theme.colors.text}
          />
          <Text
            style={[
              styles.toggleText,
              { color: viewMode === '2D' ? '#04121f' : theme.colors.text },
            ]}
          >
            2D View
          </Text>
          </Pressable>
        )}

        {Platform.OS === 'web' ? (
          <a
            href="?view=3D"
            style={{
              flex: 1,
              minHeight: 40,
              borderRadius: 11,
              border: `1px solid ${viewMode === '3D' ? theme.colors.primary : theme.colors.border}`,
              background: viewMode === '3D' ? theme.colors.primary : theme.colors.surfaceElevated,
              color: viewMode === '3D' ? '#04121f' : theme.colors.text,
              fontWeight: 700,
              cursor: 'pointer',
              textAlign: 'center',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            3D View
          </a>
        ) : (
          <Pressable
            onPress={() => setViewMode('3D')}
            style={[
              styles.toggleBtn,
              {
                backgroundColor:
                  viewMode === '3D'
                    ? theme.colors.primary
                    : theme.colors.surfaceElevated,
                borderColor:
                  viewMode === '3D' ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
          <Ionicons
            name="cube-outline"
            size={16}
            color={viewMode === '3D' ? '#04121f' : theme.colors.text}
          />
          <Text
            style={[
              styles.toggleText,
              { color: viewMode === '3D' ? '#04121f' : theme.colors.text },
            ]}
          >
            3D View
          </Text>
          </Pressable>
        )}
      </View>

      {/* Active Visualizer */}
      <View style={styles.visContainer}>
        {viewMode === '2D' ? (
          <Lab2DVisualizer
            experiment={experiment}
            selectedMoleculeId={selectedMoleculeId}
            onSelectMoleculeId={setSelectedMoleculeId}
            activeStepIndex={activeStepIndex}
            onChangeStepIndex={setActiveStepIndex}
          />
        ) : (
          <Lab3DVisualizer
            experiment={experiment}
            selectedMoleculeId={selectedMoleculeId}
            onSelectMoleculeId={setSelectedMoleculeId}
          />
        )}
      </View>

      {/* Theory & Equations */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
          Scientific Background & Theory
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
          {experiment.scientificBackground} {experiment.theoreticalExplanation}
        </Text>
        {experiment.chemicalEquations.map((eq) => (
          <View
            key={eq}
            style={[
              styles.eqPill,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.eqText, { color: theme.colors.primary }]}>{eq}</Text>
          </View>
        ))}
      </GlassCard>

      {/* Learning Objectives */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
          Learning Objectives
        </Text>
        {experiment.learningObjectives.map((obj) => (
          <View key={obj} style={styles.bulletRow}>
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color={theme.colors.secondary}
            />
            <Text style={[styles.bodyText, { color: theme.colors.textSecondary, flex: 1 }]}>
              {obj}
            </Text>
          </View>
        ))}
      </GlassCard>

      {/* Chemical Properties & Numerical Readings */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
          Properties, Readings & Calculation Method
        </Text>
        {experiment.chemicalProperties.map((prop) => (
          <View key={prop.label} style={styles.propRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.propLabel, { color: theme.colors.text }]}>
                {prop.label}
              </Text>
              <Text style={[styles.propValue, { color: theme.colors.textSecondary }]}>
                {prop.value}
              </Text>
            </View>
            <Badge
              label={prop.status}
              color={
                prop.status === 'verified'
                  ? theme.colors.success
                  : prop.status === 'simulated'
                    ? theme.colors.primary
                    : theme.colors.accentAmber
              }
            />
          </View>
        ))}
        {experiment.numericalReadings.map((r) => (
          <Text key={r.label} style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
            • {r.label}: <Text style={{ fontWeight: '700', color: theme.colors.text }}>{r.value} {r.unit}</Text> ({r.note})
          </Text>
        ))}
        <Text style={[styles.methodText, { color: theme.colors.textMuted }]}>
          Method: {experiment.calculationMethod}
        </Text>
      </GlassCard>

      {/* Required Apparatus */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.primary }]}>
          Required Apparatus (Tap to Inspect in 3D)
        </Text>
        <View style={styles.apparatusGrid}>
          {experiment.requiredApparatusIds.map((id) => {
            const app = getApparatusById(id);
            if (!app) return null;
            return (
              <Pressable
                key={id}
                onPress={() =>
                  router.push(
                    `/virtual-lab/room?apparatusId=${id}&experimentId=${experiment.id}` as never
                  )
                }
                style={[
                  styles.apparatusChip,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: app.accentColor }]} />
                <Text style={[styles.chipText, { color: theme.colors.text }]}>
                  {app.name}
                </Text>
                <Ionicons name="open-outline" size={14} color={theme.colors.primary} />
              </Pressable>
            );
          })}
        </View>
      </GlassCard>

      {/* Interpretation, Conclusion & Common Mistakes */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.secondary }]}>
          Results, Conclusion & Common Mistakes
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
          {experiment.resultsAndInterpretation}
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.text }]}>
          Conclusion: {experiment.scientificConclusion}
        </Text>
        {experiment.commonMistakes.map((m) => (
          <Text key={m} style={[styles.bodyText, { color: theme.colors.accentAmber }]}>
            ⚠ Avoid: {m}
          </Text>
        ))}
      </GlassCard>

      {/* Safety & References */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.warning }]}>
          Safety & Scientific References
        </Text>
        {experiment.safetyInfo.map((s) => (
          <Text key={s} style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
            • {s}
          </Text>
        ))}
        {experiment.references.map((ref) => (
          <Text key={ref.title} style={[styles.refText, { color: theme.colors.textMuted }]}>
            Ref: {ref.title} — {ref.source}
          </Text>
        ))}
      </GlassCard>

      {/* Integrated ChemLab Tools */}
      <View style={styles.actionsWrap}>
        {experiment.calculatorId && (
          <Pressable
            onPress={() => router.push(`/toolkit/${experiment.calculatorId}` as never)}
            style={[
              styles.toolBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="calculator-outline" size={17} color={theme.colors.primary} />
            <Text style={[styles.toolBtnText, { color: theme.colors.primary }]}>
              Open Calculator
            </Text>
          </Pressable>
        )}
        <Pressable
          onPress={() =>
            router.push(
              `/(tabs)/tutor?prompt=${encodeURIComponent(
                `Explain ${experiment.title} (${experiment.domain})`
              )}` as never
            )
          }
          style={[
            styles.toolBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="sparkles-outline" size={17} color={theme.colors.secondary} />
          <Text style={[styles.toolBtnText, { color: theme.colors.secondary }]}>
            Ask AI Tutor
          </Text>
        </Pressable>
      </View>

      {/* Primary 3D Lab Room CTA */}
      <Pressable
        onPress={() =>
          router.push(
            `/virtual-lab/room?experimentId=${experiment.id}&apparatusId=${experiment.requiredApparatusIds[0] ?? ''}` as never
          )
        }
        style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}
      >
        <Ionicons
          name={experiment.interactiveSimulationId ? 'play-circle-outline' : 'cube-outline'}
          size={19}
          color="#04121f"
        />
        <Text style={styles.primaryBtnText}>
          {experiment.interactiveSimulationId
            ? 'Start Interactive Simulation in 3D Lab'
            : 'Open in 3D Laboratory Room'}
        </Text>
      </Pressable>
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
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCol: {
    flex: 1,
  },
  card: {
    padding: 15,
    gap: 9,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  bodyText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  toggleText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  visContainer: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  eqPill: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  eqText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  propLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  propValue: {
    fontSize: 12.5,
  },
  methodText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  apparatusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  apparatusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  refText: {
    fontSize: 12,
  },
  actionsWrap: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  toolBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 24,
  },
  primaryBtnText: {
    color: '#04121f',
    fontSize: 14.5,
    fontWeight: '700',
  },
});
