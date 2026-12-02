import type { ApiError } from '../../types/api';
import { APP_CONFIG } from './config';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Constructs a single-prefix URL:
 * VITE_API_BASE_URL ("/api") + relative endpointPath ("/appointments") => "/api/appointments"
 * Prevents accidental "/api/api/..." duplication.
 */
export function buildApiUrl(
  endpointPath: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const baseUrl = `${APP_CONFIG.apiBaseUrl}${normalizedPath}`;

  if (!query) {
    return baseUrl;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  return qs ? `${baseUrl}?${qs}` : baseUrl;
}

async function request<T>(endpointPath: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body, signal } = options;
  const url = buildApiUrl(endpointPath, query);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

    if (!response.ok) {
      let code = 'HTTP_ERROR';
      let message = `Request failed with status ${response.status}.`;
      let fieldErrors: Record<string, string[]> | undefined;

      try {
        const payload = (await response.json()) as {
          error?: { code?: string; message?: string; details?: Record<string, string[]> };
          message?: string;
        };
        if (payload.error?.code) code = payload.error.code;
        if (payload.error?.message) message = payload.error.message;
        else if (payload.message) message = payload.message;
        if (payload.error?.details) fieldErrors = payload.error.details;
      } catch {
        // Response body was not JSON; keep safe fallback message.
      }

      const apiError: ApiError = { status: response.status, code, message, fieldErrors };
      throw apiError;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'status' in err && 'code' in err) {
      throw err;
    }

    const networkError: ApiError = {
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the Flask API server. Check your connection or switch to mock mode.',
    };
    throw networkError;
  }
}

export const apiClient = {
  get: <T>(path: string, query?: RequestOptions['query'], signal?: AbortSignal) =>
    request<T>(path, { method: 'GET', query, signal }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
