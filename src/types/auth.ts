// src/types/auth.ts
// Modelos de autenticación de la distribuidora.
// Los tokens SOLO existen en memoria y en SecureStore (tokenService);
// nunca se persisten en AsyncStorage, MMKV ni se muestran en la UI.

// ============================================================
// TOKENS
// ============================================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// ============================================================
// USUARIO
// ============================================================

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

// ============================================================
// CREDENCIALES Y REGISTRO
// ============================================================

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

// ============================================================
// RESPUESTA DEL SERVIDOR
// ============================================================

// DummyJSON devuelve el usuario y los tokens en la misma respuesta.
export interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}
