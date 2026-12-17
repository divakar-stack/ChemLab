import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';

export default function NotFoundScreen() {
  const { theme } = useChemLabTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Not Found', headerShown: true }} />
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
          This screen does not exist.
        </Text>
        <Link href="/(tabs)" style={styles.link}>
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.primary }]}>
            Return to ChemLab Home
          </Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
