import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { useChemLabTheme } from '@/context/ThemeContext';
import { ReactionAnimationStage } from '@/data/reactionsData';

interface ReactionAnimatorProps {
  stages: ReactionAnimationStage[];
}

export function ReactionAnimator({ stages }: ReactionAnimatorProps) {
  const { theme } = useChemLabTheme();
  const [stageIndex, setStageIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  useEffect(() => {
    if (!playing) return;
    const intervalMs = Math.round(1800 / speed);
    const timer = setInterval(() => {
      setStageIndex((prev) => {
        if (prev >= stages.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [playing, speed, stages.length]);

  const current = stages[stageIndex] ?? stages[0];

  const handlePlayPause = () => {
    if (stageIndex >= stages.length - 1 && !playing) {
      setStageIndex(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const handleReplay = () => {
    setStageIndex(0);
    setPlaying(true);
  };

  return (
    <View style={styles.wrap}>
      {/* Progress Dots */}
      <View style={styles.stepsRow}>
        {stages.map((st, idx) => {
          const active = idx === stageIndex;
          const passed = idx <= stageIndex;
          return (
            <Pressable
              key={st.label}
              onPress={() => {
                setPlaying(false);
                setStageIndex(idx);
              }}
              style={styles.stepTab}>
              <View
                style={[
                  styles.stepBar,
                  {
                    backgroundColor: passed ? st.accent : theme.colors.backgroundSecondary,
                  },
                ]}
              />
              <Text
                numberOfLines={1}
                style={[
                  theme.typography.label,
                  {
                    color: active ? st.accent : theme.colors.textMuted,
                    marginTop: 4,
                  },
                ]}>
                {st.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Animated Stage Box */}
      <View
        style={[
          styles.stageBox,
          {
            backgroundColor: theme.colors.backgroundSecondary,
            borderColor: `${current.accent}66`,
          },
        ]}>
        <Animated.View
          key={current.label}
          entering={FadeIn.duration(260)}
          exiting={FadeOut.duration(180)}
          style={styles.stageInner}>
          <Text style={[theme.typography.label, { color: current.accent }]}>
            STAGE {stageIndex + 1} OF {stages.length} · {current.label.toUpperCase()}
          </Text>
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: 'SpaceMono',
              fontSize: 16,
              fontWeight: '700',
              textAlign: 'center',
              marginVertical: 12,
            }}>
            {current.speciesDisplay}
          </Text>
          <Text
            style={[
              theme.typography.body,
              { color: theme.colors.textSecondary, textAlign: 'center' },
            ]}>
            {current.explanation}
          </Text>
        </Animated.View>
      </View>

      {/* Controls */}
      <View style={styles.controlsRow}>
        <View style={styles.playGroup}>
          <Pressable
            onPress={handlePlayPause}
            accessibilityRole="button"
            style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}>
            <Ionicons name={playing ? 'pause' : 'play'} size={17} color="#04111E" />
            <Text style={[theme.typography.caption, { color: '#04111E', fontWeight: '700' }]}>
              {playing ? 'Pause' : 'Play'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleReplay}
            accessibilityRole="button"
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}>
            <Ionicons name="refresh" size={16} color={theme.colors.text} />
            <Text style={[theme.typography.caption, { color: theme.colors.text }]}>
              Replay
            </Text>
          </Pressable>
        </View>

        <View style={styles.speedGroup}>
          {([0.5, 1, 2] as const).map((s) => {
            const active = speed === s;
            return (
              <Pressable
                key={s}
                onPress={() => setSpeed(s)}
                style={[
                  styles.speedBtn,
                  {
                    backgroundColor: active
                      ? theme.colors.primarySoft
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}>
                <Text
                  style={[
                    theme.typography.label,
                    { color: active ? theme.colors.primary : theme.colors.textSecondary },
                  ]}>
                  {s}×
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
        Note: Educational stage representation — not a molecular dynamics simulation.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  stepsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepTab: {
    flex: 1,
    alignItems: 'center',
  },
  stepBar: {
    width: '100%',
    height: 5,
    borderRadius: 999,
  },
  stageBox: {
    minHeight: 150,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    justifyContent: 'center',
  },
  stageInner: {
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  playGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    minHeight: 38,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 38,
  },
  speedGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  speedBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
});
