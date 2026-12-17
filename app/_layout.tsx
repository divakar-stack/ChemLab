import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import 'react-native-reanimated';

import { ChemLabThemeProvider, useChemLabTheme } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { LearningProvider } from '@/context/LearningContext';
import { NetworkProvider } from '@/context/NetworkContext';
import { OfflineStatusBanner } from '@/components/OfflineStatusBanner';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...Ionicons.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ChemLabThemeProvider>
      <NetworkProvider>
        <AuthProvider>
          <LearningProvider>
            <RootLayoutNav />
          </LearningProvider>
        </AuthProvider>
      </NetworkProvider>
    </ChemLabThemeProvider>
  );
}

function RootLayoutNav() {
  const { theme } = useChemLabTheme();

  const navTheme =
    theme.mode === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            background: theme.colors.background,
            card: theme.colors.surface,
            text: theme.colors.text,
            border: theme.colors.border,
            primary: theme.colors.primary,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: theme.colors.background,
            card: theme.colors.surface,
            text: theme.colors.text,
            border: theme.colors.border,
            primary: theme.colors.primary,
          },
        };

  const content = (
    <>
      <OfflineStatusBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: true, title: 'ChemLab Info' }} />
      </Stack>
    </>
  );

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      {Platform.OS === 'web' ? (
        <View style={{ flex: 1, backgroundColor: '#050811', alignItems: 'center' }}>
          <View
            style={{
              flex: 1,
              width: '100%',
              maxWidth: 440,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: '#1E293B',
              overflow: 'hidden',
            }}>
            {content}
          </View>
        </View>
      ) : (
        content
      )}
    </ThemeProvider>
  );
}
