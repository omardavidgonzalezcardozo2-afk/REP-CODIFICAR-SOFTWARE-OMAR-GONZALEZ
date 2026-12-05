import { z } from 'zod';
import { CATEGORIAS } from '../config';

export const esquemaProducto = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres'),
  unidad: z.string().trim().min(2, 'Obligatorio'),
  precio: z.coerce.number({ error: 'Debe ser un número' }).min(0, 'No puede ser negativo'),
  categoria: z.enum(CATEGORIAS, { error: 'Elige una opción' }),
});

/** Lo que escribe el formulario */
export type EntradaProducto = z.input<typeof esquemaProducto>;
/** Lo que sale validado */
export type SalidaProducto = z.output<typeof esquemaProducto>;
