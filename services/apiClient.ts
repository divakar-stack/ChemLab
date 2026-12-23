import { Platform } from 'react-native';
import Constants from 'expo-constants';

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, message: string, code = 'request_failed') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getConfiguredApiUrl(): string | null {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const extraUrl =
    typeof Constants.expoConfig?.extra?.apiUrl === 'string'
      ? Constants.expoConfig.extra.apiUrl.trim()
      : '';
  if (extraUrl) return extraUrl.replace(/\/+$/, '');
  return null;
}

export function isProductionApiConfigured(): boolean {
  const url = getConfiguredApiUrl();
  if (!url) return false;
  return !/^(https?:\/\/)?(localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(
    url
  );
}

export function getApiBaseUrl(): string {
  const configured = getConfiguredApiUrl();
  if (configured) return configured;
  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    throw new ApiError(
      0,
      'Production API URL is not configured. Set EXPO_PUBLIC_API_URL to your deployed backend URL.',
      'not_configured'
    );
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
}

function getDiagnosticBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/\/[^/@]+@/, '//[redacted]@').replace(/[?#].*$/, '');
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, token, timeoutMs = 15000 } = options;
  const baseUrl = getApiBaseUrl();
  const requestUrl = `${baseUrl}${path}`;
  const isChemistryAIRequest = path === '/api/ai/chemistry';
  const startedAt = Date.now();
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (isChemistryAIRequest) {
    console.info(
      '[ChemLab API] request',
      JSON.stringify({
        base_url: getDiagnosticBaseUrl(baseUrl),
        endpoint_path: path,
        method,
      })
    );
  }

  const request = (async (): Promise<T> => {
    const res = await fetch(requestUrl, {
      method,
      headers,
      signal: controller.signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (isChemistryAIRequest) {
      console.info(
        '[ChemLab API] response',
        JSON.stringify({
          base_url: getDiagnosticBaseUrl(baseUrl),
          endpoint_path: path,
          http_status: res.status,
          duration_ms: Date.now() - startedAt,
        })
      );
    }

    const text = await res.text();
    let parsed: { detail?: string | { code?: string; message?: string } } = {};
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      if (res.ok) {
        throw new ApiError(res.status, 'The server returned an invalid response.', 'invalid_response');
      }
    }

    if (!res.ok) {
      const detail = parsed.detail;
      const message = typeof detail === 'string' ? detail : detail?.message;
      const code = typeof detail === 'object' && detail?.code ? detail.code : 'request_failed';
      throw new ApiError(res.status, message || `Request failed (${res.status})`, code);
    }
    return parsed as T;
  })();

  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new ApiError(0, 'The request timed out. Please try again.', 'timeout'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([request, timeout]);
  } catch (err) {
    if (isChemistryAIRequest) {
      console.warn(
        '[ChemLab API] failure',
        JSON.stringify({
          base_url: getDiagnosticBaseUrl(baseUrl),
          endpoint_path: path,
          http_status: err instanceof ApiError && err.status ? err.status : null,
          duration_ms: Date.now() - startedAt,
          error_type: err instanceof Error ? err.name : typeof err,
          error_code: err instanceof ApiError ? err.code : 'fetch_error',
        })
      );
    }
    if (err instanceof ApiError) throw err;
    if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
      throw new ApiError(0, 'The request timed out. Please try again.', 'timeout');
    }
    throw new ApiError(0, 'Could not connect to the ChemLab server.', 'network_error');
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}
