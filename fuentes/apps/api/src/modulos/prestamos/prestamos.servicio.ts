
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type { PrestamoRegistrado, RegistrarPrestamo } from '@muchotexto/shared';

type FilaPrestamo = {
  prestamo_id: number;
  fecha_vencimiento: Date | string;
};

export async function registrarPrestamo(
  d: RegistrarPrestamo,
  empleadoId: number
): Promise<PrestamoRegistrado> {
  const filas = await prisma.$queryRaw<FilaPrestamo[]>`
    EXEC dbo.sp_registrar_prestamo
      @cliente_id = ${d.clienteId},
      @empleado_id = ${empleadoId},
      @ejemplares = ${JSON.stringify(d.ejemplares)},
      @observacion = ${d.observacion ?? null}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'PRESTAMO_SIN_RESULTADO',
      'El procedimiento no devolvió los datos del préstamo registrado'
    );
  }

  return {
    prestamo_id: fila.prestamo_id,
    fecha_vencimiento:
      fila.fecha_vencimiento instanceof Date
        ? fila.fecha_vencimiento.toISOString()
        : fila.fecha_vencimiento,
  };
}

import type {
  DevolucionRegistrada,
  RegistrarDevolucion,
} from '@muchotexto/shared';

type FilaDevolucion = {
  devolucion_id: number;
  multa_total: number | string | { toString(): string };
};

export async function registrarDevolucion(
  d: RegistrarDevolucion,
  empleadoId: number
): Promise<DevolucionRegistrada> {
  const filas = await prisma.$queryRaw<FilaDevolucion[]>`
    EXEC dbo.sp_registrar_devolucion
      @empleado_id = ${empleadoId},
      @ejemplares = ${JSON.stringify(d.ejemplares)},
      @observacion = ${d.observacion ?? null}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'DEVOLUCION_SIN_RESULTADO',
      'El procedimiento no devolvió los datos de la devolución registrada'
    );
  }

  const multaTotal = Number(fila.multa_total);

  if (!Number.isFinite(multaTotal)) {
    throw new ErrorApp(
      500,
      'MULTA_INVALIDA',
      'El procedimiento devolvió un monto de multa inválido'
    );
  }

  return {
    devolucion_id: fila.devolucion_id,
    multa_total: multaTotal,
  };
}