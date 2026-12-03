// src/screens/LoginScreen.tsx
// Inicio de sesión con React Hook Form + Zod.
// La pantalla NO navega a mano: al autenticarse, AuthGate reemplaza el
// AuthNavigator por las tabs de la app automáticamente.

import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { AuthField } from '../components/AuthField';
import type { LoginNavigationProp } from '../navigation/authTypes';
import { loginSchema, type LoginFormData } from '../schemas/authSchema';
import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

const TEST_USERNAME = 'emilys';
const TEST_PASSWORD = 'emilyspass';

// ============================================================
// PANTALLA: LoginScreen
// ============================================================

export function LoginScreen(): React.JSX.Element {
  const navigation = useNavigation<LoginNavigationProp>();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const clearError = useAuthStore((state) => state.clearError);
  const mountedRef = useRef(true);

  // Mensaje del último intento fallido, para el banner de la pantalla.
  const [formError, setFormError] = useState<string | null>(null);
  // Si el usuario intentó entrar con una cuenta creada en el registro simulado,
  // mostramos una ayuda extra con la cuenta que sí existe en DummyJSON.
  const [showDemoHint, setShowDemoHint] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Al escribir de nuevo limpiamos el error anterior (local y del store).
  function clearDisplayedError(): void {
    if (formError) setFormError(null);
    if (showDemoHint) setShowDemoHint(false);
    clearError();
  }

  async function onSubmit(data: LoginFormData): Promise<void> {
    setFormError(null);
    setShowDemoHint(false);
    clearError();

    try {
      await login(data);
      // No navegamos: AuthGate detecta isAuthenticated y muestra las tabs.
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo iniciar sesión. Inténtalo de nuevo.';
      if (mountedRef.current) {
        setFormError(message);
        // Cualquier usuario que no sea la cuenta de prueba no existe en
        // DummyJSON: el registro de la app es solo una simulación.
        setShowDemoHint(data.username.trim().toLowerCase() !== TEST_USERNAME);
      }
    }
  }

  function fillTestCredentials(): void {
    setValue('username', TEST_USERNAME, { shouldValidate: true });
    setValue('password', TEST_PASSWORD, { shouldValidate: true });
    clearDisplayedError();
  }

  const isBusy = isSubmitting || isLoading;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.appName}>Distribuidora</Text>
          <Text style={styles.title}>Bienvenido de nuevo</Text>
          <Text style={styles.subtitle}>
            Inicia sesión para gestionar el catálogo y tu pedido.
          </Text>
        </View>

        <View style={styles.form}>
          <AuthField
            control={control}
            name="username"
            label="Usuario"
            errorMessage={errors.username?.message}
            placeholder="Ej. emilys"
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            onChangeText={clearDisplayedError}
          />

          <AuthField
            control={control}
            name="password"
            label="Contraseña"
            errorMessage={errors.password?.message}
            placeholder="Tu contraseña"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onChangeText={clearDisplayedError}
          />

          {formError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{formError}</Text>
            </View>
          ) : null}

          {showDemoHint ? (
            <View style={styles.demoHintBanner}>
              <Text style={styles.demoHintText}>
                Las cuentas creadas en el registro son simuladas: DummyJSON no
                las guarda. Para entrar usa {TEST_USERNAME} / {TEST_PASSWORD}.
              </Text>
            </View>
          ) : null}

          <Pressable
            style={[styles.button, isBusy && styles.buttonDisabled]}
            onPress={() => void handleSubmit(onSubmit)()}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityState={{ disabled: isBusy }}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color={COLORS.background} />
            ) : (
              <Text style={styles.buttonText}>Iniciar sesión</Text>
            )}
          </Pressable>

          <View style={styles.linkRow}>
            <Text style={styles.linkText}>¿No tienes cuenta?</Text>
            <Pressable
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="button"
              disabled={isBusy}
            >
              <Text style={styles.link}> Crear cuenta (demo)</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.demoCard}>
          <Text style={styles.demoTitle}>Credenciales de prueba</Text>
          <Text style={styles.demoText}>
            Usuario: {TEST_USERNAME} · Contraseña: {TEST_PASSWORD}
          </Text>
          <Pressable
            style={styles.demoButton}
            onPress={fillTestCredentials}
            accessibilityRole="button"
            disabled={isBusy}
          >
            <Text style={styles.demoButtonText}>Usar credenciales de prueba</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ============================================================
// ESTILOS
// ============================================================

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl,
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    gap: SPACING.xs,
  },
  appName: {
    ...TYPOGRAPHY.label,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: COLORS.accent,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  form: {
    gap: SPACING.md,
  },
  errorBanner: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  errorBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
  },
  demoHintBanner: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.warning,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  demoHintText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warning,
    lineHeight: 18,
  },
  button: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.background,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  link: {
    ...TYPOGRAPHY.body,
    color: COLORS.accent,
    fontWeight: '600',
  },
  demoCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  demoTitle: {
    ...TYPOGRAPHY.label,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  demoText: {
    ...TYPOGRAPHY.caption,
    lineHeight: 20,
  },
  demoButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  demoButtonText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.accent,
    fontWeight: '600',
  },
});
