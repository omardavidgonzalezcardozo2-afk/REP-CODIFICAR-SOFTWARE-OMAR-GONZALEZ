# Semana 06 — Formularios con React Hook Form + Zod

Evolución de la app de la **distribuidora de alimentos** de la Semana 05.
Conserva la navegación Tab + Stack, el tema, el carrito ("Mi pedido"), las
traducciones al español, las imágenes, el pull-to-refresh y el catálogo desde
DummyJSON. Ahora los formularios usan **React Hook Form + Zod**, y se agregó
la edición de productos.

## 🎯 Qué cambió respecto a la Semana 05

| Semana 05 | Semana 06 |
|---|---|
| `CreateScreen` con `useState` y validación manual | `useForm` + `zodResolver` + errores inline |
| Sin schema de validación | `src/schemas/itemSchema.ts` (Zod, única fuente de verdad) |
| Tipos del formulario duplicados en `types/` | `ItemFormData = z.infer<typeof itemSchema>` |
| `TextInput` controlado a mano | `FormField` reutilizable con `Controller` |
| Chips de categoría con `useState` | `CategoryField` reutilizable con `Controller` |
| `Alert.alert` para errores (no funciona en web) | Banner de error en pantalla |
| Solo crear productos | Crear **y editar** (`EditScreen`, `useUpdateItem`) |
| `ItemFormData` no existía | `CreateItemPayload` y `UpdateItemPayload` se infieren del schema |
| Sin persistencia de ediciones | `Map<number, Item>` en `itemsApi.ts` (DummyJSON no guarda el PUT) |

Dependencias nuevas (versiones del curso): `react-hook-form@7.81.0`,
`zod@4.4.3`, `@hookform/resolvers@5.4.0`. Expo se actualizó de `58.0.25` a
`58.0.26` (mismo SDK 58) porque es el parche que recomiendan las herramientas
de Expo; no se bajó ninguna versión.

## 🧩 La regla de las tres capas

| Capa | Tecnología | Qué guarda |
|---|---|---|
| **Estado del servidor** | TanStack Query v5 | Catálogo, detalle, loading, error, caché, mutaciones |
| **Estado del cliente** | Zustand | "Mi pedido": productos que el usuario agregó |
| **Estado del formulario** | React Hook Form + Zod | Valores, errores, `isDirty`, `isSubmitting` |

Las tres capas están separadas: el hook de edición actualiza la caché de
TanStack Query, y es la pantalla `EditScreen` (no el hook) la que llama a
`updateItem` del store de Zustand.

## 🌐 API usada

- Base URL: `https://dummyjson.com` (variable `EXPO_PUBLIC_API_URL`)
- Lista: `GET /products/category/groceries?limit=30`
- Detalle: `GET /products/:id`
- Crear: `POST /products/add`
- Editar: `PUT /products/:id`

`itemsApi.ts` traduce nombres y descripciones al español, convierte precios a
COP (`COP_PER_USD = 400`), infiere categoría y unidad y resuelve la imagen.
DummyJSON **no persiste** ni el `POST` ni el `PUT`: por eso el caché se completa
con `setQueryData` al crear y las ediciones se guardan en un `Map` en memoria.

## 🗂️ Estructura de carpetas

```
src/
├── components/
│   ├── FormField.tsx       # NUEVO: TextInput + Controller + error inline
│   └── CategoryField.tsx   # NUEVO: chips de categoría + Controller + error
├── schemas/
│   └── itemSchema.ts       # NUEVO: Zod + ItemFormData / ItemFormInput
├── services/
│   ├── api.ts              # Instancia Axios + getApiErrorMessage
│   └── itemsApi.ts         # Endpoints + Map de ediciones + updateItem
├── hooks/
│   └── useItems.ts         # useItems, useItemById, useCreateItem, useUpdateItem
├── constants/
│   └── categories.ts       # CATEGORIES como tupla + ProductCategory
├── navigation/
│   ├── types.ts            # Incluye HomeEdit
│   └── RootNavigator.tsx   # Tab + Stack (lista, detalle, crear, editar)
├── screens/
│   ├── HomeScreen.tsx      # Catálogo + pull-to-refresh
│   ├── DetailScreen.tsx    # Detalle + guardar + editar
│   ├── CreateScreen.tsx    # MODIFICADO: RHF + Zod
│   ├── EditScreen.tsx      # NUEVO: RHF + Zod + reset
│   └── SavedScreen.tsx     # Mi pedido (Zustand)
├── stores/
│   └── cartStore.ts        # Carrito + updateItem
├── types/
│   ├── index.ts            # Item + payloads inferidos del schema
│   └── env.d.ts            # Tipado de EXPO_PUBLIC_API_URL
└── theme/
    └── index.ts            # Colores, tipografía y espaciados
```

