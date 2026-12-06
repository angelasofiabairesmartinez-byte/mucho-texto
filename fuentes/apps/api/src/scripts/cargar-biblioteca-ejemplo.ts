// Carga el texto y genera el audiolibro (con Kokoro) de los libros digitales de ejemplo.
// La base trae los registros de recursodigital, pero los archivos viven en almacen/
// (no se suben al repositorio), así que cada integrante los genera una vez en su compu:
//
//   docker compose --profile ia up -d voz
//   pnpm --filter @muchotexto/api db:biblioteca-ejemplo
//
// Para cargar solo algunos libros, pasa sus números: ... db:biblioteca-ejemplo 21 29
//
// Se puede volver a correr: salta los libros que ya tienen su texto o su audio.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { RUTA_ARCHIVOS_AUDIO } from '@muchotexto/shared';
import { ALMACEN } from '../compartido/almacen.js';
import { prisma } from '../compartido/db.js';
import { CARPETA_AUDIO, consultarTrabajo, crearTrabajo } from '../modulos/audiolibros/audiolibros.servicio.js';
import { publicarTexto } from '../modulos/lectura/lectura.servicio.js';
import { LIBROS_EJEMPLO } from './datos/libros-ejemplo.js';

type Recurso = { tipo: 'T' | 'A'; ruta_archivo: string | null };

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

function textoListo(ruta: string | null) {
  return !!ruta?.startsWith('textos/') && existsSync(path.join(ALMACEN, 'textos', path.basename(ruta)));
}

function audioListo(ruta: string | null) {
  return !!ruta?.startsWith(`${RUTA_ARCHIVOS_AUDIO}/`) && existsSync(path.join(CARPETA_AUDIO, path.basename(ruta)));
}

async function generarAudio(libroId: number, capitulos: { titulo: string; texto: string }[], reemplazar: boolean) {
  const trabajoId = await crearTrabajo(libroId, { capitulos, reemplazar, voz: 'ef_dora', velocidad: 1, autorizacionEditorial: true });
  let ultimo = -1;
  for (;;) {
    const t = consultarTrabajo(trabajoId);
    if (t.estado === 'LISTO') return t;
    if (t.estado === 'ERROR') throw new Error(t.mensaje ?? 'No se pudo generar el audiolibro.');
    if (t.capitulo_actual !== ultimo && t.capitulo_actual > 0) {
      ultimo = t.capitulo_actual;
      console.log(`   narrando capítulo ${t.capitulo_actual} de ${t.total_capitulos}…`);
    }
    await esperar(1500);
  }
}

async function main() {
  let textos = 0;
  let audios = 0;

  const elegidos = process.argv.slice(2).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  const libros = elegidos.length ? LIBROS_EJEMPLO.filter((l) => elegidos.includes(l.libroId)) : LIBROS_EJEMPLO;

  for (const libro of libros) {
    const [datos] = await prisma.$queryRaw<{ titulo: string }[]>`SELECT l.titulo FROM dbo.libro l WHERE l.id = ${libro.libroId}`;
    if (!datos) {
      console.log(`· Libro ${libro.libroId}: no existe en la base, se salta.`);
      continue;
    }
    const recursos = await prisma.$queryRaw<Recurso[]>`
      SELECT r.tipo, r.ruta_archivo FROM dbo.recursodigital r
        WHERE r.libro_id = ${libro.libroId} AND r.estado = 1`;
    const texto = recursos.find((r: Recurso) => r.tipo === 'T');
    const audio = recursos.find((r: Recurso) => r.tipo === 'A');

    console.log(`· ${datos.titulo}`);

    if (textoListo(texto?.ruta_archivo ?? null)) {
      console.log('   texto: ya estaba');
    } else {
      const r = await publicarTexto(libro.libroId, { capitulos: libro.capitulos, autorizacionEditorial: true });
      console.log(`   texto: publicado (${r.total_paginas} páginas)`);
      textos++;
    }

    if (!libro.audio) continue;
    if (audioListo(audio?.ruta_archivo ?? null)) {
      console.log('   audio: ya estaba');
    } else {
      const t = await generarAudio(libro.libroId, libro.capitulos, !!audio);
      console.log(`   audio: listo (${t.resultado?.duracion_segundos ?? 0} segundos)`);
      audios++;
    }
  }

  console.log(`\nListo: ${textos} textos y ${audios} audiolibros nuevos.`);
}

main()
  .catch((error) => {
    console.error('\nNo se pudo cargar la biblioteca de ejemplo:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit();
  });
