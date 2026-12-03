// src/screens/ProfileScreen.tsx
// Perfil del cliente distribuidor autenticado.
// - Muestra el usuario persistido de inmediato y refresca con getProfile
//   (authApi) mediante TanStack Query.
// - Lee de forma SOLO LECTURA el carrito de la Semana 06.
// - Nunca muestra ni registra tokens.

import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getProfile } from '../services/authService';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import type { AuthUser } from '../types/auth';

export const PROFILE_QUERY_KEY = ['auth', 'profile'] as const;

// ============================================================
// SUB-COMPONENTE: StatCard
// ============================================================

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

function StatCard({ icon, label, value }: StatCardProps): React.JSX.Element {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={22} color={COLORS.accent} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ============================================================
// UTILIDADES
// ============================================================

function getFullName(user: AuthUser): string {
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  return fullName.length > 0 ? fullName : user.username;
}

function getInitial(user: AuthUser): string {
  const source = user.firstName || user.username;
  return source.charAt(0).toUpperCase();
}

// ============================================================
// PANTALLA: ProfileScreen
// ============================================================

export function ProfileScreen(): React.JSX.Element {
  const storedUser = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  // Solo lectura del pedido: cantidad de productos y total en COP.
  const cartItems = useCartStore((state) => state.items);
  const cartCount = cartItems.length;
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price, 0);

  const { data, isError, isFetching, refetch } = useQuery<AuthUser, Error>({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: getProfile,
    enabled: isAuthenticated && storedUser !== null,
    staleTime: 1000 * 60 * 5,
  });

  // Mientras carga (o si falla) usamos el usuario persistido del store.
  const user = data ?? storedUser;

  function handleLogout(): void {
    // En web, Alert.alert de React Native Web no muestra botones.
    // Usamos window.confirm para que el cierre de sesión funcione también ahí.
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || window.confirm('¿Seguro que quieres salir de tu cuenta?')) {
        void logout();
      }
      return;
    }

    Alert.alert(
      'Cerrar sesión',
      '¿Seguro que quieres salir de tu cuenta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: () => {
            void logout();
          },
        },
      ],
    );
  }

  function handleRetry(): void {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || window.confirm('¿Quieres reintentar la actualización del perfil?')) {
        void refetch();
      }
      return;
    }

    Alert.alert(
      'No se pudo actualizar el perfil',
      'Se muestran los datos guardados. ¿Quieres reintentar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Reintentar', onPress: () => void refetch() },
      ],
    );
  }

  if (!user) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Mi perfil</Text>
          <Text style={styles.screenSubtitle}>
            Cuenta de cliente distribuidor
          </Text>
        </View>

        {/* ── TARJETA DEL USUARIO ───────────────────────────── */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{getInitial(user)}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name}>{getFullName(user)}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Text style={styles.meta}>
              @{user.username} · ID {user.id}
            </Text>
          </View>

          {isFetching ? (
            <ActivityIndicator size="small" color={COLORS.accent} />
          ) : null}
        </View>

        {isError ? (
          <Pressable
            style={styles.warningBanner}
            onPress={handleRetry}
            accessibilityRole="button"
          >
            <Ionicons name="cloud-offline-outline" size={18} color={COLORS.warning} />
            <Text style={styles.warningText}>
              No se pudo actualizar el perfil. Toca para reintentar.
            </Text>
          </Pressable>
        ) : null}

        {/* ── RESUMEN DEL PEDIDO ────────────────────────────── */}
        <Text style={styles.sectionLabel}>Resumen del pedido</Text>
        <View style={styles.statsRow}>
          <StatCard
            icon="cube-outline"
            label="Productos"
            value={String(cartCount)}
          />
          <StatCard
            icon="cash-outline"
            label="Total del pedido"
            value={`$${cartTotal.toLocaleString('es-CO')}`}
          />
        </View>

        {/* ── DATOS DE LA CUENTA ────────────────────────────── */}
        <Text style={styles.sectionLabel}>Datos de la cuenta</Text>
        <View style={styles.accountCard}>
          <View style={styles.accountRow}>
            <Ionicons name="person-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.accountLabel}>Tipo de cuenta</Text>
            <Text style={styles.accountValue}>Cliente distribuidor</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.accountRow}>
            <Ionicons name="at-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.accountLabel}>Usuario</Text>
            <Text style={styles.accountValue}>{user.username}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.accountRow}>
            <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.accountLabel}>Correo</Text>
            <Text style={styles.accountValue} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
        </View>

        {/* ── CERRAR SESIÓN ─────────────────────────────────── */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutButtonPressed,
          ]}
          onPress={handleLogout}
          accessibilityRole="button"
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// ESTILOS
// ============================================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    gap: SPACING.xs,
  },
  screenTitle: {
    ...TYPOGRAPHY.h1,
  },
  screenSubtitle: {
    ...TYPOGRAPHY.caption,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    ...TYPOGRAPHY.h2,
    color: COLORS.background,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
    gap: SPACING.xs,
  },
  name: {
    ...TYPOGRAPHY.h3,
  },
  email: {
    ...TYPOGRAPHY.caption,
  },
  meta: {
    ...TYPOGRAPHY.label,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.warning,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
  },
  warningText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warning,
    flex: 1,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: SPACING.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  statValue: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
  },
  accountCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  accountLabel: {
    ...TYPOGRAPHY.caption,
    flex: 1,
  },
  accountValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    fontWeight: '600',
    maxWidth: '55%',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    marginTop: SPACING.md,
  },
  logoutButtonPressed: {
    opacity: 0.7,
  },
  logoutText: {
    ...TYPOGRAPHY.body,
    color: COLORS.error,
    fontWeight: '600',
  },
});
