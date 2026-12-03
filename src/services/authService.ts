// src/services/authService.ts
// Llamadas de autenticación contra DummyJSON.
//
// Importante: login y refresh usan axios "puro" (no authApi) para no pasar
// por el interceptor y evitar bucles de refresco. authApi se usa solo para
// las peticiones que ya deben llevar Authorization: Bearer.

import axios from 'axios';

import { authApi } from './authApi';
import type {
  AuthResponse,
  AuthTokens,
  AuthUser,
  LoginCredentials,
  RegisterData,
} from '../types/auth';

const AUTH_BASE_URL = 'https://dummyjson.com';
const REQUEST_TIMEOUT_MS = 10_000;

// TTL del access token. Se puede bajar a 1 para probar el refresh automático.
export const ACCESS_TOKEN_TTL_MINUTES = 30;

// ============================================================
// DTO: forma exacta en la que responde DummyJSON
// ============================================================

interface DummyJsonAuthResponse {
  accessToken: string;
  refreshToken: string;
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

interface DummyJsonRefreshResponse {
  accessToken: string;
  refreshToken: string;
}

function toAuthUser(payload: DummyJsonAuthResponse): AuthUser {
  return {
    id: payload.id,
    username: payload.username,
    email: payload.email,
    firstName: payload.firstName,
    lastName: payload.lastName,
    image: payload.image,
  };
}

// ============================================================
// LOGIN
// ============================================================

export async function login(
  credentials: LoginCredentials,
): Promise<AuthResponse> {
  try {
    const { data } = await axios.post<DummyJsonAuthResponse>(
      `${AUTH_BASE_URL}/auth/login`,
      {
        username: credentials.username,
        password: credentials.password,
        expiresInMins: ACCESS_TOKEN_TTL_MINUTES,
      },
      {
        timeout: REQUEST_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json' },
      },
    );

    return {
      user: toAuthUser(data),
      tokens: {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      },
    };
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

// ============================================================
// REGISTRO (simulado)
// ============================================================

// DummyJSON no tiene un endpoint real de registro: los usuarios son de
// solo lectura y las credenciales están fijas. Para no romper el flujo de
// la app, simulamos la creación de la cuenta y devolvemos los datos del
// usuario SIN emitir tokens. El usuario debe iniciar sesión después.
export async function register(data: RegisterData): Promise<AuthUser> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  return {
    id: 0,
    username: data.username.trim(),
    email: data.email.trim(),
    firstName: data.username.trim(),
    lastName: '',
  };
}

// ============================================================
// REFRESH
// ============================================================

// Usa axios directo para evitar que el interceptor de authApi vuelva a
// intentar el refresh cuando el propio refresh responde 401.
export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  try {
    const { data } = await axios.post<DummyJsonRefreshResponse>(
      `${AUTH_BASE_URL}/auth/refresh`,
      {
        refreshToken,
        expiresInMins: ACCESS_TOKEN_TTL_MINUTES,
      },
      {
        timeout: REQUEST_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json' },
      },
    );

    return {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

// ============================================================
// PERFIL
// ============================================================

// Pasa por authApi para llevar el Bearer y aprovechar el refresh automático.
export async function getProfile(): Promise<AuthUser> {
  try {
    const { data } = await authApi.get<DummyJsonAuthResponse>('/auth/me');
    return toAuthUser(data);
  } catch (error) {
    throw new Error(getAuthErrorMessage(error));
  }
}

// ============================================================
// MENSAJES EN ESPAÑOL
// ============================================================

// Traduce errores de Axios a mensajes entendibles para el usuario.
// Nunca incluye tokens ni detalles internos de la petición.
export function getAuthErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message) return error.message;
    return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  }

  // Sin respuesta = no se pudo llegar al servidor.
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'La solicitud tardó demasiado. Revisa tu conexión e inténtalo de nuevo.';
    }
    return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
  }

  const status = error.response.status;

  if (status === 400 || status === 401) {
    return 'Usuario o contraseña incorrectos. Verifica tus datos.';
  }
  if (status === 403) {
    return 'No tienes permiso para realizar esta acción.';
  }
  if (status >= 500) {
    return 'El servidor presentó un error. Inténtalo de nuevo más tarde.';
  }

  return 'No se pudo completar la solicitud. Inténtalo de nuevo.';
}
