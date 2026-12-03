import { z } from 'zod';

// POST /api/prestamos  (pantalla 14, RF-14.4)
// Debe coincidir con el contrato de dbo.sp_registrar_prestamo
export const RegistrarPrestamo = z.object({
  clienteId: z.number().int().positive('Selecciona un cliente'),
  ejemplares: z
    .array(z.number().int().positive())
    .min(1, 'Agrega al menos un ejemplar'),
});
export type RegistrarPrestamo = z.infer<typeof RegistrarPrestamo>;

export const EsquemaPrestamoRegistrado = z.object({
  prestamo_id: z.number().int().positive(),
  fecha_vencimiento: z.string(),
});

export type PrestamoRegistrado = z.infer<typeof EsquemaPrestamoRegistrado>;

// POST /api/devoluciones (pantalla 14)
// Debe coincidir con el contrato de dbo.sp_registrar_devolucion
export const RegistrarDevolucion = z.object({
  ejemplares: z
    .array(
      z.object({
        ejemplar_id: z.number().int().positive(),
        condicion_entrega: z.string().trim().min(1).max(40).optional(),
      })
    )
    .min(1, 'Agrega al menos un ejemplar'),
  observacion: z.string().max(200).nullable().optional(),
});

export type RegistrarDevolucion = z.infer<typeof RegistrarDevolucion>;

export const EsquemaDevolucionRegistrada = z.object({
  devolucion_id: z.number().int().positive(),
  multa_total: z.number().nonnegative(),
});

export type DevolucionRegistrada = z.infer<typeof EsquemaDevolucionRegistrada>;
