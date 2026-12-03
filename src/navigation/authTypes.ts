// src/navigation/authTypes.ts
// Tipos del stack de autenticación de la Semana 08.
// Se mantienen separados de navigation/types.ts (que describe los tabs).

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// ============================================================
// STACK DE AUTENTICACIÓN
// ============================================================

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// ============================================================
// PROPS DE PANTALLA
// ============================================================

export type LoginScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Login'
>;

export type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

// Alias corto para useNavigation en las pantallas.
export type LoginNavigationProp = LoginScreenProps['navigation'];
export type RegisterNavigationProp = RegisterScreenProps['navigation'];
