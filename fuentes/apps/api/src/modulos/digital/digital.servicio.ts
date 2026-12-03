
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type {
  GuardarProgresoLectura,
  ProgresoLectura,
  RegistrarAudiolibro,
  AudiolibroRegistrado,
  RecursoDigitalRetirado,
} from '@muchotexto/shared';

export async function guardarProgresoLectura(
  clienteId: number,
  recursoDigitalId: number,
  datos: GuardarProgresoLectura
): Promise<ProgresoLectura> {
  const filas = await prisma.$queryRaw<ProgresoLectura[]>`
    EXEC dbo.sp_guardar_progreso_lectura
      @cliente_id = ${clienteId},
      @recurso_digital_id = ${recursoDigitalId},
      @posicion = ${datos.posicion}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'PROGRESO_SIN_RESULTADO',
      'El procedimiento no devolvio los datos del progreso'
    );
  }

  return fila;
}

export async function registrarAudiolibro(
  libroId: number,
  datos: RegistrarAudiolibro
): Promise<AudiolibroRegistrado> {
  const capitulosJson = datos.capitulos
    ? JSON.stringify(datos.capitulos)
    : null;

  const filas = await prisma.$queryRaw<AudiolibroRegistrado[]>`
    EXEC dbo.sp_registrar_audiolibro
      @libro_id = ${libroId},
      @ruta_archivo = ${datos.ruta_archivo},
      @duracion_segundos = ${datos.duracion_segundos},
      @generado_ia = ${datos.generado_ia},
      @voz_narracion = ${datos.voz_narracion ?? null},
      @capitulos = ${capitulosJson}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'AUDIOLIBRO_SIN_RESULTADO',
      'El procedimiento no devolvio los datos del audiolibro'
    );
  }

  return fila;
}

export async function retirarRecursoDigital(
  recursoDigitalId: number
): Promise<RecursoDigitalRetirado> {
  const filas = await prisma.$queryRaw<RecursoDigitalRetirado[]>`
    EXEC dbo.sp_retirar_recurso_digital
      @recurso_digital_id = ${recursoDigitalId}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'RETIRO_SIN_RESULTADO',
      'El procedimiento no devolvio los datos del recurso retirado'
    );
  }

  return fila;
}