## ▶️ Cómo ejecutar

```bash
pnpm install
pnpm start
```

- **Web local:** presiona `w` en el menú de Expo, o ejecuta `pnpm web`.
  Abre `http://localhost:8081`.
- **Celular con Expo Go:** escanea el QR con Expo Go (SDK 58, coincide con el
  proyecto). El celular y el computador deben estar en la misma red wifi.
  Si la red bloquea la conexión, usa `pnpm start --tunnel`.

Los errores de los formularios se muestran en un banner en pantalla, así que
funcionan igual en web y en móvil (no se usa `Alert.alert`).

## ✅ Checklist del instructor

- [x] Schema Zod en `src/schemas/itemSchema.ts` adaptado a la distribuidora
- [x] Al menos 2 campos y un numérico con `z.coerce.number()`
- [x] `ItemFormData = z.infer<typeof itemSchema>` (sin interfaz duplicada)
- [x] `FormField` genérico y reutilizable (`Controller` + `TextInput` + error)
- [x] `CategoryField` reutilizable con `Controller` y error de Zod
- [x] `CreateScreen` con `useForm` + `zodResolver` + `useCreateItem`
- [x] `onSuccess` del create navega atrás con `goBack()`
- [x] Errores inline bajo cada campo inválido al enviar
- [x] Botón deshabilitado y `ActivityIndicator` con `isSubmitting`/`isPending`
- [x] Todos los campos del dominio en ambos formularios
- [x] `EditScreen` con `defaultValues` y `reset` (`keepDirtyValues: true`)
- [x] `EditScreen` deshabilitado si `!isDirty || isSubmitting || isPending`
- [x] `useUpdateItem` con `setQueryData` en lista y detalle
- [x] Persistencia de ediciones con `Map<number, Item>`
- [x] `updateItem` en Zustand llamado desde `EditScreen`
- [x] Errores de mutación en pantalla (sin `Alert.alert`)
- [x] Sin `any`, sin `eslint-disable`, sin `register` y sin `useState` para validar
- [x] TypeScript estricto sin errores, web y Expo Go

## 🧠 Apuntes para estudiar

1. **`Controller` vs `register`**: `register` está pensado para inputs del DOM
   y devuelve props como `name`, `onChange` y `ref`. React Native no tiene DOM:
   `TextInput` usa `onChangeText` (un `string`, no un evento) y no acepta `ref`
   de la misma forma. `Controller` es el puente oficial: entrega `value`,
   `onChange`, `onBlur` y `name` ya adaptados, y funciona igual en nativo y web.
2. **¿Por qué `z.coerce.number()`?**: los `TextInput` siempre entregan texto.
   Con `z.number()` un precio `"3989"` fallaría por ser string. `z.coerce`
   convierte antes de validar, así que `"3989"` pasa a `3989` y `"abc"` produce
   el mensaje "El precio debe ser un número". El schema valida y transforma en
   un solo paso.
3. **¿Por qué `z.infer` y no una interfaz manual?**: si escribimos a mano la
   interfaz y luego cambiamos una regla del schema, los dos archivos se
   desincronizan y TypeScript no avisa. Con `ItemFormData = z.infer<typeof
   itemSchema>` el tipo siempre refleja las reglas vigentes. `z.input` describe
   lo que recibe el formulario (texto por `coerce`) y `z.infer` lo que sale
   validado (números).
