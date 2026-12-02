import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type {
  RegistrarVenta,
  VentaRegistrada,
} from '@muchotexto/shared';

type FilaVenta = {
  factura_id: number;
  subtotal: unknown;
  descuento_total: unknown;
  impuesto_total: unknown;
  total: unknown;
};

export async function registrarVenta(
  d: RegistrarVenta,
  empleadoId: number
): Promise<VentaRegistrada> {
  const detalleJson = JSON.stringify(
    d.detalle.map((item) => ({
      libro_id: item.libroId,
      cantidad: item.cantidad,
      descuento_id: item.descuentoId ?? null,
      impuesto_id: item.impuestoId ?? null,
    }))
  );

  const pagosJson = JSON.stringify(
    d.pagos.map((item) => ({
      forma_pago_id: item.formaPagoId,
      monto: item.monto,
      referencia: item.referencia ?? null,
    }))
  );

  const filas = await prisma.$queryRaw<FilaVenta[]>`
    EXEC dbo.sp_registrar_venta
      @empleado_id = ${empleadoId},
      @sucursal_id = ${d.sucursalId},
      @cliente_id = ${d.clienteId ?? null},
      @detalle = ${detalleJson},
      @pagos = ${pagosJson},
      @canal = ${d.canal}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'VENTA_SIN_RESULTADO',
      'El procedimiento no devolvió los datos de la venta registrada'
    );
  }

  const subtotal = Number(fila.subtotal);
  const descuentoTotal = Number(fila.descuento_total);
  const impuestoTotal = Number(fila.impuesto_total);
  const total = Number(fila.total);

  if (![subtotal, descuentoTotal, impuestoTotal, total].every(Number.isFinite)) {
    throw new ErrorApp(
      500,
      'VENTA_IMPORTES_INVALIDOS',
      'El procedimiento devolvió importes inválidos'
    );
  }

  return {
    factura_id: fila.factura_id,
    subtotal,
    descuento_total: descuentoTotal,
    impuesto_total: impuestoTotal,
    total,
  };
}
