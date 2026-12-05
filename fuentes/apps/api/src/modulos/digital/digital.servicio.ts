
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type {
  GuardarProgresoLectura,
  ProgresoLectura,
  RegistrarAudiolibro,
  AudiolibroRegistrado,
  RecursoDigitalRetirado,
} from '@muchotexto/shared';

// Guarda dónde va el lector (RF-09.3). Una fila por cliente y recurso:
// la primera vez la crea y después la actualiza, dentro de una transacción.
export async function guardarProgresoLectura(
  clienteId: number,
  recursoDigitalId: number,
  datos: GuardarProgresoLectura
): Promise<ProgresoLectura> {
  const posicion = datos.posicion;

  const [cliente] = await prisma.$queryRaw<{ id: number }[]>`SELECT c.id FROM dbo.cliente c WHERE c.id = ${clienteId}`;
  if (!cliente) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El cliente no existe.');

  const [recurso] = await prisma.$queryRaw<{ total: number | null }[]>`
    SELECT CASE r.tipo WHEN N'T' THEN r.total_paginas ELSE r.duracion_segundos END AS total
    FROM dbo.recursodigital r
    WHERE r.id = ${recursoDigitalId} AND r.estado = 1`;
  if (!recurso) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El recurso digital no existe o fue retirado.');
  if (posicion < 0 || (recurso.total !== null && posicion > recurso.total)) {
    throw new ErrorApp(400, 'POSICION_INVALIDA', 'La posición no es válida para este recurso.');
  }

  return prisma.$transaction(async (tx) => {
    // Bloquea la fila del progreso para que dos pestañas no creen dos filas
    const [actual] = await tx.$queryRaw<{ id: number }[]>`
      SELECT pl.id
      FROM dbo.progresolectura pl WITH (UPDLOCK, HOLDLOCK)
      WHERE pl.cliente_id = ${clienteId} AND pl.recurso_digital_id = ${recursoDigitalId}`;

    let progresoId: number;
    if (actual) {
      progresoId = actual.id;
      await tx.$executeRaw`
        UPDATE dbo.progresolectura
        SET posicion_actual = ${posicion},
            porcentaje = dbo.fn_calcular_porcentaje_progreso(${recursoDigitalId}, ${posicion}),
            fecha_ultima_lectura = GETDATE()
        WHERE id = ${progresoId}`;
    } else {
      const [nuevo] = await tx.$queryRaw<{ id: number }[]>`
        INSERT INTO dbo.progresolectura (cliente_id, recurso_digital_id, posicion_actual, porcentaje)
        OUTPUT INSERTED.id
        VALUES (${clienteId}, ${recursoDigitalId}, ${posicion}, dbo.fn_calcular_porcentaje_progreso(${recursoDigitalId}, ${posicion}))`;
      progresoId = nuevo!.id;
    }

    const [fila] = await tx.$queryRaw<{ porcentaje: unknown; capitulo_numero: number | null; capitulo_titulo: string | null }[]>`
      SELECT pl.porcentaje, cap.numero AS capitulo_numero, cap.titulo AS capitulo_titulo
      FROM dbo.progresolectura pl
        OUTER APPLY (SELECT TOP (1) cr.numero, cr.titulo
                     FROM dbo.capitulorecurso cr
                     WHERE cr.recurso_digital_id = pl.recurso_digital_id AND cr.posicion_inicio <= pl.posicion_actual
                     ORDER BY cr.posicion_inicio DESC) cap
      WHERE pl.id = ${progresoId}`;

    return {
      progreso_id: progresoId,
      posicion_actual: posicion,
      porcentaje: Number(fila!.porcentaje),
      capitulo_numero: fila!.capitulo_numero,
      capitulo_titulo: fila!.capitulo_titulo,
    };
  });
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

// Retira un libro digital del catálogo (RF-20.5): solo cambia su estado a 0;
// el progreso, las notas y los capítulos de los lectores se conservan.
export async function retirarRecursoDigital(
  recursoDigitalId: number
): Promise<RecursoDigitalRetirado> {
  const [recurso] = await prisma.$queryRaw<{ estado: number }[]>`
    SELECT r.estado FROM dbo.recursodigital r WHERE r.id = ${recursoDigitalId}`;
  if (!recurso) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El recurso digital no existe.');
  if (Number(recurso.estado) === 0) throw new ErrorApp(400, 'YA_RETIRADO', 'El recurso digital ya estaba retirado.');

  await prisma.$executeRaw`UPDATE dbo.recursodigital SET estado = 0 WHERE id = ${recursoDigitalId}`;

  const [fila] = await prisma.$queryRaw<RecursoDigitalRetirado[]>`
    SELECT r.id AS recurso_digital_id, r.libro_id, r.tipo,
           (SELECT COUNT(*) FROM dbo.progresolectura pl WHERE pl.recurso_digital_id = r.id) AS lectores_afectados
    FROM dbo.recursodigital r
    WHERE r.id = ${recursoDigitalId}`;
  return { ...fila!, lectores_afectados: Number(fila!.lectores_afectados) };
}
