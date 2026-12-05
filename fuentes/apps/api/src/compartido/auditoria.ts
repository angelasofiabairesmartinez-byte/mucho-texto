import { prisma } from './db.js';
import { ErrorApp } from './errores.js';

export type AccionAuditoria =
  | 'INSERT'
  | 'UPDATE'
  | 'DELETE'
  | 'LOGIN'
  | 'LOGOUT';

export type DatosAuditoria = {
  usuarioId?: number | null;
  accion: AccionAuditoria;
  tablaAfectada: string;
  registroId?: string | null;
  detalle?: string | null;
};

type FilaAuditoria = {
  auditoria_id: number;
};

export async function registrarAuditoria(
  datos: DatosAuditoria,
): Promise<number> {
  const filas = await prisma.$queryRaw<FilaAuditoria[]>`
    EXEC dbo.sp_registrar_auditoria
      @usuario_id = ${datos.usuarioId ?? null},
      @accion = ${datos.accion},
      @tabla_afectada = ${datos.tablaAfectada},
      @registro_id = ${datos.registroId ?? null},
      @detalle = ${datos.detalle ?? null};
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'AUDITORIA_SIN_RESULTADO',
      'El procedimiento no devolvió el identificador de auditoría',
    );
  }

  return Number(fila.auditoria_id);
}