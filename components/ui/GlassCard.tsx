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
import * as Haptics from 'expo-haptics';
import { useChemLabTheme } from '@/context/ThemeContext';

interface GlassCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  accentColor?: string;
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GlassCard({
  children,
  onPress,
  style,
  elevated = false,
  accentColor,
  accessibilityLabel,
}: GlassCardProps) {
  const { theme, hapticsEnabled } = useChemLabTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cardSurfaceStyle: ViewStyle = {
    backgroundColor: elevated ? theme.colors.surfaceElevated : theme.colors.glass,
    borderColor: accentColor ? `${accentColor}40` : theme.colors.glassBorder,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
  };

  if (!onPress) {
    return (
      <View style={[styles.base, cardSurfaceStyle, style]}>
        {children}
      </View>
    );
  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPressIn={() => {
        scale.value = withSpring(0.982, { damping: 18, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 320 });
      }}
      onPress={() => {
        if (hapticsEnabled) {
          Haptics.selectionAsync().catch(() => {});
        }
        onPress();
      }}
      style={[styles.base, cardSurfaceStyle, animatedStyle, style]}>
      {children}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    padding: 16,
    overflow: 'hidden',
  },
});
