# Bitácora de rescate — Distribuidora de comida

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `productos`,
> `unidad`, `precio` o `categoria`. Las líneas que empiezan con ">" no cuentan.

## Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

En la tarjeta de cada producto vi que `styles.fila` usaba `flexDirection: 'column'`, por eso el avatar quedaba arriba, los datos en medio (nombre, unidad, precio y categoria) y la estrella abajo. Cambié ese valor a `'row'` en `TarjetaProducto.tsx`; ahora todo se ve en una sola fila con la estrella a la derecha.

## Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

La consola avisaba «Encountered two children with the same key» porque `keyExtractor` usaba `item.nombre` y en la distribuidora hay productos de granos, lacteos y carnes con nombres repetidos. Cambié la key a `String(item.id)` en `ListaScreen.tsx`, así cada producto tiene una clave única y el buscador sigue filtrando por nombre.

## Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

En `AppTabs.tsx` vi que `PanelScreen` estaba importado pero no había ningún `<Tab.Screen name="Panel" ... />`, así que la pestaña 🎮 del marcador no aparecía en la barra inferior. La registré junto a Favoritos y Crear, y `pnpm type-check` confirmó que `Detalle` y sus tipos ya estaban bien. Ahora la barra muestra Productos, Favoritos, Nuevo y Panel, así puedo revisar el marcador mientras abro el detalle de cada producto y su precio.

## Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

Al quitar un favorito de un producto desaparecían los demás y quedaba solo ese, porque en `favoritosStore.ts` el `filter` usaba `x === id`. Lo cambié a `x !== id` y ahora la estrella conserva los otros productos marcados; los componentes ya leían el estado con el hook y selector de Zustand.

## Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

Abrí los detalles de los productos #2, #1 y #19 y todos compartían la misma `queryKey` `['productos','detalle']`, por eso la caché seguía mostrando el primero. Cambié `useDetalle` para usar `claves.detalle(id)` en `useProductos.ts`, y ahora cada producto muestra su propia unidad, precio y categoria.

## Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

El formulario dejaba enviar campos vacíos o con precio en texto porque `useForm` no tenía `resolver`; la API respondía 422. Añadí `resolver: zodResolver(esquemaProducto)` en `CrearScreen.tsx` y el `z.coerce.number` convirtió el precio a número. Creé el producto **cocacola**, unidad **botella**, precio **2000** y categoria **granos**; la API respondió 201.

## Misión 7

> ¿Por qué se perdían los favoritos al recargar?

Los productos marcados con estrella desaparecían al recargar porque `partialize` guardaba `limpiar` en vez de los ids, y una función no se serializa en AsyncStorage. En `favoritosStore.ts` cambié a `({ ids: state.ids })`; el `name` fijo y `createJSONStorage(() => AsyncStorage)` ya estaban bien, así que ahora sobreviven los favoritos.

## Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Tras ejecutar `node reto.mjs expirar`, la terminal mostró `POST /productos → 401`, después `POST /auth/refresh → 200 (refresh_ok)` y el reintento `POST /productos → 201 (creado)` con el token nuevo. Añadí `await saveTokens(nuevos)` en `api.ts` para que el interceptor de request leyera el access token renovado y la app no me sacara al login.

## Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

Para que la app resistiera la API hostil cambié `retry: false` por `retry: 3` en el `QueryClient` de `App.tsx`, así las consultas de productos y sus detalles reintentaron solas después de los errores 500. Además, el refresh de `api.ts` guardó los tokens nuevos y renovó la sesión de 15 s mientras abría productos y creaba registros, sin volver al login.
