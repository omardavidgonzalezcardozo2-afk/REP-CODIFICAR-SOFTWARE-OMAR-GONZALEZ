// src/screens/RegisterScreen.tsx
// Registro SIMULADO con React Hook Form + Zod.
// DummyJSON no ofrece registro real: authService.register solo demora
// ~800 ms y devuelve los datos del usuario. No emite tokens, por eso
// después de crear la cuenta volvemos a Login para iniciar sesión.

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
import type { RegisterNavigationProp } from '../navigation/authTypes';
import {
  registerSchema,
  type RegisterFormData,
} from '../schemas/authSchema';
import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

// ============================================================
// PANTALLA: RegisterScreen
// ============================================================

export function RegisterScreen(): React.JSX.Element {
  const navigation = useNavigation<RegisterNavigationProp>();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const clearError = useAuthStore((state) => state.clearError);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Si el usuario edita después de un error, ocultamos el banner anterior.
  useEffect(() => {
    if (isDirty && formError) {
      setFormError(null);
      clearError();
    }
  }, [isDirty, formError, clearError]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;

      // Si el usuario sale antes de que termine la navegación diferida,
      // limpiamos el temporizador para no navegar desde una pantalla
      // desmontada.
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  async function onSubmit(data: RegisterFormData): Promise<void> {
    setFormError(null);
    setSuccessMessage(null);
    clearError();

    try {
      await register({
        username: data.username,
        email: data.email,
        password: data.password,
      });

      if (!mountedRef.current) return;

      setSuccessMessage(
        'Cuenta creada (simulada). DummyJSON no guarda usuarios reales: usa emilys / emilyspass en Login.',
      );

      // Pequeña pausa para que el usuario lea el mensaje y luego va a Login.
      redirectTimer.current = setTimeout(() => {
        navigation.replace('Login');
      }, 1200);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo crear la cuenta. Inténtalo de nuevo.';
      if (mountedRef.current) setFormError(message);
    }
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
          <Text style={styles.title}>Crea tu cuenta</Text>
          <Text style={styles.subtitle}>
            DummyJSON no permite crear cuentas reales: este registro es una
            simulación y no emite tokens. Para entrar en la app usa la cuenta de
            prueba.
          </Text>
        </View>

        <View style={styles.demoCard}>
          <Text style={styles.demoTitle}>Cuenta de prueba</Text>
          <Text style={styles.demoText}>
            Usuario: emilys · Contraseña: emilyspass
          </Text>
          <Text style={styles.demoHint}>
            Después de crear la cuenta te llevaremos a Login; toca “Usar
            credenciales de prueba” para entrar.
          </Text>
        </View>

        <View style={styles.form}>
          <AuthField
            control={control}
            name="username"
            label="Usuario"
            errorMessage={errors.username?.message}
            placeholder="Ej. distribuidor01"
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
          />

          <AuthField
            control={control}
            name="email"
            label="Correo electrónico"
            errorMessage={errors.email?.message}
            placeholder="correo@ejemplo.com"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />

          <AuthField
            control={control}
            name="password"
            label="Contraseña"
            errorMessage={errors.password?.message}
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
          />

          <AuthField
            control={control}
            name="confirmPassword"
            label="Confirmar contraseña"
            errorMessage={errors.confirmPassword?.message}
            placeholder="Repite tu contraseña"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
          />

          {successMessage ? (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>{successMessage}</Text>
            </View>
          ) : null}

          {formError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{formError}</Text>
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
              <Text style={styles.buttonText}>Simular registro</Text>
            )}
          </Pressable>

          <View style={styles.linkRow}>
            <Text style={styles.linkText}>¿Ya tienes cuenta?</Text>
            <Pressable
              onPress={() => navigation.replace('Login')}
              accessibilityRole="button"
              disabled={isBusy}
            >
              <Text style={styles.link}> Iniciar sesión</Text>
            </Pressable>
          </View>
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
  },
  header: {
    gap: SPACING.xs,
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
  demoCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.xs,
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
  demoHint: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  successBanner: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  successBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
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
});
