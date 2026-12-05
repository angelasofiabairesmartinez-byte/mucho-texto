// Generación de audiolibros con IA (RF-20.3, RF-20.4).
// Cada capítulo se narra con Kokoro; los MP3 se unen en un solo archivo y
// se registra con dbo.sp_registrar_audiolibro (las posiciones de los
// capítulos quedan en segundos, para el reproductor de la pantalla 11).
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RUTA_ARCHIVOS_AUDIO, nombreVoz, type Escucha, type MiBiblioteca, type GenerarAudiolibro, type PanelDigital, type TrabajoAudiolibro } from '@muchotexto/shared';
import { ALMACEN } from '../../compartido/almacen.js';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import { retirarRecursoDigital } from '../digital/digital.servicio.js';
import { codificarMp3, narrar } from './voz.js';

// Carpeta donde se guardan los MP3 (no se sube al repo).
export const CARPETA_AUDIO = path.join(ALMACEN, 'audiolibros');

type Pedido = { capitulos: { titulo: string; texto: string }[]; reemplazar: boolean; voz: string; velocidad: number };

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

  const pedido: Pedido = { capitulos: d.capitulos, reemplazar: d.reemplazar ?? false, voz: d.voz ?? 'ef_dora', velocidad: d.velocidad ?? 1 };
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
      const audio = await narrar(`${c.titulo}.\n\n${c.texto}`, pedido.voz, pedido.velocidad);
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
    if (anterior) await retirarRecursoDigital(anterior.id);

    const duracion = Math.max(1, Math.round(segundos));
    const [fila] = await prisma.$queryRaw<{ recurso_digital_id: number; capitulos: number }[]>`
      EXEC dbo.sp_registrar_audiolibro
        @libro_id = ${libroId},
        @ruta_archivo = ${ruta},
        @duracion_segundos = ${duracion},
        @generado_ia = 1,
        @voz_narracion = ${`Kokoro · ${nombreVoz(pedido.voz)} (${pedido.voz})`},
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

// RF-20.1 Libros con derechos digitales y el estado de su texto y audio · RF-20.6 Indicadores.
export async function panelDigital(): Promise<PanelDigital> {
  const filas = await prisma.$queryRaw<
    {
      libro_id: number; titulo: string; autores: string | null;
      texto_id: number | null; total_paginas: number | null; texto_estado: number | null;
      audio_id: number | null; duracion_segundos: number | null; generado_ia: number | null; voz_narracion: string | null; audio_estado: number | null;
      lectores: number;
    }[]
  >`
    SELECT v.libro_id, v.titulo, v.autores,
           t.id AS texto_id, t.total_paginas, t.estado AS texto_estado,
           a.id AS audio_id, a.duracion_segundos, a.generado_ia, a.voz_narracion, a.estado AS audio_estado,
           (SELECT COUNT(DISTINCT pl.cliente_id) FROM dbo.progresolectura pl
              INNER JOIN dbo.recursodigital r ON r.id = pl.recurso_digital_id
            WHERE r.libro_id = v.libro_id) AS lectores
    FROM dbo.vw_inventario_libros v
      LEFT JOIN dbo.recursodigital t ON t.libro_id = v.libro_id AND t.tipo = N'T'
      LEFT JOIN dbo.recursodigital a ON a.libro_id = v.libro_id AND a.tipo = N'A'
    WHERE v.permite_digital = 1
    ORDER BY v.titulo`;

  const [ind] = await prisma.$queryRaw<{ audiolibros: number; audiolibros_ia: number; clientes_con_progreso: number }[]>`
    SELECT (SELECT COUNT(*) FROM dbo.recursodigital r WHERE r.tipo = N'A' AND r.estado = 1) AS audiolibros,
           (SELECT COUNT(*) FROM dbo.recursodigital r WHERE r.tipo = N'A' AND r.estado = 1 AND r.generado_ia = 1) AS audiolibros_ia,
           (SELECT COUNT(DISTINCT pl.cliente_id) FROM dbo.progresolectura pl) AS clientes_con_progreso`;

  return {
    indicadores: {
      libros_con_derechos: filas.length,
      audiolibros: Number(ind?.audiolibros ?? 0),
      audiolibros_ia: Number(ind?.audiolibros_ia ?? 0),
      clientes_con_progreso: Number(ind?.clientes_con_progreso ?? 0),
    },
    libros: filas.map((f) => ({
      libro_id: f.libro_id,
      titulo: f.titulo,
      autores: f.autores,
      texto: f.texto_id ? { recurso_id: f.texto_id, total_paginas: f.total_paginas, activo: f.texto_estado === 1 } : null,
      audio: f.audio_id
        ? {
            recurso_id: f.audio_id,
            duracion_segundos: f.duracion_segundos,
            generado_ia: f.generado_ia === 1,
            voz_narracion: f.voz_narracion,
            activo: f.audio_estado === 1,
          }
        : null,
      lectores: Number(f.lectores),
    })),
  };
}

// Pantalla 11: datos del audiolibro y el segundo donde se quedó el cliente.
// RF-10.8 / RF-11: solo audiolibros activos de libros con permite_digital = 1.
export async function escucha(clienteId: number, recursoId: number): Promise<Escucha> {
  const [r] = await prisma.$queryRaw<
    { recurso_id: number; libro_id: number; titulo: string; autores: string | null; ruta_archivo: string;
      duracion_segundos: number | null; generado_ia: number; voz_narracion: string | null; posicion_actual: number | null }[]
  >`
    SELECT r.id AS recurso_id, r.libro_id, v.titulo, v.autores, r.ruta_archivo, r.duracion_segundos,
           r.generado_ia, r.voz_narracion, pl.posicion_actual
    FROM dbo.recursodigital r
      INNER JOIN dbo.vw_inventario_libros v ON v.libro_id = r.libro_id
      LEFT JOIN dbo.progresolectura pl ON pl.recurso_digital_id = r.id AND pl.cliente_id = ${clienteId}
    WHERE r.id = ${recursoId} AND r.tipo = N'A' AND r.estado = 1 AND v.permite_digital = 1`;
  if (!r) throw new ErrorApp(404, 'NO_DISPONIBLE', 'Este audiolibro no está disponible.');

  const capitulos = await prisma.$queryRaw<{ numero: number; titulo: string; posicion_inicio: number }[]>`
    SELECT c.numero, c.titulo, c.posicion_inicio FROM dbo.capitulorecurso c
    WHERE c.recurso_digital_id = ${recursoId}
    ORDER BY c.posicion_inicio`;

  return {
    recurso_id: r.recurso_id,
    libro_id: r.libro_id,
    titulo: r.titulo,
    autores: r.autores,
    ruta_archivo: r.ruta_archivo,
    duracion_segundos: r.duracion_segundos ?? 0,
    generado_ia: r.generado_ia === 1,
    voz_narracion: r.voz_narracion,
    capitulos: capitulos.map((c) => ({ numero: Number(c.numero), titulo: c.titulo, posicion_inicio: Number(c.posicion_inicio) })),
    posicion_actual: r.posicion_actual ?? 0,
  };
}

// Pantalla 09 · Mi biblioteca digital (contrato MiBiblioteca de shared/cuenta.ts).
// RF-09.1 a RF-09.6: lo que el cliente lee o escucha, su avance, notas y disponibles.
export async function misLibros(clienteId: number): Promise<MiBiblioteca> {
  const recursos = await prisma.$queryRaw<
    { recurso_id: number; libro_id: number; titulo: string; autores: string | null; tipo: 'T' | 'A';
      posicion_actual: number; total: number | null; porcentaje: number | string; fecha_ultima_lectura: Date | null }[]
  >`
    SELECT r.id AS recurso_id, r.libro_id, v.titulo, v.autores, r.tipo, pl.posicion_actual,
           CASE r.tipo WHEN N'T' THEN r.total_paginas ELSE r.duracion_segundos END AS total,
           pl.porcentaje, pl.fecha_ultima_lectura
    FROM dbo.progresolectura pl
      INNER JOIN dbo.recursodigital r ON r.id = pl.recurso_digital_id
      INNER JOIN dbo.vw_inventario_libros v ON v.libro_id = r.libro_id
    WHERE pl.cliente_id = ${clienteId} AND r.estado = 1
    ORDER BY pl.fecha_ultima_lectura DESC`;

  // Recursos activos que el cliente no ha abierto; los publicados más recientemente primero.
  const disponibles = await prisma.$queryRaw<
    { libro_id: number; titulo: string; autores: string | null; recurso_texto_id: number | null; recurso_audio_id: number | null }[]
  >`
    SELECT TOP 12 x.libro_id, x.titulo, x.autores, x.recurso_texto_id, x.recurso_audio_id
    FROM (
      SELECT v.libro_id, v.titulo, v.autores,
             MAX(CASE WHEN r.tipo = N'T' AND pl.id IS NULL THEN r.id END) AS recurso_texto_id,
             MAX(CASE WHEN r.tipo = N'A' AND pl.id IS NULL THEN r.id END) AS recurso_audio_id,
             MAX(r.fecha_publicacion) AS publicado
      FROM dbo.vw_inventario_libros v
        INNER JOIN dbo.recursodigital r ON r.libro_id = v.libro_id AND r.estado = 1
        LEFT JOIN dbo.progresolectura pl ON pl.recurso_digital_id = r.id AND pl.cliente_id = ${clienteId}
      WHERE v.permite_digital = 1
      GROUP BY v.libro_id, v.titulo, v.autores
    ) x
    WHERE x.recurso_texto_id IS NOT NULL OR x.recurso_audio_id IS NOT NULL
    ORDER BY x.publicado DESC, x.libro_id DESC`;

  const [notas] = await prisma.$queryRaw<{ subrayados: number; notas: number; libros: number }[]>`
    SELECT SUM(CASE WHEN n.tipo = N'S' THEN 1 ELSE 0 END) AS subrayados,
           SUM(CASE WHEN n.tipo = N'N' THEN 1 ELSE 0 END) AS notas,
           COUNT(DISTINCT CASE WHEN n.tipo <> N'M' THEN n.recurso_digital_id END) AS libros
    FROM dbo.notalectura n
    WHERE n.cliente_id = ${clienteId}`;

  return {
    recursos: recursos.map((r) => ({
      recurso_id: r.recurso_id,
      libro_id: r.libro_id,
      titulo: r.titulo,
      autores: r.autores,
      tipo: r.tipo,
      posicion_actual: Number(r.posicion_actual),
      total: Number(r.total ?? 0),
      porcentaje: Number(r.porcentaje),
      fecha_ultima_lectura: r.fecha_ultima_lectura ? new Date(r.fecha_ultima_lectura).toISOString().slice(0, 10) : null,
    })),
    disponibles,
    notas: { subrayados: Number(notas?.subrayados ?? 0), notas: Number(notas?.notas ?? 0), libros: Number(notas?.libros ?? 0) },
  };
}
