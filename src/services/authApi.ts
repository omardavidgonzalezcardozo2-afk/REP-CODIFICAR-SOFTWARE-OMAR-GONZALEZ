// src/services/authApi.ts
// Instancia Axios SOLO para peticiones autenticadas.
// - Agrega Authorization: Bearer con el access token de SecureStore.
// - Ante un 401 intenta refrescar una única vez y reintenta la petición.
// - Deduplica el refresh: varias peticiones que fallan a la vez comparten
//   la misma promesa en lugar de lanzar varios refrescos.
// - No importa el store: expone setUnauthorizedHandler(fn) para evitar el
//   import circular y el store registra allí su logout.

import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { refreshTokens } from './authService';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './tokenService';

const AUTH_API_BASE_URL = 'https://dummyjson.com';

// Config extendida para marcar los reintentos y no caer en bucles.
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const authApi = axios.create({
  baseURL: AUTH_API_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ============================================================
// HANDLER DE SESIÓN EXPIRADA
// ============================================================

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

// El store registra aquí su logout. authApi NO importa el store.
export function setUnauthorizedHandler(handler: UnauthorizedHandler): void {
  unauthorizedHandler = handler;
}

// ============================================================
// REFRESH DEDUPLICADO
// ============================================================

// Si ya hay un refresh en curso, todas las peticiones esperan la misma promesa.
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const storedRefreshToken = await getRefreshToken();
  if (!storedRefreshToken) {
    throw new Error('No hay refresh token');
  }

  const tokens = await refreshTokens(storedRefreshToken);
  await saveTokens(tokens);
  return tokens.accessToken;
}

function getSharedRefreshPromise(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// ============================================================
// INTERCEPTOR DE REQUEST
// ============================================================

authApi.interceptors.request.use(async (config) => {
  const accessToken = await getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ============================================================
// INTERCEPTOR DE RESPONSE (401 -> refresh -> reintento único)
// ============================================================

authApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retry === true
    ) {
      return Promise.reject(error);
    }

    // Marcamos antes de refrescar para que un reintento fallido no repita.
    config._retry = true;

    try {
      const newAccessToken = await getSharedRefreshPromise();
      config.headers.Authorization = `Bearer ${newAccessToken}`;
      return await authApi.request(config);
    } catch {
      // Sin refresh token o refresh fallido: la sesión terminó.
      await clearTokens();
      unauthorizedHandler?.();
      return Promise.reject(error);
    }
  },
);
