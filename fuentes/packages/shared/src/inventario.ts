import { z } from 'zod';

export const RegistrarMovimientoInventario = z.object({
  sucursalId: z.number().int().positive(),
  libroId: z.number().int().positive(),
  tipoMovimiento: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE', 'TRASLADO']),
  cantidad: z.number().int().positive(),
  ejemplarId: z.number().int().positive().optional(),
  observacion: z.string().max(250).optional(),
  sucursalDestinoId: z.number().int().positive().optional(),
});

export type RegistrarMovimientoInventario = z.infer<
  typeof RegistrarMovimientoInventario
>;

export const EsquemaMovimientoInventarioRegistrado = z.object({
  movimiento_id: z.number().int().positive(),
  cantidad_disponible: z.number().int().nonnegative(),
});

export type MovimientoInventarioRegistrado = z.infer<
  typeof EsquemaMovimientoInventarioRegistrado
>;