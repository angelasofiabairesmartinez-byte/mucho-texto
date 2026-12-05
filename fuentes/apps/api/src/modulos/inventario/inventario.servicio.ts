import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type {
  RegistrarMovimientoInventario,
  MovimientoInventarioRegistrado,
} from '@muchotexto/shared';

type FilaMovimiento = {
  movimiento_id: number;
  cantidad_disponible: number;
};

export async function registrarMovimientoInventario(
  d: RegistrarMovimientoInventario,
  empleadoId: number
): Promise<MovimientoInventarioRegistrado> {
  const filas = await prisma.$queryRaw<FilaMovimiento[]>`
    EXEC dbo.sp_registrar_movimiento_inventario
      @sucursal_id = ${d.sucursalId},
      @libro_id = ${d.libroId},
      @empleado_id = ${empleadoId},
      @tipo_movimiento = ${d.tipoMovimiento},
      @cantidad = ${d.cantidad},
      @ejemplar_id = ${d.ejemplarId ?? null},
      @observacion = ${d.observacion ?? null},
      @sucursal_destino_id = ${d.sucursalDestinoId ?? null}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'MOVIMIENTO_SIN_RESULTADO',
      'El procedimiento no devolvió el movimiento registrado'
    );
  }

  return {
    movimiento_id: Number(fila.movimiento_id),
    cantidad_disponible: Number(fila.cantidad_disponible),
  };
}