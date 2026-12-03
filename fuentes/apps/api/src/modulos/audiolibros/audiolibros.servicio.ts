// Generación de audiolibros con IA (RF-20.3, RF-20.4).
// Cada capítulo se narra con Kokoro; los MP3 se unen en un solo archivo y
// se registra con dbo.sp_registrar_audiolibro (las posiciones de los
// capítulos quedan en segundos, para el reproductor de la pantalla 11).
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RUTA_ARCHIVOS_AUDIO, type GenerarAudiolibro, type TrabajoAudiolibro } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import { NOMBRE_VOZ, codificarMp3, narrar } from './voz.js';

// Carpeta donde se guardan los MP3 (no se sube al repo).
export const CARPETA_AUDIO = path.resolve(process.env.ALMACEN_DIR ?? path.join(process.cwd(), '../../../almacen'), 'audiolibros');

type Pedido = { capitulos: { titulo: string; texto: string }[]; reemplazar: boolean };

const trabajos = new Map<string, TrabajoAudiolibro>();
let cola: Promise<void> = Promise.resolve(); // uno a la vez: narrar usa mucho CPU

export function consultarTrabajo(trabajoId: string): TrabajoAudiolibro {
  const t = trabajos.get(trabajoId);
  if (!t) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El trabajo no existe o la API se reinició.');
  return t;
}

// Revisa antes de encolar, para avisar enseguida si no se puede.
export async function crearTrabajo(libroId: number, d: GenerarAudiolibro): Promise<string> {
  const libro = await prisma.$queryRaw<{ id: number }[]>`SELECT l.id FROM dbo.libro l WHERE l.id = ${libroId}`;
  if (libro.length === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El libro no existe.');

  const activo = await audioActivo(libroId);
  if (activo && !d.reemplazar) {
    throw new ErrorApp(409, 'YA_TIENE_AUDIO', 'El libro ya tiene un audiolibro activo. Marca "Reemplazar" para generar uno nuevo.');
  }

  const trabajoId = randomUUID();
  trabajos.set(trabajoId, {
    trabajo_id: trabajoId,
    libro_id: libroId,
    estado: 'EN_COLA',
    capitulo_actual: 0,
    total_capitulos: d.capitulos.length,
    porcentaje: 0,
    mensaje: null,
    resultado: null,
  });

  const pedido: Pedido = { capitulos: d.capitulos, reemplazar: d.reemplazar ?? false };
  cola = cola.then(() => generar(trabajoId, libroId, pedido)).catch(() => undefined);
  return trabajoId;
}

async function audioActivo(libroId: number) {
  const filas = await prisma.$queryRaw<{ id: number; ruta_archivo: string }[]>`
    SELECT r.id, r.ruta_archivo FROM dbo.recursodigital r
    WHERE r.libro_id = ${libroId} AND r.tipo = N'A' AND r.estado = 1`;
  return filas[0] ?? null;
}

async function generar(trabajoId: string, libroId: number, pedido: Pedido) {
  const t = trabajos.get(trabajoId)!;
  t.estado = 'GENERANDO';
  try {
    const partes: Int16Array[] = [];
    const capitulos: { numero: number; titulo: string; posicion_inicio: number }[] = [];
    let segundos = 0;
    let muestrasPorSegundo = 24_000;

    for (const [i, c] of pedido.capitulos.entries()) {
      t.capitulo_actual = i + 1;
      // Se lee el título antes del capítulo, como en un audiolibro.
      const audio = await narrar(`${c.titulo}.\n\n${c.texto}`);
      capitulos.push({ numero: i + 1, titulo: c.titulo, posicion_inicio: Math.floor(segundos) });
      partes.push(audio.pcm);
      muestrasPorSegundo = audio.muestrasPorSegundo;
      segundos += audio.pcm.length / audio.muestrasPorSegundo;
      t.porcentaje = Math.round(((i + 1) * 95) / pedido.capitulos.length);
    }

    await mkdir(CARPETA_AUDIO, { recursive: true });
    const archivo = `libro_${libroId}_${Date.now()}.mp3`;
    await writeFile(path.join(CARPETA_AUDIO, archivo), codificarMp3(partes, muestrasPorSegundo));
    const ruta = `${RUTA_ARCHIVOS_AUDIO}/${archivo}`;

    // Si se pidió reemplazar, el audiolibro anterior se retira justo antes de publicar el nuevo.
    const anterior = pedido.reemplazar ? await audioActivo(libroId) : null;
    if (anterior) await prisma.$queryRaw`EXEC dbo.sp_retirar_recurso_digital @recurso_digital_id = ${anterior.id}`;

    const duracion = Math.max(1, Math.round(segundos));
    const [fila] = await prisma.$queryRaw<{ recurso_digital_id: number; capitulos: number }[]>`
      EXEC dbo.sp_registrar_audiolibro
        @libro_id = ${libroId},
        @ruta_archivo = ${ruta},
        @duracion_segundos = ${duracion},
        @generado_ia = 1,
        @voz_narracion = ${`Kokoro · ${NOMBRE_VOZ}`},
        @capitulos = ${JSON.stringify(capitulos)}`;

    if (anterior?.ruta_archivo.startsWith(`${RUTA_ARCHIVOS_AUDIO}/`)) {
      await unlink(path.join(CARPETA_AUDIO, path.basename(anterior.ruta_archivo))).catch(() => undefined);
    }

    t.estado = 'LISTO';
    t.porcentaje = 100;
    t.resultado = { recurso_digital_id: fila!.recurso_digital_id, ruta_archivo: ruta, duracion_segundos: duracion, capitulos: fila!.capitulos };
  } catch (e) {
    t.estado = 'ERROR';
    // Los SP lanzan su mensaje en español dentro del error del adaptador.
    const sql = (e as { meta?: { driverAdapterError?: { cause?: { message?: string } } } })?.meta?.driverAdapterError?.cause?.message;
    t.mensaje = sql ?? (e instanceof Error ? e.message : 'No se pudo generar el audiolibro.');
  }
}
