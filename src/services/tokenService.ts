// src/services/tokenService.ts
// Única capa que escribe y lee los tokens de autenticación.
//
// En Android/iOS se usa SecureStore (Keychain / Keystore): los tokens NUNCA
// se guardan en AsyncStorage ni en MMKV, ni se imprimen en consola o en la UI.
// Las claves son distintas de 'warehouse_pin' (PIN de bodega, Semana 07).
//
// En web `expo-secure-store` no existe (su implementación web está vacía).
// Para que la demo funcione en el navegador usamos una caché SOLO EN MEMORIA:
// se pierde al recargar la página y jamás toca localStorage, AsyncStorage ni
// MMKV. En nativo el almacenamiento seguro sigue siendo SecureStore.

import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import type { AuthTokens } from '../types/auth';

export const ACCESS_TOKEN_KEY = 'auth_access_token';
export const REFRESH_TOKEN_KEY = 'auth_refresh_token';

// Caché de sesión exclusiva de web. No es persistencia: vive en el módulo.
const webSessionTokens = new Map<string, string>();

function isWeb(): boolean {
  return Platform.OS === 'web';
}

async function setToken(key: string, value: string): Promise<void> {
  if (isWeb()) {
    webSessionTokens.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getToken(key: string): Promise<string | null> {
  if (isWeb()) {
    return webSessionTokens.get(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteToken(key: string): Promise<void> {
  if (isWeb()) {
    webSessionTokens.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

// ============================================================
// ESCRITURA / LECTURA / LIMPIEZA
// ============================================================

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await Promise.all([
    setToken(ACCESS_TOKEN_KEY, tokens.accessToken),
    setToken(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return getToken(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return getToken(REFRESH_TOKEN_KEY);
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    deleteToken(ACCESS_TOKEN_KEY),
    deleteToken(REFRESH_TOKEN_KEY),
  ]);
}
