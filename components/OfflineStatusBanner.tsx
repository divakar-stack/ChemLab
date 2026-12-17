import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetworkStatus } from '@/context/NetworkContext';
import { useChemLabTheme } from '@/context/ThemeContext';

export const OfflineStatusBanner: React.FC = () => {
  const { isOffline } = useNetworkStatus();
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();

  if (!isOffline) return null;

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: Math.max(insets.top, 6),
          backgroundColor: theme.mode === 'dark' ? '#0b182e' : '#e2edf8',
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: `${theme.colors.accentAmber}1E`,
            borderColor: `${theme.colors.accentAmber}55`,
          },
        ]}>
        <Ionicons name="cloud-offline-outline" size={14} color={theme.colors.accentAmber} />
        <Text style={[styles.text, { color: theme.colors.text }]} numberOfLines={1}>
          Offline Mode • Calculators, Periodic Table & Core Formulas ready
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingBottom: 6,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
