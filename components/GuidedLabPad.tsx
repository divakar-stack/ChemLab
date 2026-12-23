import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';

import { getGuidedExperimentById } from '@/data/guidedExperiments';
import { GuidedExperiment, GuidedExperimentStep } from '@/types/guidedExperiment';

interface GuidedLabPadProps {
  experimentId: string;
  onExit: () => void;
  onStepAction: (step: GuidedExperimentStep) => boolean;
}

function getStepActionLabel(step: GuidedExperimentStep): string {
  switch (step.actionType) {
    case 'add-chemical':
      return step.targetChemical
        ? `Add ${step.requiredQuantityMl ?? ''} ${step.targetChemical}`.trim()
        : 'Confirm chemical action';
    case 'select-apparatus':
      return `Place ${step.targetApparatus} on bench`;
    case 'measure-volume':
      return `Dispense ${step.requiredQuantityMl ?? 1} mL`;
    case 'observe-and-confirm':
      return 'Confirm observation';
  }
}

export function GuidedLabPad({ experimentId, onExit, onStepAction }: GuidedLabPadProps) {
  const experiment: GuidedExperiment | undefined = useMemo(
    () => getGuidedExperimentById(experimentId),
    [experimentId]
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [complete, setComplete] = useState(false);

  if (!experiment || experiment.steps.length === 0) return null;

  const step = experiment.steps[stepIndex];
  const isStepComplete = completedSteps.includes(step.stepNumber);
  const progress = completedSteps.length / experiment.steps.length;
  const xp = experiment.steps.length * 100;

  const confirmAction = () => {
    if (isStepComplete || !onStepAction(step)) return;
    const nextCompleted = [...completedSteps, step.stepNumber];
    setCompletedSteps(nextCompleted);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (nextCompleted.length === experiment.steps.length) setComplete(true);
  };

  const restart = () => {
    setStepIndex(0);
    setCompletedSteps([]);
    setComplete(false);
  };

  const listen = () => {
    void Speech.stop();
    Speech.speak(step.instruction, { rate: 0.92 });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <Ionicons name="tablet-landscape-outline" size={17} color="#22D3EE" />
          <Text style={styles.title}>LabPad Guide</Text>
          {!complete && (
            <Text style={styles.count}>
              Step {stepIndex + 1} of {experiment.steps.length}
            </Text>
          )}
        </View>
        <Pressable
          onPress={onExit}
          accessibilityLabel="Exit Guided Mode"
          hitSlop={8}
          style={styles.exitButton}>
          <Text style={styles.exitText}>Exit Guided Mode</Text>
          <Ionicons name="close-circle-outline" size={18} color="#94A3B8" />
        </Pressable>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${complete ? 100 : progress * 100}%` }]} />
      </View>

      {complete ? (
        <View style={styles.summary}>
          <Ionicons name="checkmark-circle" size={24} color="#34D399" />
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryTitle}>Experiment complete · +{xp} XP</Text>
            <Text style={styles.body}>{experiment.finalResult}</Text>
          </View>
          <Pressable style={styles.secondaryButton} onPress={restart}>
            <Text style={styles.secondaryText}>Restart</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.instruction}>{step.instruction}</Text>
            <Text style={styles.observation}>Expected: {step.expectedObservation}</Text>
            <Text style={styles.safety} numberOfLines={1}>
              Safety: {experiment.safetyInfo[0]}
            </Text>
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.controls}>
            <Pressable style={styles.secondaryButton} onPress={listen}>
              <Ionicons name="volume-medium-outline" size={15} color="#67E8F9" />
              <Text style={styles.secondaryText}>Listen</Text>
            </Pressable>
            <Pressable
              style={[styles.secondaryButton, stepIndex === 0 && styles.disabled]}
              disabled={stepIndex === 0}
              onPress={() => setStepIndex((current) => Math.max(0, current - 1))}
            >
              <Text style={styles.secondaryText}>Previous</Text>
            </Pressable>
            <Pressable
              style={[styles.actionButton, !isStepComplete && styles.disabled]}
              disabled={!isStepComplete}
              onPress={() => setStepIndex((current) => Math.min(experiment.steps.length - 1, current + 1))}
            >
              <Text style={styles.actionText}>
                {stepIndex === experiment.steps.length - 1 ? 'Finish' : 'Next Step'}
              </Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={restart}>
              <Text style={styles.secondaryText}>Restart</Text>
            </Pressable>
          </ScrollView>
          {!isStepComplete && (
            <Pressable style={styles.confirmButton} onPress={confirmAction}>
              <Ionicons name="checkmark" size={15} color="#04121F" />
              <Text style={styles.actionText}>{getStepActionLabel(step)}</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    maxHeight: 214,
    paddingHorizontal: 12,
    paddingTop: 9,
    paddingBottom: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.96)',
    borderTopWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.32)',
    gap: 7,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  exitButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  exitText: { color: '#94A3B8', fontSize: 10, fontWeight: '700' },
  title: { color: '#F8FAFC', fontSize: 13, fontWeight: '800' },
  count: { color: '#94A3B8', fontSize: 11 },
  progressTrack: { height: 4, backgroundColor: '#1E293B', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#06B6D4' },
  stepContent: { flexGrow: 0 },
  instruction: { color: '#E2E8F0', fontSize: 12.5, lineHeight: 17 },
  observation: { color: '#67E8F9', fontSize: 11, marginTop: 3 },
  safety: { color: '#FBBF24', fontSize: 10, marginTop: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  secondaryButton: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: '#1E293B',
  },
  secondaryText: { color: '#CBD5E1', fontSize: 10.5, fontWeight: '700' },
  actionButton: {
    minWidth: 74,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#06B6D4',
  },
  confirmButton: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 8,
    backgroundColor: '#22D3EE',
  },
  actionText: { color: '#04121F', fontSize: 10.5, fontWeight: '800' },
  disabled: { opacity: 0.4 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summaryCopy: { flex: 1, gap: 3 },
  summaryTitle: { color: '#34D399', fontSize: 12, fontWeight: '800' },
  body: { color: '#CBD5E1', fontSize: 10.5, lineHeight: 14 },
});
