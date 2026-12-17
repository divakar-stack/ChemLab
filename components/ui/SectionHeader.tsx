import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChemLabTheme } from '@/context/ThemeContext';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  const { theme } = useChemLabTheme();

  return (
    <View style={styles.row}>
      <View style={styles.textWrap}>
        <Text
          style={[
            theme.typography.h2,
            { color: theme.colors.text, letterSpacing: -0.2 },
          ]}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.textSecondary, marginTop: 2 },
            ]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          hitSlop={10}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.actionBtn,
            { opacity: pressed ? 0.65 : 1 },
          ]}>
          <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '600' }]}>
            {actionLabel}
          </Text>
          <Ionicons name="chevron-forward" size={14} color={theme.colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  textWrap: {
    flex: 1,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    paddingHorizontal: 4,
    gap: 2,
  },
});
