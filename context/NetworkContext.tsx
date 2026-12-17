import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Network from 'expo-network';
import { getApiBaseUrl } from '@/services/apiClient';

interface NetworkContextValue {
  isConnected: boolean;
  isInternetReachable: boolean;
  isOffline: boolean;
  backendReady: boolean;
  refreshNetwork: () => Promise<void>;
}

const NetworkContext = createContext<NetworkContextValue>({
  isConnected: true,
  isInternetReachable: true,
  isOffline: false,
  backendReady: false,
  refreshNetwork: async () => {},
});

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(true);
  const [isInternetReachable, setIsInternetReachable] = useState(true);
  const [backendReady, setBackendReady] = useState(false);
  const warmupStartedRef = useRef(false);

  const pingBackendWarmup = useCallback(async () => {
    if (warmupStartedRef.current) return;
    warmupStartedRef.current = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/health`, {
        method: 'GET',
        signal: controller.signal,
      });
      if (res.ok) {
        setBackendReady(true);
      }
    } catch {
      // Silent background warm-up; never block UI
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const refreshNetwork = useCallback(async () => {
    if (Platform.OS === 'web') {
      const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
      setIsConnected(online);
      setIsInternetReachable(online);
      if (online && !backendReady) {
        pingBackendWarmup();
      }
      return;
    }
    try {
      const state = await Network.getNetworkStateAsync();
      const connected = state.isConnected ?? true;
      const reachable = state.isInternetReachable ?? connected;
      setIsConnected(connected);
      setIsInternetReachable(reachable);
      if (connected && reachable && !backendReady) {
        pingBackendWarmup();
      }
    } catch {
      // Assume connected if network API unavailable
    }
  }, [backendReady, pingBackendWarmup]);

  useEffect(() => {
    refreshNetwork();

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const onOnline = () => refreshNetwork();
      const onOffline = () => {
        setIsConnected(false);
        setIsInternetReachable(false);
      };
      window.addEventListener('online', onOnline);
      window.addEventListener('offline', onOffline);
      return () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
      };
    }

    let sub: { remove?: () => void } | undefined;
    if (typeof Network.addNetworkStateListener === 'function') {
      sub = Network.addNetworkStateListener((state) => {
        const connected = state.isConnected ?? true;
        const reachable = state.isInternetReachable ?? connected;
        setIsConnected(connected);
        setIsInternetReachable(reachable);
        if (connected && reachable) {
          pingBackendWarmup();
        }
      });
    }

    const appSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && Platform.OS !== 'web') {
        refreshNetwork();
      }
    });

    return () => {
      sub?.remove?.();
      appSub.remove();
    };
  }, [refreshNetwork, pingBackendWarmup]);

  const isOffline = !isConnected || !isInternetReachable;

  const value = useMemo(
    () => ({
      isConnected,
      isInternetReachable,
      isOffline,
      backendReady,
      refreshNetwork,
    }),
    [isConnected, isInternetReachable, isOffline, backendReady, refreshNetwork]
  );

  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export function useNetworkStatus(): NetworkContextValue {
  return useContext(NetworkContext);
}
