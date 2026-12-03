
import { z } from 'zod';

// POST /api/compras/proveedor
// Contrato de dbo.sp_registrar_compra_proveedor

export const RegistrarCompraProveedor = z.object({
  proveedorId: z.number().int().positive(),
  sucursalId: z.number().int().positive(),
  numeroFactura: z.string().trim().max(40).optional(),
  detalle: z
    .array(
      z.object({
        libroId: z.number().int().positive(),
        cantidad: z.number().int().positive(),
        costoUnitario: z.number().positive(),
      }),
    )
    .min(1, 'Agrega al menos un libro'),
});

export type RegistrarCompraProveedor = z.infer<
  typeof RegistrarCompraProveedor
>;

export const EsquemaCompraProveedorRegistrada = z.object({
  compra_proveedor_id: z.number().int().positive(),
  total: z.number(),
});

export type CompraProveedorRegistrada = z.infer<
  typeof EsquemaCompraProveedorRegistrada
>;
