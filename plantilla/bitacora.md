# Bitácora de rescate — Distribuidora de comida

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `__coleccion__`,
> `__texto__`, `__numero__` o `__categoria__`. Las líneas que empiezan con ">" no cuentan.

## Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

En TarjetaProducto.tsx el estilo fila tenía flexDirection en column. Por eso cada producto se veía apilado con el avatar arriba y los datos en medio y la estrella abajo. Lo cambié a row y ahora la inicial queda a la izquierda y la unidad con el precio en el centro y la estrella pegada a la derecha.

## Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

El keyExtractor de la lista de productos usaba el nombre. Dos productos pueden llamarse igual y la consola me avisaba de keys repetidas. Lo cambié para que use el id del producto porque la key tiene que ser única y estable y así la lista no mezcla filas al filtrar.

## Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

La pestaña Panel del jugador no aparecía en la barra de abajo. En AppTabs.tsx estaba importado PanelScreen pero faltaba registrar el Tab.Screen con el nombre Panel. Lo noté porque solo veía cuatro pestañas de la distribuidora y lo confirmé con pnpm type-check. Ya lo registré y quedó sin errores.

## Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

Al quitar un producto de favoritos desaparecían todos los demás. El toggle del store filtraba con x === id y eso deja solo ese id. Lo cambié a x !== id para devolver un arreglo nuevo con todos los ids menos el quitado. Así respeto la regla de Zustand de no mutar el estado.

## Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

useDetalle usaba siempre la misma queryKey para cualquier producto y la caché me devolvía el primero que abrí. Lo comprobé en la terminal de la API porque al abrir otro producto no llegaba ninguna petición nueva. Ahora la key incluye el id y cada detalle muestra su propia unidad y su precio.

## Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

El registro que creé fue cocacola con unidad botella y categoria granos y precio 2000. La API respondió 201.
## Misión 7

> ¿Por qué se perdían los favoritos al recargar?

El persist de favoritosStore guardaba la función limpiar en vez de los datos. Una función no se puede serializar en AsyncStorage y por eso al recargar con F5 se perdían los ids de mis productos favoritos. Cambié partialize para guardar solo los ids y ahora los favoritos sobreviven a la recarga.

## Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Después de node reto.mjs expirar la API respondió 401 a la petición de productos. La app pidió un refresh y recibió tokens nuevos pero no los guardaba porque faltaba saveTokens en api.ts. El reintento salía con el token viejo y terminaba mandándome al login. En la terminal de la API vi:

POST /productos → 401
POST /auth/refresh → 200 (refresh_ok)
POST /productos → 201 (creado)

## Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

El QueryClient de App.tsx tenía retry: false y por eso un error 500 dejaba la lista de productos en el mensaje de error hasta que yo tocaba Reintentar. Lo cambié a retry: 3 para que reintente solo. Junto con el refresh de tokens de la misión 8 la app aguantó los tokens de 15 segundos.