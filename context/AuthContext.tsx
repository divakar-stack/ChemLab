import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from '@/services/apiClient';

const AUTH_STORAGE_KEY = '@chemlab/auth_session_v1';

export interface AuthUser {
  userId: string;
  email: string;
  displayName: string;
}

interface TokenApiResponse {
  access_token: string;
  refresh_token: string;
  user_id: string;
  email: string;
  display_name: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  syncProgressToBackend: (payload: {
    completedChapters: string[];
    bookmarks: string[];
    recentChapters: string[];
    recentFormulas: string[];
  }) => Promise<{
    completed_chapters: string[];
    bookmarks: string[];
    recent_chapters: string[];
    recent_formulas: string[];
  } | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline'>('idle');

  useEffect(() => {
    AsyncStorage.getItem(AUTH_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed?.user && parsed?.accessToken) {
          setUser(parsed.user);
          setAccessToken(parsed.accessToken);
          setRefreshToken(parsed.refreshToken ?? null);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const persistSession = useCallback(
    async (u: AuthUser | null, at: string | null, rt: string | null) => {
      setUser(u);
      setAccessToken(at);
      setRefreshToken(rt);
      if (u && at) {
        await AsyncStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ user: u, accessToken: at, refreshToken: rt })
        ).catch(() => {});
      } else {
        await AsyncStorage.removeItem(AUTH_STORAGE_KEY).catch(() => {});
      }
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<TokenApiResponse>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      await persistSession(
        { userId: res.user_id, email: res.email, displayName: res.display_name },
        res.access_token,
        res.refresh_token
      );
    },
    [persistSession]
  );

  const register = useCallback(
    async (email: string, password: string, displayName: string) => {
      const res = await apiRequest<TokenApiResponse>('/api/auth/register', {
        method: 'POST',
        body: { email, password, display_name: displayName },
      });
      await persistSession(
        { userId: res.user_id, email: res.email, displayName: res.display_name },
        res.access_token,
        res.refresh_token
      );
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    if (refreshToken) {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        body: { refresh_token: refreshToken },
      }).catch(() => {});
    }
    await persistSession(null, null, null);
    setSyncStatus('idle');
  }, [refreshToken, persistSession]);

  const syncProgressToBackend = useCallback(
    async (payload: {
      completedChapters: string[];
      bookmarks: string[];
      recentChapters: string[];
      recentFormulas: string[];
    }) => {
      if (!accessToken) return null;
      setSyncStatus('syncing');
      try {
        const res = await apiRequest<{
          completed_chapters: string[];
          bookmarks: string[];
          recent_chapters: string[];
          recent_formulas: string[];
        }>('/api/sync/state', {
          method: 'POST',
          token: accessToken,
          body: {
            completed_chapters: payload.completedChapters,
            bookmarks: payload.bookmarks,
            recent_chapters: payload.recentChapters,
            recent_formulas: payload.recentFormulas,
          },
        });
        setSyncStatus('synced');
        return res;
      } catch {
        setSyncStatus('offline');
        return null;
      }
    },
    [accessToken]
  );

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isLoading,
      syncStatus,
      login,
      register,
      logout,
      syncProgressToBackend,
    }),
    [user, accessToken, isLoading, syncStatus, login, register, logout, syncProgressToBackend]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
