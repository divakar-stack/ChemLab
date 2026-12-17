import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Lab3DCanvas, Lab3DCanvasHandle } from '@/components/virtualLab/Lab3DCanvas';
import { ApparatusInfoSheet } from '@/components/virtualLab/ApparatusInfoSheet';
import { TitrationPanel } from '@/components/virtualLab/TitrationPanel';
import { PhMeasurementPanel } from '@/components/virtualLab/PhMeasurementPanel';
import { SolubilityPanel } from '@/components/virtualLab/SolubilityPanel';
import { GalvanicCellPanel } from '@/components/virtualLab/GalvanicCellPanel';
import { useChemLabTheme } from '@/context/ThemeContext';
import { getApparatusById, LAB_APPARATUS } from '@/data/virtualLab/apparatusData';
import { getRichExperimentById } from '@/data/virtualLab/richExperimentsData';
import { LabSimulationMode } from '@/types/virtualLab';

const MODE_TABS: { id: LabSimulationMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'explore', label: 'Explore', icon: 'cube-outline' },
  { id: 'acid-base-titration', label: 'Titration', icon: 'flask-outline' },
  { id: 'ph-measurement', label: 'pH Meter', icon: 'analytics-outline' },
  { id: 'solubility', label: 'Solubility', icon: 'thermometer-outline' },
  { id: 'galvanic-cell', label: 'Galvanic', icon: 'flash-outline' },
];

