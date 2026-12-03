// src/schemas/authSchema.ts
// Schemas Zod de los formularios de autenticación.
// Igual que itemSchema, son la única fuente de verdad: los tipos del
// formulario se infieren de aquí para no quedar desincronizados.

import { z } from 'zod';

// ============================================================
// LOGIN
// ============================================================

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'El usuario debe tener al menos 2 caracteres'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// ============================================================
// REGISTRO (simulado)
// ============================================================

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(2, 'El usuario debe tener al menos 2 caracteres'),
    email: z
      .string()
      .trim()
      .min(1, 'El correo es obligatorio')
      .email('Ingresa un correo válido'),
    password: z
      .string()
      .min(6, 'La contraseña debe tener al menos 6 caracteres'),
    confirmPassword: z
      .string()
      .min(1, 'Confirma la contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
