import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { ApiError, apiRequest, RequestOptions } from '@/services/apiClient';

const HYBRID_CACHE_KEY = '@chemlab/hybrid_api_cache_v1';
const MAX_CACHE_ENTRIES = 40;

interface CacheEntry<T> {
  key: string;
  value: T;
  ts: number;
}

export class HybridApiError extends Error {
  offline: boolean;
  status: number;
  constructor(message: string, offline = false, status = 0) {
    super(message);
    this.offline = offline;
    this.status = status;
  }
}

export interface HybridRequestOptions extends RequestOptions {
  cacheKey?: string;
  onWakingUp?: (statusText: string) => void;
}

async function readCache<T>(cacheKey: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(HYBRID_CACHE_KEY);
    if (!raw) return null;
    const entries: CacheEntry<T>[] = JSON.parse(raw);
    const hit = entries.find((e) => e.key === cacheKey);
    return hit ? hit.value : null;
  } catch {
    return null;
  }
}

async function writeCache<T>(cacheKey: string, value: T): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(HYBRID_CACHE_KEY);
    const entries: CacheEntry<unknown>[] = raw ? JSON.parse(raw) : [];
    const next = [
      { key: cacheKey, value, ts: Date.now() },
      ...entries.filter((e) => e.key !== cacheKey),
    ].slice(0, MAX_CACHE_ENTRIES);
    await AsyncStorage.setItem(HYBRID_CACHE_KEY, JSON.stringify(next));
  } catch {
    // Ignore cache write errors
  }
}

export async function hybridApiRequest<T>(
  path: string,
  options: HybridRequestOptions = {}
): Promise<T> {
  const { cacheKey, onWakingUp, timeoutMs = 15000, ...reqOpts } = options;

  // 1. Check client-side LRU cache first if cacheKey provided
  if (cacheKey) {
    const cached = await readCache<T>(cacheKey);
    if (cached !== null) {
      return cached;
    }
  }

  // 2. Pre-flight offline check
  try {
    const net = await Network.getNetworkStateAsync();
    if (net.isConnected === false || net.isInternetReachable === false) {
      throw new HybridApiError(
        'Internet connection required for AI & live database features. Core tools still work offline.',
        true,
        0
      );
    }
  } catch (err) {
    if (err instanceof HybridApiError) throw err;
  }

  // 3. Execute with automatic 1-time cold-start retry
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await apiRequest<T>(path, { ...reqOpts, timeoutMs });
      if (cacheKey) {
        await writeCache(cacheKey, res);
      }
      return res;
    } catch (err) {
      const isTimeoutOrNet =
        err instanceof ApiError && err.status === 0;
      if (attempt === 0 && isTimeoutOrNet) {
        onWakingUp?.('Waking up chemistry server...');
        continue;
      }
      if (err instanceof ApiError) {
        throw new HybridApiError(
          err.status === 0
            ? 'Chemistry server is waking up or unreachable. Core offline tools remain available.'
            : err.message,
          false,
          err.status
        );
      }
      throw new HybridApiError(
        'Unable to reach chemistry server. Please try again shortly.',
        false,
        0
      );
    }
  }

  throw new HybridApiError('Request failed after retry.', false, 0);
}
