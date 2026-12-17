import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Molecule3DViewer } from '@/components/explore/Molecule3DViewer';
import { useChemLabTheme } from '@/context/ThemeContext';
import { getVirtualLabMolecule } from '@/services/virtualLab/molecularDataService';
import { RichVirtualLabExperiment } from '@/types/virtualLab';

interface Lab3DVisualizerProps {
  experiment: RichVirtualLabExperiment;
  selectedMoleculeId: string | null;
  onSelectMoleculeId: (id: string) => void;
}

export const Lab3DVisualizer: React.FC<Lab3DVisualizerProps> = ({
  experiment,
  selectedMoleculeId,
  onSelectMoleculeId,
}) => {
  const { theme } = useChemLabTheme();
  const modes = experiment.supported3D.modes;
  const [subMode, setSubMode] = useState<'molecule' | 'reaction' | 'lab'>(
    () => modes[0] ?? 'lab'
  );

  const moleculeView = useMemo(
    () => (selectedMoleculeId ? getVirtualLabMolecule(selectedMoleculeId) : undefined),
    [selectedMoleculeId]
  );

  if (!experiment.supported3D.available || modes.length === 0) {
    return (
      <GlassCard style={styles.card}>
        <View style={styles.unavailRow}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={theme.colors.accentAmber}
          />
          <Text style={[styles.title, { color: theme.colors.text }]}>
            3D Visualization Not Applicable
          </Text>
        </View>
        <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
          {experiment.supported3D.reasonIfUnavailable ??
            '3D representation is not available for this experiment.'}
        </Text>
      </GlassCard>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.subTabRow}>
        {modes.map((m) => {
          const active = subMode === m;
          const label =
            m === 'molecule'
              ? '3D Molecule'
              : m === 'reaction'
                ? '3D Reaction'
                : '3D Lab Room';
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
                      {mv.record.commonName}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {moleculeView ? (
            <>
              <Molecule3DViewer molecule={moleculeView.record} />
              <View style={styles.metaFooter}>
                <Badge label="Representative 3D Conformer" color={theme.colors.secondary} />
                <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
                  {moleculeView.record.commonName} ({moleculeView.record.geometry}) ·{' '}
                  {moleculeView.provenance}
                </Text>
              </View>
            </>
          ) : (
            <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
              No local 3D conformer linked for this experiment.
            </Text>
          )}
        </GlassCard>
      )}

      {subMode === 'reaction' && (
        <GlassCard style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            3D Reaction & Conformation Context
          </Text>
          <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
            Inspect reactant/product 3D geometries above or open the full reaction pathway
            in Reaction Studio.
          </Text>
          {experiment.reactionId && (
            <Pressable
              onPress={() =>
                router.push(`/explore/reactions/${experiment.reactionId}` as never)
              }
              style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Ionicons name="git-compare-outline" size={18} color="#04121f" />
              <Text style={styles.primaryBtnText}>Open in Reaction Studio</Text>
            </Pressable>
          )}
        </GlassCard>
      )}

      {subMode === 'lab' && (
        <GlassCard style={styles.card}>
          <View style={styles.unavailRow}>
            <Ionicons name="cube-outline" size={20} color={theme.colors.primary} />
            <Text style={[styles.title, { color: theme.colors.text }]}>
              3D Chemistry Laboratory Room
            </Text>
          </View>
          <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
            Launch the interactive 3D workbench with this experiment’s apparatus pre-focused
            {experiment.interactiveSimulationId
              ? ' and live simulation controls active.'
              : '.'}
          </Text>
          <Pressable
            onPress={() =>
              router.push(
                `/virtual-lab/room?experimentId=${experiment.id}&apparatusId=${experiment.requiredApparatusIds[0] ?? ''}` as never
              )
            }
            style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}
          >
            <Ionicons name="play-circle-outline" size={18} color="#04121f" />
            <Text style={styles.primaryBtnText}>
              {experiment.interactiveSimulationId
                ? 'Launch Interactive 3D Simulation'
                : 'Inspect Apparatus in 3D Lab'}
            </Text>
          </Pressable>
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
  unavailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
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
  metaFooter: {
    gap: 4,
  },
  metaText: {
    fontSize: 11.5,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#04121f',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
