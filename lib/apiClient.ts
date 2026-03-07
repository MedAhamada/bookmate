/**
 * ==========================================
 * REST API CLIENT
 * ==========================================
 * Central HTTP client for the NestJS REST API.
 * Handles JWT storage, injection, and token refresh.
 */

import * as SecureStore from 'expo-secure-store';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';

const ACCESS_TOKEN_KEY = 'bookmate_access_token';
const REFRESH_TOKEN_KEY = 'bookmate_refresh_token';

// ─── Token storage ────────────────────────────────────────────────────────────

export const tokenStorage = {
  getAccessToken: () => SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string) =>
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token),
  removeAccessToken: () => SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),

  getRefreshToken: () => SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) =>
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token),
  removeRefreshToken: () => SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),

  clearAll: async () => {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};

// ─── API response shape ────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: {
    status: number;
    message: string;
    code?: string;
  } | null;
}

// ─── Token refresh ─────────────────────────────────────────────────────────────

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

const onRefreshed = (token: string | null) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const refreshAccessToken = async (): Promise<string | null> => {
  if (isRefreshing) {
    return new Promise((resolve) => {
      refreshSubscribers.push(resolve);
    });
  }

  isRefreshing = true;
  try {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) {
      onRefreshed(null);
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      await tokenStorage.clearAll();
      onRefreshed(null);
      return null;
    }

    const json: ApiResponse<{ access_token: string; refresh_token?: string }> =
      await response.json();
    if (!json.data) {
      await tokenStorage.clearAll();
      onRefreshed(null);
      return null;
    }

    await tokenStorage.setAccessToken(json.data.access_token);
    if (json.data.refresh_token) {
      await tokenStorage.setRefreshToken(json.data.refresh_token);
    }

    onRefreshed(json.data.access_token);
    return json.data.access_token;
  } catch {
    onRefreshed(null);
    return null;
  } finally {
    isRefreshing = false;
  }
};

// ─── Core fetch wrapper ────────────────────────────────────────────────────────

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: Record<string, unknown> | FormData;
  skipAuth?: boolean;
};

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { body, skipAuth = false, headers: extraHeaders, ...rest } = options;

  const buildHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {};

    if (!(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (!skipAuth) {
      const token = await tokenStorage.getAccessToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    return { ...headers, ...(extraHeaders as Record<string, string>) };
  };

  const doFetch = async (token?: string): Promise<Response> => {
    const headers: Record<string, string> = {};

    if (!(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (!skipAuth) {
      const t = token ?? (await tokenStorage.getAccessToken());
      if (t) headers['Authorization'] = `Bearer ${t}`;
    }

    Object.assign(headers, extraHeaders as Record<string, string>);

    return fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
      body:
        body instanceof FormData
          ? body
          : body !== undefined
            ? JSON.stringify(body)
            : undefined,
    });
  };

  try {
    let response = await doFetch();

    // Auto-refresh on 401
    if (response.status === 401 && !skipAuth) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        response = await doFetch(newToken);
      } else {
        return {
          data: null,
          error: {
            status: 401,
            message: 'Session expirée, veuillez vous reconnecter.',
          },
        };
      }
    }

    // Parse response
    let json: any;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      json = await response.json();
    } else {
      const text = await response.text();
      json = { data: null, error: { status: response.status, message: text } };
    }

    if (!response.ok) {
      return {
        data: null,
        error: {
          status: response.status,
          message: json?.error?.message ?? json?.message ?? 'Erreur inconnue',
          code: json?.error?.code,
        },
      };
    }

    return { data: json.data ?? null, error: null };
  } catch (err: any) {
    return {
      data: null,
      error: { status: 0, message: err?.message ?? 'Erreur réseau' },
    };
  }
}

// ─── HTTP helpers ──────────────────────────────────────────────────────────────

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),

  post: <T>(
    path: string,
    body?: Record<string, unknown> | FormData,
    options?: Omit<RequestOptions, 'body'>,
  ) => request<T>(path, { ...options, method: 'POST', body }),

  patch: <T>(
    path: string,
    body?: Record<string, unknown>,
    options?: Omit<RequestOptions, 'body'>,
  ) => request<T>(path, { ...options, method: 'PATCH', body }),

  delete: <T>(
    path: string,
    body?: Record<string, unknown>,
    options?: Omit<RequestOptions, 'body'>,
  ) => request<T>(path, { ...options, method: 'DELETE', body }),
};
