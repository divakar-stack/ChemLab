import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { VirtualLabWebView } from '@/components/lab/VirtualLabWebView';
import { Badge } from '@/components/ui/Badge';
import { useChemLabTheme } from '@/context/ThemeContext';

export default function LabTabScreen() {
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ experimentId?: string }>();
  const initialExperiment =
    typeof params.experimentId === 'string' && params.experimentId.length > 0
      ? params.experimentId
      : 'titration';
  const tabBarClearance = 60 + Math.max(insets.bottom, 8);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.container,
        {
          backgroundColor: '#04070F',
          paddingBottom: tabBarClearance,
        },
      ]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: '#080E1A',
            borderBottomColor: 'rgba(148, 163, 184, 0.16)',
          },
        ]}>
        <View style={styles.titleRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="flask" size={17} color="#22D3EE" />
          </View>
          <View>
            <Text style={[theme.typography.h3, { color: '#F1F5F9' }]}>
              Virtual Chemistry Lab
            </Text>
            <Text style={[theme.typography.mono, { fontSize: 11, color: '#64748B' }]}>
              2D / 3D SIMULATION BENCH
            </Text>
          </View>
        </View>
        <Badge label="Engine Ready" color="#10B981" dot />
      </View>

      <VirtualLabWebView
        initialExperiment={initialExperiment}
        initialMode="3d"
        showBackToCatalog
        onBackToCatalog={() => router.push('/virtual-lab' as never)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
