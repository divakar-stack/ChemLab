import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChemLabTheme } from '@/context/ThemeContext';
import { GlassCard } from './GlassCard';

interface StateViewProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function LoadingState({
  title = 'Loading Chemistry Data',
  message = 'Preparing molecular structures and modules...',
}: Partial<StateViewProps>) {
  const { theme } = useChemLabTheme();
  return (
    <GlassCard style={styles.card}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 14 }]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.caption,
          { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 6 },
        ]}>
        {message}
      </Text>
    </GlassCard>
  );
}

export function EmptyState({ title, message, actionLabel, onAction }: StateViewProps) {
  const { theme } = useChemLabTheme();
  return (
    <GlassCard style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: theme.colors.primarySoft }]}>
        <Ionicons name="flask-outline" size={26} color={theme.colors.primary} />
      </View>
      <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12 }]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.caption,
          { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 6 },
        ]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.btn,
            {
              backgroundColor: theme.colors.primarySoft,
              borderColor: theme.colors.primary,
              opacity: pressed ? 0.75 : 1,
            },
          ]}>
          <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </GlassCard>
  );
}

export function ErrorState({
  title = 'Unable to Load Content',
  message,
  actionLabel = 'Try Again',
  onAction,
}: StateViewProps) {
  const { theme } = useChemLabTheme();
  return (
    <GlassCard accentColor={theme.colors.error} style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: `${theme.colors.error}20` }]}>
        <Ionicons name="alert-circle-outline" size={26} color={theme.colors.error} />
      </View>
      <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12 }]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.caption,
          { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 6 },
        ]}>
        {message}
      </Text>
      {onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.btn,
            {
              backgroundColor: `${theme.colors.error}20`,
              borderColor: theme.colors.error,
              opacity: pressed ? 0.75 : 1,
            },
          ]}>
          <Text style={[theme.typography.caption, { color: theme.colors.error, fontWeight: '700' }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
});
