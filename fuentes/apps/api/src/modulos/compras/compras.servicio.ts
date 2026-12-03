
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type {
  CompraProveedorRegistrada,
  RegistrarCompraProveedor,
} from '@muchotexto/shared';

export async function registrarCompraProveedor(
  d: RegistrarCompraProveedor,
  empleadoId: number
): Promise<CompraProveedorRegistrada> {
  const detalleJson = JSON.stringify(
    d.detalle.map((item) => ({
      libro_id: item.libroId,
      cantidad: item.cantidad,
      costo_unitario: item.costoUnitario,
    }))
  );

const filas = await prisma.$queryRaw<
  { compra_proveedor_id: number; total: unknown }[]
>`
    EXEC dbo.sp_registrar_compra_proveedor
      @proveedor_id = ${d.proveedorId},
      @empleado_id = ${empleadoId},
      @sucursal_id = ${d.sucursalId},
      @numero_factura = ${d.numeroFactura ?? null},
      @detalle = ${detalleJson}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'COMPRA_SIN_RESULTADO',
      'El procedimiento no devolvió los datos de la compra registrada'
    );
  }

  const total = Number(fila.total);

  if (!Number.isFinite(total)) {
    throw new ErrorApp(
      500,
      'COMPRA_TOTAL_INVALIDO',
      'El procedimiento devolvió un total inválido'
    );
  }

  return {
    compra_proveedor_id: fila.compra_proveedor_id,
    total,
  };
}