export default function VirtualLabRoomScreen() {
  const { theme } = useChemLabTheme();
  const params = useLocalSearchParams<{
    apparatusId?: string;
    experimentId?: string;
  }>();

  const canvasRef = useRef<Lab3DCanvasHandle>(null);
  const [selectedId, setSelectedId] = useState<string | null>(
    typeof params.apparatusId === 'string' ? params.apparatusId : null
  );
  const [mode, setMode] = useState<LabSimulationMode>(() => {
    if (params.experimentId === 'acid-base-titration') return 'acid-base-titration';
    if (params.experimentId === 'ph-measurement') return 'ph-measurement';
    if (params.experimentId === 'ionic-salt-solubility-curves') return 'solubility';
    if (params.experimentId === 'daniell-galvanic-cell') return 'galvanic-cell';
    return 'explore';
  });
  const [helpVisible, setHelpVisible] = useState(false);

  useEffect(() => {
    if (typeof params.apparatusId === 'string' && params.apparatusId.length > 0) {
      setSelectedId(params.apparatusId);
    }
    if (params.experimentId === 'acid-base-titration') {
      setMode('acid-base-titration');
    } else if (params.experimentId === 'ph-measurement') {
      setMode('ph-measurement');
    } else if (params.experimentId === 'ionic-salt-solubility-curves') {
      setMode('solubility');
    } else if (params.experimentId === 'daniell-galvanic-cell') {
      setMode('galvanic-cell');
    }
  }, [params.apparatusId, params.experimentId]);

  const selectedApparatus = useMemo(
    () => (selectedId ? getApparatusById(selectedId) ?? null : null),
    [selectedId]
  );

  const activeExperiment = useMemo(
    () =>
      typeof params.experimentId === 'string'
        ? getRichExperimentById(params.experimentId)
        : undefined,
    [params.experimentId]
  );

  const handleSelectMode = (nextMode: LabSimulationMode) => {
    setMode(nextMode);
    if (nextMode === 'explore') {
      canvasRef.current?.setTitrationState({
        active: false,
        buretteLevel: 0.85,
        flaskLevel: 0.4,
        flaskColor: '#2dd4bf',
        stopcockOpen: false,
      });
      canvasRef.current?.setPhState({
        active: false,
        probeImmersed: false,
        sampleColor: '#38bdf8',
      });
      canvasRef.current?.setSolubilityState({
        active: false,
        solutionColor: '#7dd3fc',
        precipitateFraction: 0,
        tempNorm: 0.25,
      });
      canvasRef.current?.setGalvanicState({
        active: false,
        leftColor: '#e2e8f0',
        rightColor: '#38bdf8',
        leftMetalColor: '#94a3b8',
        rightMetalColor: '#d97706',
        electronFlow: 'none',
      });
    } else if (nextMode === 'acid-base-titration') {
      setSelectedId('burette');
    } else if (nextMode === 'ph-measurement') {
      setSelectedId('ph-meter');
    } else if (nextMode === 'solubility') {
      setSelectedId('beaker');
    } else if (nextMode === 'galvanic-cell') {
      setSelectedId('beaker');
    }
  };

  const handleResetEnvironment = () => {
    setSelectedId(null);
    setMode('explore');
    canvasRef.current?.resetEnvironment();
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Back to Virtual Lab"
          onPress={() => router.back()}
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            3D Chemistry Lab
          </Text>
          <Text style={[styles.headerSub, { color: theme.colors.textMuted }]} numberOfLines={1}>
            Interactive Workbench & Simulations
          </Text>
        </View>

        <Pressable
          accessibilityLabel="Reset environment"
          onPress={handleResetEnvironment}
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="refresh-outline" size={19} color={theme.colors.primary} />
        </Pressable>

        <Pressable
          accessibilityLabel="Lab help and safety"
          onPress={() => setHelpVisible(true)}
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="shield-checkmark-outline" size={19} color={theme.colors.warning} />
        </Pressable>
      </View>

      {/* Primary 3D Laboratory Viewport */}
      <Lab3DCanvas
        ref={canvasRef}
        selectedApparatusId={selectedId}
        onSelectApparatus={setSelectedId}
        height={350}
      />

      {/* Mode Switcher */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.modeRow}
      >
        {MODE_TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => handleSelectMode(tab.id)}
              style={[
                styles.modeBtn,
                {
                  backgroundColor: active
                    ? theme.colors.primary
                    : theme.colors.surfaceElevated,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Ionicons
                name={tab.icon}
                size={15}
                color={active ? '#04121f' : theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.modeBtnText,
                  { color: active ? '#04121f' : theme.colors.text },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Mode Content */}
      {mode === 'acid-base-titration' && (
        <TitrationPanel
          onSync3D={(payload) => canvasRef.current?.setTitrationState(payload)}
        />
      )}

      {mode === 'ph-measurement' && (
        <PhMeasurementPanel
          onSync3D={(payload) => canvasRef.current?.setPhState(payload)}
        />
      )}

      {mode === 'solubility' && (
        <SolubilityPanel
          onSync3D={(payload) => canvasRef.current?.setSolubilityState(payload)}
        />
      )}

      {mode === 'galvanic-cell' && (
        <GalvanicCellPanel
          onSync3D={(payload) => canvasRef.current?.setGalvanicState(payload)}
        />
      )}

      {mode === 'explore' && (
        <>
          {/* Quick Apparatus Strip */}
          <View style={styles.trayWrapper}>
            <View style={styles.trayHeader}>
              <Text style={[styles.trayTitle, { color: theme.colors.textSecondary }]}>
                Apparatus Quick Select ({LAB_APPARATUS.length})
              </Text>
              {selectedId && (
                <Pressable onPress={() => setSelectedId(null)}>
                  <Text style={[styles.clearText, { color: theme.colors.primary }]}>
                    Clear Selection
                  </Text>
                </Pressable>
              )}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trayScroll}
            >
              {LAB_APPARATUS.map((item) => {
                const active = item.id === selectedId;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedId(active ? null : item.id)}
                    style={[
                      styles.trayChip,
                      {
                        backgroundColor: active
                          ? `${theme.colors.primary}26`
                          : theme.colors.surfaceElevated,
                        borderColor: active ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  >
                    <View style={[styles.chipDot, { backgroundColor: item.accentColor }]} />
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.colors.primary : theme.colors.text },
                      ]}
                    >
                      {item.shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Selected Apparatus Information Panel */}
          <ApparatusInfoSheet
            apparatus={selectedApparatus}
            onClose={() => setSelectedId(null)}
          />

          {/* Experiment Instruction / Orientation Area */}
          <GlassCard style={styles.instructionCard}>
            <View style={styles.instructionTop}>
              <View style={styles.instructionTitleRow}>
                <Ionicons
                  name="clipboard-outline"
                  size={18}
                  color={theme.colors.secondary}
                />
                <Text style={[styles.instructionTitle, { color: theme.colors.text }]}>
                  {activeExperiment ? activeExperiment.title : 'Laboratory Orientation'}
                </Text>
              </View>
              <Badge
                label={activeExperiment ? 'Experiment' : 'Guided Tour'}
                color={theme.colors.secondary}
              />
            </View>
            <Text style={[styles.instructionBody, { color: theme.colors.textSecondary }]}>
              {activeExperiment
                ? `${activeExperiment.overview} Switch to Titration, pH Meter, Solubility, or Galvanic tabs above for interactive simulations, or tap any apparatus in the 3D scene.`
                : 'Use one finger to orbit around the workbench, pinch to zoom, tap any instrument to inspect it, or select an interactive simulation tab above.'}
            </Text>
            <View style={styles.instructionActions}>
              <Pressable
                onPress={() => router.push('/virtual-lab' as never)}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Ionicons name="list-outline" size={16} color={theme.colors.primary} />
                <Text style={[styles.secondaryBtnText, { color: theme.colors.primary }]}>
                  Experiment Catalogue
                </Text>
              </Pressable>
            </View>
          </GlassCard>
        </>
      )}

      {/* Help & Safety Modal */}
      <Modal
        visible={helpVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setHelpVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <GlassCard style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons
                  name="shield-checkmark"
                  size={20}
                  color={theme.colors.warning}
                />
                <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                  Lab Controls & Safety Guide
                </Text>
              </View>
              <Pressable onPress={() => setHelpVisible(false)}>
                <Ionicons name="close" size={22} color={theme.colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.modalSection}>
              <Text style={[styles.modalLabel, { color: theme.colors.primary }]}>
                3D Navigation & Simulations
              </Text>
              <Text style={[styles.modalText, { color: theme.colors.textSecondary }]}>
                • Drag with one finger to rotate around the workbench; pinch to zoom.{'\n'}
                • Use the Titration tab to dispense NaOH drops and watch phenolphthalein color transitions & pH curves.{'\n'}
                • Use the pH Meter tab to immerse the electrode into simulated educational samples.
              </Text>
            </View>

            <View style={styles.modalSection}>
              <Text style={[styles.modalLabel, { color: theme.colors.warning }]}>
                Laboratory Safety Notice
              </Text>
              <Text style={[styles.modalText, { color: theme.colors.textSecondary }]}>
                • Always wear splash goggles, a lab coat, and appropriate gloves in a real lab.{'\n'}
                • Never mix unknown chemicals or perform unsupervised procedures.{'\n'}
                • All Virtual Lab readings are deterministic educational simulations.
              </Text>
            </View>

            <Pressable
              onPress={() => setHelpVisible(false)}
              style={[styles.modalCloseBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={styles.modalCloseText}>Got It</Text>
            </Pressable>
          </GlassCard>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    gap: 1,
  },
  headerSub: {
    fontSize: 11.5,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    marginBottom: 12,
    paddingRight: 8,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  modeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  trayWrapper: {
    marginBottom: 12,
    gap: 8,
  },
  trayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trayTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
  },
  trayScroll: {
    gap: 8,
    paddingRight: 8,
  },
  trayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  instructionCard: {
    padding: 14,
    marginTop: 12,
    marginBottom: 20,
    gap: 10,
  },
  instructionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  instructionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  instructionTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  instructionBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  instructionActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 23, 0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalSection: {
    gap: 5,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalText: {
    fontSize: 13,
    lineHeight: 20,
  },
  modalCloseBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 4,
  },
  modalCloseText: {
    color: '#04121f',
    fontSize: 14,
    fontWeight: '700',
  },
});
