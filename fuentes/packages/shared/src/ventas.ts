import { z } from 'zod';

// POST /api/ventas
// Contrato de dbo.sp_registrar_venta

export const RegistrarVenta = z.object({
  sucursalId: z.number().int().positive(),
  clienteId: z.number().int().positive().nullable().optional(),
  canal: z.enum(['T', 'L']).default('T'),
  detalle: z
    .array(
      z.object({
        libroId: z.number().int().positive(),
        cantidad: z.number().int().positive(),
        descuentoId: z.number().int().positive().nullable().optional(),
        impuestoId: z.number().int().positive().nullable().optional(),
      }),
    )
    .min(1, 'Agrega al menos un libro'),
  pagos: z
    .array(
      z.object({
        formaPagoId: z.number().int().positive(),
        monto: z.number().positive(),
        referencia: z.string().max(80).nullable().optional(),
      }),
    )
    .min(1, 'Agrega al menos un pago'),
});

export type RegistrarVenta = z.infer<typeof RegistrarVenta>;

export const EsquemaVentaRegistrada = z.object({
  factura_id: z.number().int().positive(),
  subtotal: z.number(),
  descuento_total: z.number(),
  impuesto_total: z.number(),
  total: z.number(),
});

export type VentaRegistrada = z.infer<typeof EsquemaVentaRegistrada>;
