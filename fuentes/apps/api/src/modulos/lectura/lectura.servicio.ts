// Texto de los libros digitales: subirlo o reemplazarlo (pantalla 20, RF-20.2)
// y leerlo por páginas con notas (pantalla 10, RF-10.1 a RF-10.8).
// El texto se guarda ya dividido en páginas en almacen/textos/ (no se sube al repo).
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  CARACTERES_POR_PAGINA,
  type CrearNota,
  type Lectura,
  type NotaLectura,
  type PaginaTexto,
  type PublicarTexto,
  type TextoPublicado,
} from '@muchotexto/shared';
import { ALMACEN } from '../../compartido/almacen.js';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';

const CARPETA_TEXTOS = path.join(ALMACEN, 'textos');
const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const fecha = (f: Date | string | null) => (f === null ? '' : f instanceof Date ? f.toISOString() : String(f));

// ------------------------------------------------------------
// Páginas: cada capítulo empieza en una página nueva y se corta por
// párrafos (o por oraciones si un párrafo no cabe en una página).
// ------------------------------------------------------------
export function paginar(capitulos: PublicarTexto['capitulos']) {
  const paginas: string[] = [];
  const inicio: { numero: number; titulo: string; posicion_inicio: number }[] = [];

  capitulos.forEach((c, i) => {
    inicio.push({ numero: i + 1, titulo: c.titulo.slice(0, 150), posicion_inicio: paginas.length + 1 });
    const parrafos = [c.titulo, ...c.texto.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim())].filter(Boolean);
    let actual = '';
    const cerrar = () => {
      if (actual.trim()) paginas.push(actual.trim());
      actual = '';
    };
    for (const parrafo of parrafos) {
      if (parrafo.length > CARACTERES_POR_PAGINA) {
        for (const oracion of parrafo.match(/[^.!?…]+[.!?…»"”]*\s*/g) ?? [parrafo]) {
          if (actual.length + oracion.length > CARACTERES_POR_PAGINA) cerrar();
          actual += oracion;
        }
        actual += '\n\n';
      } else {
        if (actual.length + parrafo.length > CARACTERES_POR_PAGINA) cerrar();
        actual += `${parrafo}\n\n`;
      }
    }
    cerrar();
  });
  return { paginas, capitulos: inicio };
}

// RF-20.2 Subir o reemplazar el texto (dbo.sp_publicar_texto_digital).
export async function publicarTexto(libroId: number, datos: PublicarTexto): Promise<TextoPublicado> {
  const [anterior] = await prisma.$queryRaw<{ ruta_archivo: string | null }[]>`
    SELECT rd.ruta_archivo FROM dbo.recursodigital rd WHERE rd.libro_id = ${libroId} AND rd.tipo = N'T'`;
  const { paginas, capitulos } = paginar(datos.capitulos);
  const archivo = `libro_${libroId}_${Date.now()}.json`;
  await mkdir(CARPETA_TEXTOS, { recursive: true });
  await writeFile(path.join(CARPETA_TEXTOS, archivo), JSON.stringify({ libro_id: libroId, paginas }), 'utf-8');

  try {
    const [fila] = await prisma.$queryRaw<{ recurso_digital_id: number; libro_id: number; total_paginas: number; capitulos: number; reemplazado: number }[]>`
      EXEC dbo.sp_publicar_texto_digital @libro_id = ${libroId}, @ruta_archivo = ${`textos/${archivo}`},
           @total_paginas = ${paginas.length}, @capitulos = ${JSON.stringify(capitulos)}`;
    if (!fila) throw new ErrorApp(500, 'SIN_RESULTADO', 'No se pudo publicar el texto.');
    // El archivo anterior ya no se usa
    if (anterior?.ruta_archivo?.startsWith('textos/'))
      await unlink(path.join(CARPETA_TEXTOS, path.basename(anterior.ruta_archivo))).catch(() => undefined);
    cache.clear();
    return {
      recurso_digital_id: fila.recurso_digital_id,
      libro_id: fila.libro_id,
      total_paginas: num(fila.total_paginas),
      capitulos: num(fila.capitulos),
      reemplazado: num(fila.reemplazado) === 1,
    };
  } catch (e) {
    await unlink(path.join(CARPETA_TEXTOS, archivo)).catch(() => undefined);
    throw e;
  }
}

// ------------------------------------------------------------
// Lector
// ------------------------------------------------------------
type Recurso = { recurso_id: number; libro_id: number; titulo: string; autores: string | null; total_paginas: number; ruta_archivo: string | null };

// RF-10.8 Restricción: solo texto activo de libros con derechos digitales.
async function recursoDeTexto(recursoId: number): Promise<Recurso> {
  const [r] = await prisma.$queryRaw<Recurso[]>`
    SELECT rd.id AS recurso_id, rd.libro_id, l.titulo, v.autores, rd.total_paginas, rd.ruta_archivo FROM dbo.recursodigital rd
      INNER JOIN dbo.libro l ON l.id = rd.libro_id
      LEFT JOIN dbo.vw_inventario_libros v ON v.libro_id = l.id
    WHERE rd.id = ${recursoId} AND rd.tipo = N'T' AND rd.estado = 1 AND l.permite_digital = 1`;
  if (!r) throw new ErrorApp(404, 'NO_DISPONIBLE', 'Este libro no está disponible para leer en la app.');
  return r;
}

// Páginas en memoria (los últimos libros abiertos)
const cache = new Map<string, string[]>();
async function paginasDe(ruta: string | null): Promise<string[] | null> {
  if (!ruta?.startsWith('textos/')) return null;
  const guardadas = cache.get(ruta);
  if (guardadas) return guardadas;
  try {
    const { paginas } = JSON.parse(await readFile(path.join(CARPETA_TEXTOS, path.basename(ruta)), 'utf-8')) as { paginas: string[] };
    if (cache.size > 20) cache.delete(cache.keys().next().value as string);
    cache.set(ruta, paginas);
    return paginas;
  } catch {
    return null;
  }
}

async function notasDe(clienteId: number, recursoId: number): Promise<NotaLectura[]> {
  const filas = await prisma.$queryRaw<
    { nota_id: number; tipo: 'S' | 'N' | 'M'; posicion: number; texto_seleccionado: string | null; nota: string | null; color: string | null; fecha_creacion: Date }[]
  >`
    SELECT n.id AS nota_id, n.tipo, n.posicion, n.texto_seleccionado, n.nota, n.color, n.fecha_creacion FROM dbo.notalectura n
    WHERE n.cliente_id = ${clienteId} AND n.recurso_digital_id = ${recursoId}
    ORDER BY n.posicion, n.fecha_creacion`;
  return filas.map((n) => ({ ...n, posicion: num(n.posicion), fecha_creacion: fecha(n.fecha_creacion) }));
}

// RF-10.1, RF-10.3, RF-10.7 Abrir el libro
export async function lectura(clienteId: number, recursoId: number): Promise<Lectura> {
  const r = await recursoDeTexto(recursoId);
  const paginas = await paginasDe(r.ruta_archivo);
  const [capitulos, progreso, notas] = await Promise.all([
    prisma.$queryRaw<{ numero: number; titulo: string; posicion_inicio: number }[]>`
      SELECT c.numero, c.titulo, c.posicion_inicio FROM dbo.capitulorecurso c WHERE c.recurso_digital_id = ${recursoId} ORDER BY c.numero`,
    prisma.$queryRaw<{ posicion_actual: number }[]>`
      SELECT pl.posicion_actual FROM dbo.progresolectura pl WHERE pl.cliente_id = ${clienteId} AND pl.recurso_digital_id = ${recursoId}`,
    notasDe(clienteId, recursoId),
  ]);
  const total = paginas?.length ?? num(r.total_paginas);
  return {
    recurso_id: r.recurso_id,
    libro_id: r.libro_id,
    titulo: r.titulo,
    autores: r.autores,
    total_paginas: Math.max(1, total),
    posicion_actual: Math.min(Math.max(1, num(progreso[0]?.posicion_actual)), Math.max(1, total)),
    texto_disponible: paginas !== null,
    capitulos: capitulos.map((c) => ({ numero: num(c.numero), titulo: c.titulo, posicion_inicio: num(c.posicion_inicio) })),
    notas,
  };
}

// RF-10.1 Páginas del libro
export async function paginasLibro(recursoId: number, desde: number, hasta: number): Promise<PaginaTexto[]> {
  const r = await recursoDeTexto(recursoId);
  const paginas = await paginasDe(r.ruta_archivo);
  if (!paginas) throw new ErrorApp(404, 'SIN_TEXTO', 'Este libro todavía no tiene su texto cargado.');
  const salida: PaginaTexto[] = [];
  for (let n = desde; n <= Math.min(hasta, paginas.length); n++) salida.push({ numero: n, texto: paginas[n - 1] ?? '' });
  return salida;
}

// RF-10.5, RF-10.6 Subrayado, nota o marcador
export async function crearNota(clienteId: number, recursoId: number, n: CrearNota): Promise<NotaLectura> {
  await recursoDeTexto(recursoId);
  const [fila] = await prisma.$queryRaw<{ nota_id: number; fecha_creacion: Date }[]>`
    INSERT INTO dbo.notalectura (cliente_id, recurso_digital_id, tipo, posicion, texto_seleccionado, nota, color)
    OUTPUT INSERTED.id AS nota_id, INSERTED.fecha_creacion
    VALUES (${clienteId}, ${recursoId}, ${n.tipo}, ${n.posicion}, ${n.textoSeleccionado}, ${n.nota || null}, ${n.color})`;
  if (!fila) throw new ErrorApp(500, 'SIN_RESULTADO', 'No se pudo guardar la nota.');
  return {
    nota_id: fila.nota_id,
    tipo: n.tipo,
    posicion: n.posicion,
    texto_seleccionado: n.textoSeleccionado,
    nota: n.nota || null,
    color: n.color,
    fecha_creacion: fecha(fila.fecha_creacion),
  };
}

export async function borrarNota(clienteId: number, recursoId: number, notaId: number): Promise<void> {
  const filas = await prisma.$executeRaw`
    DELETE FROM dbo.notalectura WHERE id = ${notaId} AND cliente_id = ${clienteId} AND recurso_digital_id = ${recursoId}`;
  if (filas === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'La nota no existe.');
}
