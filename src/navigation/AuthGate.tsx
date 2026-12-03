// src/navigation/AuthGate.tsx
// Decide qué navegación se muestra:
// - AuthNavigator (Login / Registro) cuando no hay sesión.
// - RootNavigator (tabs de la app) cuando hay sesión.
//
// Espera a que Zustand persist termine de rehidratar y a que el bootstrap
// compruebe SecureStore. Mientras tanto muestra un spinner centrado para
// evitar parpadeos entre Login y las tabs.

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuthStore } from '../stores/authStore';
import { COLORS } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { RootNavigator } from './RootNavigator';

export function AuthGate(): React.JSX.Element {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isBootstrapping = useAuthStore((state) => state.isBootstrapping);
  const bootstrap = useAuthStore((state) => state.bootstrap);
  const [hasHydrated, setHasHydrated] = useState<boolean>(
    useAuthStore.persist.hasHydrated(),
  );

  // Primero esperamos la rehidratación de AsyncStorage y luego validamos
  // los tokens de SecureStore con bootstrap().
  useEffect(() => {
    let isMounted = true;

    async function start(): Promise<void> {
      if (!useAuthStore.persist.hasHydrated()) {
        await new Promise<void>((resolve) => {
          const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
            unsubscribe();
            resolve();
          });
        });
      }

      if (!isMounted) return;

      setHasHydrated(true);

      try {
        await bootstrap();
      } catch {
        // Si SecureStore falla, no dejamos la app bloqueada en el spinner:
        // bootstrap ya cierra la sesión en su finally.
        useAuthStore.setState({ isBootstrapping: false });
      }
    }

    void start();

    return () => {
      isMounted = false;
    };
  }, [bootstrap]);

  const isReady = hasHydrated && !isBootstrapping;

  if (!isReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return isAuthenticated ? <RootNavigator /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
