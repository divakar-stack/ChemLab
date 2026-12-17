import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';

interface BadgeProps {
  label: string;
  color?: string;
}

export function Badge({ label, color }: BadgeProps) {
  const { theme } = useChemLabTheme();
  const resolvedColor = color ?? theme.colors.primary;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${resolvedColor}1F`,
          borderColor: `${resolvedColor}44`,
        },
      ]}>
      <Text style={[theme.typography.label, { color: resolvedColor }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
});
