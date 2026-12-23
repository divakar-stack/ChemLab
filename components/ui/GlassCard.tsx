import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useChemLabTheme } from '@/context/ThemeContext';

export type GlassCardVariant = 'default' | 'elevated' | 'recessed' | 'instrument';

interface GlassCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  variant?: GlassCardVariant;
  accentColor?: string;
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GlassCard({
  children,
  onPress,
  style,
  elevated = false,
  variant,
  accentColor,
  accessibilityLabel,
}: GlassCardProps) {
  const { theme, hapticsEnabled } = useChemLabTheme();
  const scale = useSharedValue(1);

  const resolvedVariant: GlassCardVariant = variant ?? (elevated ? 'elevated' : 'default');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const backgroundColor =
    resolvedVariant === 'elevated'
      ? theme.colors.surfaceElevated
      : resolvedVariant === 'recessed'
      ? theme.colors.backgroundSecondary
      : resolvedVariant === 'instrument'
      ? theme.colors.surface
      : theme.colors.glass;

  const borderColor = accentColor
    ? `${accentColor}42`
    : resolvedVariant === 'recessed'
    ? theme.colors.border
    : theme.colors.glassBorder;

  const cardSurfaceStyle: ViewStyle = {
    backgroundColor,
    borderColor,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
  };

  const specularColors: [string, string, string] = accentColor
    ? ['transparent', `${accentColor}55`, 'transparent']
    : ['transparent', theme.colors.specularHighlight, 'transparent'];

  const innerHighlight = resolvedVariant !== 'recessed' ? (
    <>
      <LinearGradient
        colors={specularColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        pointerEvents="none"
        style={styles.topSpecular}
      />
      {theme.mode === 'dark' && resolvedVariant === 'instrument' ? (
        <LinearGradient
          colors={[
            accentColor ? `${accentColor}12` : theme.colors.ambientCyan,
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.8 }}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </>
  ) : null;

  if (!onPress) {
    return (
      <View style={[styles.base, cardSurfaceStyle, style]}>
        {innerHighlight}
        {children}
      </View>
    );
  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPressIn={() => {
        scale.value = withSpring(0.985, { damping: 20, stiffness: 360 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 20, stiffness: 360 });
      }}
      onPress={() => {
        if (hapticsEnabled) {
          Haptics.selectionAsync().catch(() => {});
        }
        onPress();
      }}
      style={[styles.base, cardSurfaceStyle, animatedStyle, style]}>
      {innerHighlight}
      {children}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    padding: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  topSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 2,
  },
});