4. **¿Por qué el `Map` de ediciones locales?**: DummyJSON responde al `PUT`
   con el producto original y no guarda nada. Si solo hiciéramos
   `invalidateQueries`, el refetch traería el precio viejo y la edición
   desaparecería. Al guardar cada edición en `Map<number, Item>` dentro de
   `itemsApi.ts` y aplicarla en `fetchItems`/`fetchItemById`, el cambio
   sobrevive a cualquier recarga de la lista o del detalle durante la sesión.

## Semana 07 — Persistencia local

El dominio sigue siendo una **distribuidora de comida**: el catálogo de
productos, "Mi pedido" y el PIN de acceso a bodega. La Semana 07 agrega una
tercera pestaña, **Ajustes**, y persistencia local sin cambiar el modelo `Item`
(`name`, `description`, `price`, `unit`, `category`, `stock`, `image`).

### Qué se guarda y dónde

| Almacenamiento | Qué guarda | Por qué |
|---|---|---|
| **MMKV** (`react-native-mmkv` v4, `createMMKV`) | Preferencias del catálogo: ordenar por nombre/precio/existencias, orden ascendente/descendente, modo compacto y productos por página (5/10/20) | Es síncrono y muy rápido; los hooks `useMMKVString` / `useMMKVBoolean` / `useMMKVNumber` actualizan la UI en tiempo real, sin botón de guardar |
| **AsyncStorage** | Respaldo del catálogo (`@distribuidora/items_cache_v1`) con los `Item` traídos de DummyJSON | Permite mostrar la lista cuando falla la red. TanStack Query sigue siendo la fuente de verdad en línea; AsyncStorage solo es el respaldo offline |
| **SecureStore** (`expo-secure-store`) | PIN de acceso de bodega (`warehouse_pin`) | Es un dato sensible: el PIN se guarda cifrado en Keychain/Keystore. **Nunca** se guarda en MMKV ni en AsyncStorage, y la app solo comprueba si existe o si coincide, sin mostrarlo |

La dependencia `react-native-nitro-modules` acompaña a MMKV v4 (motor Nitro).
Toda la lógica de almacenamiento vive en `src/storage/`, `src/hooks/` y
`src/stores/`; las pantallas solo consumen hooks.

### Archivos nuevos

```
src/
├── storage/
│   ├── mmkv.ts           # Instancia createMMKV({ id: 'app-storage' })
│   └── itemsCache.ts     # saveItemsCache / loadItemsCache / clearItemsCache
├── hooks/
│   ├── usePreferences.ts # Preferencias MMKV con defaults y setters tipados
│   └── useSecureCode.ts  # PIN en SecureStore (hasCode / save / verify / remove)
├── stores/
│   └── offlineStore.ts   # isFromCache para avisar que la lista viene del respaldo
└── screens/
    └── SettingsScreen.tsx # Pestaña "Ajustes": preferencias + seguridad
```

Modified: `src/hooks/useItems.ts` (fallback a caché dentro del `queryFn`),
`src/screens/HomeScreen.tsx` (orden, modo compacto, paginación "Ver más" y
banner offline), `src/navigation/types.ts`, `src/navigation/RootNavigator.tsx`,
`package.json` (script `tsc`), `.gitignore` y este README. Catálogo, detalle,
creación, edición, carrito, traducciones, imágenes y estilos de la Semana 06
quedan intactos.

### Build nativo y comprobación de tipos

```bash
pnpm install
pnpm exec tsc --noEmit   # o: pnpm tsc

pnpm expo run:android    # genera y abre android/ (ignorado por git)
pnpm expo run:ios        # genera y abre ios/ (ignorado por git)
```

MMKV/Nitro y SecureStore necesitan código nativo: **no funcionan en Expo Go**.
Por eso el build se hace con `pnpm expo run:android` o `pnpm expo run:ios`.

### Cómo probar offline

1. Con la app recién abierta y con internet, entra al catálogo: `fetchItems()`
   guarda la lista en AsyncStorage (`saveItemsCache`).
