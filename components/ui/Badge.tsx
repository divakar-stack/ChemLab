import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';

interface BadgeProps {
  label: string;
  color?: string;
  dot?: boolean;
}

export function Badge({ label, color, dot = false }: BadgeProps) {
  const { theme } = useChemLabTheme();
  const resolvedColor = color ?? theme.colors.primary;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${resolvedColor}16`,
          borderColor: `${resolvedColor}38`,
          borderRadius: theme.radius.sm + 2,
        },
      ]}>
      {dot ? (
        <View style={[styles.dot, { backgroundColor: resolvedColor }]} />
      ) : null}
      <Text
        style={[
          theme.typography.eyebrow,
          { color: resolvedColor, fontSize: 10.5, letterSpacing: 0.7 },
        ]}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderWidth: 1,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
