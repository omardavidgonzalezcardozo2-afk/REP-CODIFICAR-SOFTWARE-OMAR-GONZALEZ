// src/components/AuthField.tsx
// Campo de texto para los formularios de autenticación.
// Reutiliza el patrón de FormField (Controller + TextInput + error inline)
// y agrega el botón de ojo para mostrar u ocultar la contraseña.
// No modifica FormField: es un componente adicional de la Semana 08.

import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

// ============================================================
// TIPOS
// ============================================================

interface AuthFieldProps<
  TFieldValues extends FieldValues,
  TContext,
  TTransformed,
> extends Omit<TextInputProps, 'value' | 'onBlur'> {
  control: Control<TFieldValues, TContext, TTransformed>;
  name: FieldPath<TFieldValues>;
  label: string;
  errorMessage?: string;
}

// ============================================================
// COMPONENTE
// ============================================================

export function AuthField<
  TFieldValues extends FieldValues,
  TContext = unknown,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  errorMessage,
  secureTextEntry,
  onChangeText,
  style,
  ...inputProps
}: AuthFieldProps<TFieldValues, TContext, TTransformed>): React.JSX.Element {
  const [isSecure, setIsSecure] = useState(secureTextEntry === true);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={styles.inputRow}>
            <TextInput
              {...inputProps}
              style={[
                styles.input,
                !!errorMessage && styles.inputError,
                secureTextEntry === true && styles.inputWithToggle,
                style,
              ]}
              value={value == null ? '' : String(value)}
              onChangeText={(text) => {
                onChange(text);
                onChangeText?.(text);
              }}
              onBlur={onBlur}
              secureTextEntry={isSecure}
              placeholderTextColor={COLORS.textMuted}
              autoCorrect={false}
            />

            {secureTextEntry === true ? (
              <Pressable
                style={styles.toggle}
                onPress={() => setIsSecure((current) => !current)}
                accessibilityRole="button"
                accessibilityLabel={
                  isSecure ? 'Mostrar contraseña' : 'Ocultar contraseña'
                }
                hitSlop={8}
              >
                <Ionicons
                  name={isSecure ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>
        )}
      />

      {/* Espacio reservado para que el layout no salte al mostrar errores. */}
      <Text style={styles.error}>{errorMessage ?? ''}</Text>
    </View>
  );
}

// ============================================================
// ESTILOS
// ============================================================

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs,
  },
  label: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  inputRow: {
    justifyContent: 'center',
  },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
  },
  inputWithToggle: {
    paddingRight: SPACING.xl + SPACING.sm,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  toggle: {
    position: 'absolute',
    right: SPACING.sm,
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  error: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    minHeight: 18,
  },
});