2. Activa el modo avión del dispositivo (o corta el wifi) y haz pull-to-refresh
   en el catálogo. `useItems` intenta la API, falla y lee `loadItemsCache()`.
3. Debe aparecer el banner **"⚠️ Sin red — mostrando datos guardados"** y la
   lista con los mismos productos. Si no hay caché, se mantiene el error de red.
4. En **Ajustes** cambia el orden, el modo compacto y los productos por página;
   comprueba que el catálogo reacciona al instante y que los valores siguen
   después de cerrar y reabrir la app.
5. En **Seguridad**, guarda un PIN de 4 o más dígitos, verifícalo con otro
   valor (debe decir "PIN incorrecto") y elimínalo. El PIN nunca se muestra.

## Semana 08 — Autenticación

La app de la **distribuidora de comida** ahora exige iniciar sesión antes de
entrar al catálogo. La autenticación usa **JWT** contra DummyJSON: un access
token de corta duración, un refresh token y un perfil de usuario. La pestaña
**Perfil** (nueva) muestra los datos del cliente distribuidor, el resumen de
"Mi pedido" y el cierre de sesión.

### Flujo de login / logout

1. `AuthGate` espera a que Zustand `persist` termine de rehidratar AsyncStorage
   y ejecuta `bootstrap()`. Mientras tanto muestra un spinner centrado (sin
   parpadeo entre Login y las tabs).
2. Si `isAuthenticated` es `false`, se renderiza `AuthNavigator`
   (Login / Registro). Si es `true`, se renderiza el `RootNavigator` de siempre.
3. **Login:** `LoginScreen` valida con React Hook Form + Zod y llama a
   `login()` del store. `authService.login()` hace `POST /auth/login` con
   `expiresInMins: ACCESS_TOKEN_TTL_MINUTES` (30 por defecto). Los tokens se
   guardan en SecureStore, el usuario y `isAuthenticated` quedan en el store y
   `AuthGate` cambia solo a las tabs (no hay navegación manual).
4. **Logout:** el botón "Cerrar sesión" de Perfil pide confirmación
   (`Alert.alert` en nativo, `window.confirm` en web), llama a `logout()` del
   store, borra los tokens de SecureStore y limpia el estado. `AuthGate` vuelve
   a mostrar Login.
5. **Sesión expirada:** si una petición autenticada recibe 401 y el refresh
   falla, `authApi` borra los tokens y llama al handler registrado por el
   store (`setUnauthorizedHandler`), que ejecuta el logout.

### Dónde se guarda cada cosa

| Almacenamiento | Qué guarda | Por qué |
|---|---|---|
| **SecureStore** (`expo-secure-store`) | `auth_access_token` y `auth_refresh_token` | Son credenciales sensibles: van cifradas en Keychain/Keystore. **Nunca** tocan AsyncStorage ni MMKV, y jamás se muestran en la UI ni en `console.log`. |
| **AsyncStorage** | `user` e `isAuthenticated` (`@distribuidora/auth_v1`) | Permiten rehidratar la sesión visual al abrir la app. El `partialize` del store excluye expresamente `accessToken`, `refreshToken`, `isLoading`, `isBootstrapping` y `error`. |
| **MMKV** | Preferencias del catálogo (Semana 07) | Sin cambios: orden, modo compacto y productos por página siguen en MMKV. |
| **SecureStore** (clave aparte) | `warehouse_pin` (Semana 07) | El PIN de bodega conserva su clave y su flujo; no se mezcla con los tokens. |

El access token también vive **en memoria** (`accessToken` del store) para
evitar leer SecureStore en cada render. Esa copia nunca se persiste.

**Web:** `expo-secure-store` no tiene implementación para navegador (su archivo
web está vacío). Para que la demo funcione en web, `tokenService` usa una caché
**solo en memoria** (`Map`) cuando `Platform.OS === 'web'`: los tokens nunca se
escriben en `localStorage`, AsyncStorage ni MMKV. La contraparte es que al
recargar la página la sesión web se cierra y hay que iniciar sesión de nuevo; en
Android/iOS los tokens siguen en SecureStore y la sesión persiste.

