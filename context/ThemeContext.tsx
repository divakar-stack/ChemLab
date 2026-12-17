import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppTheme, darkTheme, lightTheme, ThemeMode } from '@/theme/tokens';

export type ThemePreference = 'dark' | 'light' | 'system';

const STORAGE_KEYS = {
  preference: '@chemlab/theme_preference',
  haptics: '@chemlab/haptics_enabled',
  bookmarks: '@chemlab/bookmarks',
} as const;

const DEFAULT_BOOKMARKS = ['caffeine', 'ideal-gas-law', 'fischer-esterification'];

interface ThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;
  bookmarks: string[];
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ChemLabThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('dark');
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(true);
  const [bookmarks, setBookmarks] = useState<string[]>(DEFAULT_BOOKMARKS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [savedPref, savedHaptics, savedBookmarks] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.preference),
          AsyncStorage.getItem(STORAGE_KEYS.haptics),
          AsyncStorage.getItem(STORAGE_KEYS.bookmarks),
        ]);
        if (!mounted) return;
        if (savedPref === 'dark' || savedPref === 'light' || savedPref === 'system') {
          setPreferenceState(savedPref);
        }
        if (savedHaptics === 'true' || savedHaptics === 'false') {
          setHapticsEnabledState(savedHaptics === 'true');
        }
        if (savedBookmarks) {
          const parsed = JSON.parse(savedBookmarks);
          if (Array.isArray(parsed)) {
            setBookmarks(parsed.filter((x): x is string => typeof x === 'string'));
          }
        }
      } catch {
        // Fallback silently to defaults if storage is unavailable
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
    AsyncStorage.setItem(STORAGE_KEYS.preference, pref).catch(() => {});
  }, []);

  const setHapticsEnabled = useCallback((enabled: boolean) => {
    setHapticsEnabledState(enabled);
    AsyncStorage.setItem(STORAGE_KEYS.haptics, String(enabled)).catch(() => {});
  }, []);

  const resolvedMode: ThemeMode = useMemo(() => {
    if (preference === 'system') {
      return systemScheme === 'light' ? 'light' : 'dark';
    }
    return preference;
  }, [preference, systemScheme]);

  const theme = resolvedMode === 'dark' ? darkTheme : lightTheme;

  const toggleTheme = useCallback(() => {
    setPreferenceState((prev) => {
      const next: ThemePreference =
        prev === 'dark'
          ? 'light'
          : prev === 'light'
          ? 'dark'
          : systemScheme === 'light'
          ? 'dark'
          : 'light';
      AsyncStorage.setItem(STORAGE_KEYS.preference, next).catch(() => {});
      return next;
    });
  }, [systemScheme]);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      AsyncStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const isBookmarked = useCallback((id: string) => bookmarks.includes(id), [bookmarks]);

  const value = useMemo(
    () => ({
      theme,
      preference,
      setPreference,
      toggleTheme,
      hapticsEnabled,
      setHapticsEnabled,
      bookmarks,
      toggleBookmark,
      isBookmarked,
    }),
    [theme, preference, setPreference, toggleTheme, hapticsEnabled, setHapticsEnabled, bookmarks, toggleBookmark, isBookmarked]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useChemLabTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useChemLabTheme must be used within ChemLabThemeProvider');
  }
  return ctx;
}
