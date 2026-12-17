import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';
import { GlassCard } from '@/components/ui/GlassCard';
import { AtomOrbitalBadge } from '@/components/skia/AtomOrbitalBadge';

export default function ModalScreen() {
  const { theme } = useChemLabTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <GlassCard style={styles.card}>
        <AtomOrbitalBadge size={56} />
        <Text style={[theme.typography.h1, { color: theme.colors.text, marginTop: 14 }]}>
          ChemLab
        </Text>
        <Text
          style={[
            theme.typography.body,
            { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 8 },
          ]}>
          Advanced Chemistry Learning & Research Mobile Application. Built with Expo Router, TypeScript, Reanimated, and Skia.
        </Text>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    paddingVertical: 28,
  },
});