### Refresh automático

`authApi` es una instancia Axios separada (solo para llamadas autenticadas):

- **Request:** lee el access token de SecureStore y agrega
  `Authorization: Bearer <token>`.
- **Response 401:** marca la petición con `_retry`, lee el refresh token,
  llama a `authService.refreshTokens()` con **axios directo** (sin interceptor,
  para evitar bucles), guarda los tokens nuevos con `saveTokens()` y reintenta
  la petición **una sola vez**.
- **Sin refresh token o refresh fallido:** `clearTokens()` y
  `setUnauthorizedHandler()` (logout del store). `authApi` no importa el store;
  el store se registra con `setUnauthorizedHandler`, evitando el import circular.
- **Refrescos simultáneos:** si varias peticiones reciben 401 a la vez,
  comparten una única promesa de refresh. Las demás esperan el mismo resultado
  en lugar de lanzar varios refrescos.

Para probarlo, cambia `ACCESS_TOKEN_TTL_MINUTES` a `1` en
`src/services/authService.ts`, inicia sesión, espera un minuto y navega a
Perfil: la petición a `/auth/me` recibirá 401, refrescará el token y volverá a
funcionar sin que el usuario note nada.

### Credenciales de prueba

| Usuario | Contraseña |
|---|---|
| `emilys` | `emilyspass` |

La pantalla de Login tiene un botón **"Usar credenciales de prueba"** que las
rellena; los campos arrancan vacíos y la contraseña nunca se precarga sola.
Unas credenciales inválidas muestran un mensaje en español (HTTP 400 de
DummyJSON). El **registro es simulado** porque DummyJSON no tiene endpoint de
registro: `register()` espera ~800 ms, devuelve los datos del usuario sin
tokens y la pantalla vuelve a Login con el mensaje
"Cuenta creada (simulada). DummyJSON no guarda usuarios reales: usa emilys /
emilyspass en Login." Las cuentas creadas en el formulario **no existen** en
DummyJSON, por eso no sirven para autenticarse: para entrar usa siempre la
cuenta de prueba.

### Archivos nuevos

```
src/
├── types/
│   └── auth.ts               # AuthTokens, AuthUser, credenciales, AuthResponse
├── schemas/
│   └── authSchema.ts         # loginSchema + registerSchema (Zod)
├── services/
│   ├── tokenService.ts       # SecureStore: save/get/clear de tokens
│   ├── authService.ts        # login, registro simulado, refresh, perfil, errores
│   └── authApi.ts            # Axios autenticado + refresh automático y deduplicado
├── stores/
│   └── authStore.ts          # Zustand + persist parcial (user/isAuthenticated)
├── navigation/
│   ├── authTypes.ts          # AuthStackParamList y props de pantalla
│   ├── AuthNavigator.tsx     # Stack Login / Register
│   └── AuthGate.tsx          # Decide Login vs tabs tras hidratar y bootstrap
├── components/
│   └── AuthField.tsx         # Campo de auth con ojo para la contraseña
└── screens/
    ├── LoginScreen.tsx       # RHF + Zod + login del store
    ├── RegisterScreen.tsx    # RHF + Zod + confirmación de contraseña
    └── ProfileScreen.tsx     # Perfil, resumen del pedido y cerrar sesión
```

Modificados de forma aditiva: `App.tsx` (monta `<AuthGate />` dentro del
`NavigationContainer` existente), `src/navigation/types.ts` (ruta `Profile`),
`src/navigation/RootNavigator.tsx` (pestaña "Perfil" con ícono
`person` / `person-outline`) y este README. Catálogo, detalle,
crear/editar producto, carrito, preferencias MMKV, caché offline, PIN de
SecureStore y Ajustes de las semanas 06 y 07 quedan intactos. No se agregaron
dependencias: `axios`, `zustand`, `react-hook-form`, `zod`,
`@hookform/resolvers` y `expo-secure-store` ya estaban instalados.

