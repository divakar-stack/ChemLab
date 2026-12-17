import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Molecule2DViewer } from '@/components/explore/Molecule2DViewer';
import { ReactionAnimator } from '@/components/explore/ReactionAnimator';
import { ScientificGraph } from '@/components/virtualLab/ScientificGraph';
import { useChemLabTheme } from '@/context/ThemeContext';
import { getReactionById } from '@/data/reactionsData';
import { getVirtualLabMolecule } from '@/services/virtualLab/molecularDataService';
import { RichVirtualLabExperiment } from '@/types/virtualLab';

interface Lab2DVisualizerProps {
  experiment: RichVirtualLabExperiment;
  selectedMoleculeId: string | null;
  onSelectMoleculeId: (id: string) => void;
  activeStepIndex: number;
  onChangeStepIndex: (idx: number) => void;
}

export const Lab2DVisualizer: React.FC<Lab2DVisualizerProps> = ({
  experiment,
  selectedMoleculeId,
  onSelectMoleculeId,
  activeStepIndex,
  onChangeStepIndex,
}) => {
  const { theme } = useChemLabTheme();
  const availableModes = experiment.supported2D.modes;
  const [subMode, setSubMode] = useState<'molecule' | 'reaction' | 'apparatus' | 'graph'>(
    () => availableModes[0] ?? 'apparatus'
  );

  const moleculeView = useMemo(
    () => (selectedMoleculeId ? getVirtualLabMolecule(selectedMoleculeId) : undefined),
    [selectedMoleculeId]
  );

  const reaction = useMemo(
    () => (experiment.reactionId ? getReactionById(experiment.reactionId) : undefined),
    [experiment.reactionId]
  );

  if (!experiment.supported2D.available || availableModes.length === 0) {
    return (
      <GlassCard style={styles.card}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          2D Visualization Unavailable
        </Text>
        <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
          {experiment.supported2D.reasonIfUnavailable ??
            'No 2D representation is registered for this experiment.'}
        </Text>
      </GlassCard>
    );
  }

  const currentStep =
    experiment.simulationSteps[activeStepIndex] ?? experiment.simulationSteps[0];

  return (
    <View style={styles.wrap}>
      {/* Sub-mode tabs */}
      <View style={styles.subTabRow}>
        {availableModes.map((m) => {
          const active = subMode === m;
          const label =
            m === 'molecule'
              ? '2D Structure'
              : m === 'reaction'
                ? 'Reaction'
                : m === 'apparatus'
                  ? 'Stages'
                  : 'Graph';
          return (
            <Pressable
              key={m}
              onPress={() => setSubMode(m)}
              style={[
                styles.subTab,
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
                  styles.subTabText,
                  { color: active ? theme.colors.primary : theme.colors.text },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* A. 2D Molecular Structure */}
      {subMode === 'molecule' && (
        <GlassCard style={styles.card}>
          {experiment.moleculeIds.length > 1 && (
            <View style={styles.molPicker}>
              {experiment.moleculeIds.map((id) => {
                const mv = getVirtualLabMolecule(id);
                if (!mv) return null;
                const active = id === selectedMoleculeId;
                return (
                  <Pressable
                    key={id}
                    onPress={() => onSelectMoleculeId(id)}
                    style={[
                      styles.molChip,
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
                        styles.molChipText,
                        { color: active ? '#04121f' : theme.colors.text },
                      ]}
                    >
                      {mv.record.commonName} ({mv.record.formula})
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {moleculeView ? (
            <>
              <Molecule2DViewer molecule={moleculeView.record} />
              <View style={styles.molMetaBox}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.molName, { color: theme.colors.text }]}>
                    {moleculeView.record.commonName} — {moleculeView.record.formula}
                  </Text>
                  <Badge label={moleculeView.record.geometry} color={theme.colors.secondary} />
                </View>
                <Text style={[styles.molSub, { color: theme.colors.textSecondary }]}>
                  IUPAC: {moleculeView.record.iupacName} · MW:{' '}
                  {moleculeView.calculatedMass ?? moleculeView.record.molecularWeight.value} g/mol
                </Text>
                <Text style={[styles.molSub, { color: theme.colors.textMuted }]}>
                  SMILES: {moleculeView.record.smiles} · {moleculeView.provenance}
                </Text>
                <Pressable
                  onPress={() =>
                    router.push(`/explore/molecules/${moleculeView.record.id}` as never)
                  }
                  style={styles.linkRow}
                >
                  <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                    Open Full Entry in Molecular Explorer
                  </Text>
                  <Ionicons name="open-outline" size={14} color={theme.colors.primary} />
                </Pressable>
              </View>
            </>
          ) : (
            <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
              No local 2D molecular structure linked for this topic.
            </Text>
          )}
        </GlassCard>
      )}

      {/* B. 2D Reaction Progress */}
      {subMode === 'reaction' && (
        <GlassCard style={styles.card}>
          {experiment.chemicalEquations.map((eq) => (
            <View
              key={eq}
              style={[
                styles.eqBox,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text style={[styles.eqText, { color: theme.colors.primary }]}>{eq}</Text>
            </View>
          ))}
          {reaction ? (
            <>
              <ReactionAnimator stages={reaction.animationStages} />
              <Pressable
                onPress={() => router.push(`/explore/reactions/${reaction.id}` as never)}
                style={styles.linkRow}
              >
                <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                  Open Mechanism & Balancer in Reaction Studio
                </Text>
                <Ionicons name="open-outline" size={14} color={theme.colors.primary} />
              </Pressable>
            </>
          ) : (
            <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
              Balanced equation overview displayed above.
            </Text>
          )}
        </GlassCard>
      )}

      {/* C. 2D Experiment Apparatus & Stage Diagram */}
      {subMode === 'apparatus' && currentStep && (
        <GlassCard style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Step {currentStep.stepNumber} of {experiment.simulationSteps.length}:{' '}
              {currentStep.title}
            </Text>
            <Badge label="2D Stage" color={theme.colors.primary} />
          </View>

          {/* 2D Vessel Level & Indicator Diagram */}
          <View
            style={[
              styles.vesselBox,
              {
                backgroundColor: theme.mode === 'dark' ? '#071022' : '#eef4fb',
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.beakerOutline}>
              <View
                style={[
                  styles.beakerLiquid,
                  {
                    height: `${Math.round((currentStep.liquidLevel ?? 0.55) * 100)}%`,
                    backgroundColor: currentStep.liquidColor ?? '#38bdf8',
                  },
                ]}
              />
            </View>
            <View style={styles.stepInfoCol}>
              <Text style={[styles.stepLabel, { color: theme.colors.primary }]}>
                Procedure
              </Text>
              <Text style={[styles.body, { color: theme.colors.text }]}>
                {currentStep.instruction}
              </Text>
              <Text style={[styles.stepLabel, { color: theme.colors.secondary, marginTop: 6 }]}>
                Expected Observation
              </Text>
              <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
                {currentStep.observation}
              </Text>
            </View>
          </View>

          <View style={styles.stepControls}>
            <Pressable
              disabled={activeStepIndex <= 0}
              onPress={() => onChangeStepIndex(Math.max(0, activeStepIndex - 1))}
              style={[
                styles.stepBtn,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                  opacity: activeStepIndex <= 0 ? 0.45 : 1,
                },
              ]}
            >
              <Ionicons name="chevron-back" size={16} color={theme.colors.text} />
              <Text style={[styles.stepBtnText, { color: theme.colors.text }]}>Prev</Text>
            </Pressable>
            <Pressable
              disabled={activeStepIndex >= experiment.simulationSteps.length - 1}
              onPress={() =>
                onChangeStepIndex(
                  Math.min(experiment.simulationSteps.length - 1, activeStepIndex + 1)
                )
              }
              style={[
                styles.stepBtn,
                {
                  backgroundColor: theme.colors.primary,
                  borderColor: theme.colors.primary,
                  opacity:
                    activeStepIndex >= experiment.simulationSteps.length - 1 ? 0.45 : 1,
                },
              ]}
            >
              <Text style={[styles.stepBtnText, { color: '#04121f' }]}>Next Stage</Text>
              <Ionicons name="chevron-forward" size={16} color="#04121f" />
            </Pressable>
          </View>
        </GlassCard>
      )}

      {/* D. Scientific Graph */}
      {subMode === 'graph' && experiment.graphData && (
        <GlassCard style={styles.card}>
          <ScientificGraph graph={experiment.graphData} />
        </GlassCard>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  subTabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subTab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    padding: 14,
    gap: 10,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
    flex: 1,
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  molPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  molChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  molChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  molMetaBox: {
    gap: 4,
    marginTop: 4,
  },
  molName: {
    fontSize: 14,
    fontWeight: '700',
  },
  molSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  eqBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  eqText: {
    fontSize: 13.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  vesselBox: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  beakerOutline: {
    width: 58,
    height: 86,
    borderWidth: 2,
    borderColor: '#38bdf8',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  beakerLiquid: {
    width: '100%',
    opacity: 0.85,
  },
  stepInfoCol: {
    flex: 1,
    gap: 2,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  stepControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  stepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  stepBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
