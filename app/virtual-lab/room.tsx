import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { VirtualLabWebView } from '@/components/lab/VirtualLabWebView';

export default function VirtualLabRoomScreen() {
  const params = useLocalSearchParams<{
    apparatusId?: string;
    experimentId?: string;
    mode?: '2d' | '3d';
  }>();

  const initialExperiment =
    typeof params.experimentId === 'string' && params.experimentId.length > 0
      ? params.experimentId
      : 'titration';

  const initialApparatusId =
    typeof params.apparatusId === 'string' && params.apparatusId.length > 0
      ? params.apparatusId
      : undefined;

  const initialMode = params.mode === '2d' ? '2d' : '3d';

  const handleBackToCatalog = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/virtual-lab' as never);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.container}>
      <View style={styles.workspaceWrap}>
        <VirtualLabWebView
          initialExperiment={initialExperiment}
          initialApparatusId={initialApparatusId}
          initialMode={initialMode}
          showBackToCatalog
          onBackToCatalog={handleBackToCatalog}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1220',
  },
  workspaceWrap: {
    flex: 1,
  },
});
