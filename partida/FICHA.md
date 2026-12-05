# 🚑 Ficha de rescate — Distribuidora de comida

> La startup de **Distribuidora de comida** presenta su app a inversionistas en 3.5 horas. El dev
> anterior renunció y dejó trampas por todo el código. QA ya reportó los síntomas. A rescatarla.

| Dato | Valor |
|---|---|
| Dominio | Distribuidora de comida (distribuidora-de-comida) |
| Entidad | `Producto` · colección `/productos` |
| Campos | `nombre`, `unidad` (texto), `precio` (número), `categoria` (granos / lacteos / carnes) |
| API | http://localhost:4261 |
| Usuario / contraseña | `capitan` / `rescate-bbdd` |

## 🐞 Reporte de QA

| # | Misión | Síntoma |
|:---:|---|---|
| 1 | [Tarjeta en forma](../misiones/01-tarjeta-en-forma.md) | Las tarjetas se ven apiladas: avatar arriba, datos en medio y estrella abajo. Deberían ir en una sola fila. |
| 2 | [Lista y buscador](../misiones/02-lista-y-buscador.md) | La consola del navegador avisa `Encountered two children with the same key`: hay dos registros con el mismo nombre. |
| 3 | [Rutas perdidas](../misiones/03-rutas-perdidas.md) | No aparece la pestaña 🎮 Panel del jugador: ¡tu marcador está escondido! |
| 4 | [Estrella rebelde](../misiones/04-estrella-rebelde.md) | Al quitar un favorito desaparecen todos los demás y queda solo ese. |
| 5 | [Datos frescos](../misiones/05-datos-frescos.md) | Abres un registro, vuelves y abres otro: el detalle sigue mostrando el primero. |
| 6 | [Formulario blindado](../misiones/06-formulario-blindado.md) | El formulario deja enviar campos vacíos y luego la API rechaza el registro. |
| 7 | [Memoria de favoritos](../misiones/07-memoria-de-favoritos.md) | Marcas favoritos, recargas la página (F5) y desaparecen todos. |
| 8 | [Sesión inmortal](../misiones/08-sesion-inmortal.md) | Tras `node reto.mjs expirar`, las peticiones fallan y al rato la app te devuelve al login. |
| 👾 | [Jefe final](../misiones/09-jefe-final.md) | Aún dormido. Se despierta con `node reto.mjs jefe`. |

## 🎮 Comandos (desde bootcamp/reto-final/)

```bash
node reto.mjs api          # API de tu dominio: déjala corriendo en su terminal
node reto.mjs verificar    # XP, insignias y qué falta
node reto.mjs pista 3      # siguiente pista de la misión 3 (-10, -20, -40 XP)
node reto.mjs expirar      # caduca tus tokens (misión 8)
node reto.mjs jefe         # despierta al jefe final
node reto.mjs informe      # entrega
```

La app corre con `pnpm web` dentro de `partida/`. Revisa tipos con `pnpm type-check`.
