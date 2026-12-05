# Informe de rescate — Distribuidora de comida

| Dato | Valor |
|---|---|
| Slug | distribuidora-de-comida |
| Entidad | Producto (/productos): unidad, precio, categoria |
| Inicio | 4/12/2026, 21:40:44 |
| Generado | 4/12/2026, 22:22:53 |
| XP / nivel | 1050 XP · 🏆 Leyenda de la demo |
| Insignias | 🧱 Maestro Flexbox, 📜 Domador de listas, 🧭 Navegante, 🐻 Oso de Zustand, 📡 Señal clara, 📝 Validador, 💾 Memoria de elefante, 🔐 Guardián de tokens, 👾 Cazajefes, 🎯 Francotirador, ⚡ Relámpago, 📓 Cronista |
| Jefe final | 5.9 min |
| Huella del código | 8edc20609cf3c9e9 |
| API | 66 peticiones · 1 registros creados · 9 refresh |
| Variantes | 00220001 |

## Misiones

| # | Misión | Superada | Pistas |
|:---:|---|---|:---:|
| 1 | Tarjeta en forma | ✅ 4/12/2026, 21:41:57 (min 1) | 0 |
| 2 | Lista y buscador | ✅ 4/12/2026, 21:42:06 (min 1) | 0 |
| 3 | Rutas perdidas | ✅ 4/12/2026, 21:42:26 (min 2) | 0 |
| 4 | Estrella rebelde | ✅ 4/12/2026, 21:42:35 (min 2) | 0 |
| 5 | Datos frescos | ✅ 4/12/2026, 21:55:50 (min 15) | 0 |
| 6 | Formulario blindado | ✅ 4/12/2026, 22:01:10 (min 20) | 0 |
| 7 | Memoria de favoritos | ✅ 4/12/2026, 21:56:08 (min 15) | 0 |
| 8 | Sesión inmortal | ✅ 4/12/2026, 22:01:10 (min 20) | 0 |
| 👾 | Jefe final: la API hostil | ✅ 4/12/2026, 22:07:25 (min 27) | 0 |

## Bitácora

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `productos`,
> `unidad`, `precio` o `categoria`. Las líneas que empiezan con ">" no cuentan.

### Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

En la tarjeta de cada producto vi que `styles.fila` usaba `flexDirection: 'column'`, por eso el avatar quedaba arriba, los datos en medio (nombre, unidad, precio y categoria) y la estrella abajo. Cambié ese valor a `'row'` en `TarjetaProducto.tsx`; ahora todo se ve en una sola fila con la estrella a la derecha.

### Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

La consola avisaba «Encountered two children with the same key» porque `keyExtractor` usaba `item.nombre` y en la distribuidora hay productos de granos, lacteos y carnes con nombres repetidos. Cambié la key a `String(item.id)` en `ListaScreen.tsx`, así cada producto tiene una clave única y el buscador sigue filtrando por nombre.

### Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

En `AppTabs.tsx` vi que `PanelScreen` estaba importado pero no había ningún `<Tab.Screen name="Panel" ... />`, así que la pestaña 🎮 del marcador no aparecía en la barra inferior. La registré junto a Favoritos y Crear, y `pnpm type-check` confirmó que `Detalle` y sus tipos ya estaban bien. Ahora la barra muestra Productos, Favoritos, Nuevo y Panel, así puedo revisar el marcador mientras abro el detalle de cada producto y su precio.

### Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

Al quitar un favorito de un producto desaparecían los demás y quedaba solo ese, porque en `favoritosStore.ts` el `filter` usaba `x === id`. Lo cambié a `x !== id` y ahora la estrella conserva los otros productos marcados; los componentes ya leían el estado con el hook y selector de Zustand.

### Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

Abrí los detalles de los productos #2, #1 y #19 y todos compartían la misma `queryKey` `['productos','detalle']`, por eso la caché seguía mostrando el primero. Cambié `useDetalle` para usar `claves.detalle(id)` en `useProductos.ts`, y ahora cada producto muestra su propia unidad, precio y categoria.

### Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

El formulario dejaba enviar campos vacíos o con precio en texto porque `useForm` no tenía `resolver`; la API respondía 422. Añadí `resolver: zodResolver(esquemaProducto)` en `CrearScreen.tsx` y el `z.coerce.number` convirtió el precio a número. Creé el producto **cocacola**, unidad **botella**, precio **2000** y categoria **granos**; la API respondió 201.

### Misión 7

> ¿Por qué se perdían los favoritos al recargar?

Los productos marcados con estrella desaparecían al recargar porque `partialize` guardaba `limpiar` en vez de los ids, y una función no se serializa en AsyncStorage. En `favoritosStore.ts` cambié a `({ ids: state.ids })`; el `name` fijo y `createJSONStorage(() => AsyncStorage)` ya estaban bien, así que ahora sobreviven los favoritos.

### Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Tras ejecutar `node reto.mjs expirar`, la terminal mostró `POST /productos → 401`, después `POST /auth/refresh → 200 (refresh_ok)` y el reintento `POST /productos → 201 (creado)` con el token nuevo. Añadí `await saveTokens(nuevos)` en `api.ts` para que el interceptor de request leyera el access token renovado y la app no me sacara al login.

### Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

Para que la app resistiera la API hostil cambié `retry: false` por `retry: 3` en el `QueryClient` de `App.tsx`, así las consultas de productos y sus detalles reintentaron solas después de los errores 500. Además, el refresh de `api.ts` guardó los tokens nuevos y renovó la sesión de 15 s mientras abría productos y creaba registros, sin volver al login.

Sello: 4b5d978414c46aecd7c5edd440fc2b0d
