// src/stores/authStore.ts
// Estado de autenticación de la app.
//
// Persistencia:
// - AsyncStorage guarda SOLO `user` e `isAuthenticated` (partialize).
// - Los tokens viven en SecureStore (tokenService) y el accessToken se
//   mantiene en memoria para las peticiones. NUNCA se persisten aquí.
//
// authApi no conoce el store: registramos `logout` con setUnauthorizedHandler
// para que una sesión expirada cierre la app autenticada sin import circular.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { setUnauthorizedHandler } from '../services/authApi';
import {
  getAuthErrorMessage,
  login as loginRequest,
  refreshTokens as refreshTokensRequest,
  register as registerRequest,
} from '../services/authService';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from '../services/tokenService';
import type {
  AuthUser,
  LoginCredentials,
  RegisterData,
} from '../types/auth';

// ============================================================
// TIPOS
// ============================================================

interface AuthStore {
  user: AuthUser | null;
  // Solo en memoria: nunca entra en la persistencia.
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isBootstrapping: boolean;
  error: string | null;

  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<void>;
  clearError: () => void;
  bootstrap: () => Promise<void>;
}

// ============================================================
// STORE
// ============================================================

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      isBootstrapping: true,
      error: null,

      // ── LOGIN ──────────────────────────────────────────────
      login: async (credentials) => {
        set({ isLoading: true, error: null });

        try {
          const { user, tokens } = await loginRequest(credentials);
          await saveTokens(tokens);

          set({
            user,
            accessToken: tokens.accessToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const message = getAuthErrorMessage(error);
          set({ isLoading: false, error: message });
          // Relanzamos para que la pantalla pueda mostrar el error.
          throw new Error(message);
        }
      },

      // ── REGISTRO (simulado) ────────────────────────────────
      register: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const user = await registerRequest(data);
          set({ isLoading: false });
          // Sin tokens: el registro es simulado y el login va aparte.
          return user;
        } catch (error) {
          const message = getAuthErrorMessage(error);
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },

      // ── LOGOUT ─────────────────────────────────────────────
      logout: async () => {
        try {
          await clearTokens();
        } finally {
          // Aunque SecureStore falle, la sesión local se cierra igual.
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      // ── REFRESH MANUAL ─────────────────────────────────────
      refreshTokens: async () => {
        try {
          const storedRefreshToken = await getRefreshToken();
          if (!storedRefreshToken) {
            throw new Error('No hay refresh token disponible');
          }

          const tokens = await refreshTokensRequest(storedRefreshToken);
          await saveTokens(tokens);

          set({
            accessToken: tokens.accessToken,
            isAuthenticated: true,
          });
        } catch {
          // Si el refresh falla, la sesión ya no es válida.
          await get().logout();
        }
      },

      clearError: () => set({ error: null }),

      // ── BOOTSTRAP ──────────────────────────────────────────
      // Al arrancar comprobamos que los tokens existan. Si la sesión
      // persistida dice "autenticado" pero SecureStore está vacío, se
      // cierra la sesión para no quedar en un estado inconsistente.
      bootstrap: async () => {
        set({ isBootstrapping: true });

        try {
          const accessToken = await getAccessToken();

          if (!accessToken) {
            // Sin tokens en SecureStore no hay sesión posible.
            if (get().isAuthenticated) {
              await get().logout();
            } else {
              set({
                user: null,
                accessToken: null,
                isAuthenticated: false,
              });
            }
            return;
          }

          // Si falta el refresh token, la sesión está incompleta.
          const refreshToken = await getRefreshToken();
          if (!refreshToken) {
            await get().logout();
            return;
          }

          // Cargamos el access token en memoria para las peticiones.
          set({ accessToken, isAuthenticated: true });
        } finally {
          set({ isBootstrapping: false });
        }
      },
    }),
    {
      name: '@distribuidora/auth_v1',
      storage: createJSONStorage(() => AsyncStorage),
      // SOLO se persisten estos dos campos. accessToken, isLoading,
      // isBootstrapping y error quedan fuera de AsyncStorage.
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// ============================================================
// SESIÓN EXPIRADA
// ============================================================

// authApi avisa aquí cuando un 401 no se pudo refrescar. El handler cierra
// la sesión del store; al cambiar isAuthenticated, AuthGate muestra Login.
setUnauthorizedHandler(() => {
  void useAuthStore.getState().logout();
});
