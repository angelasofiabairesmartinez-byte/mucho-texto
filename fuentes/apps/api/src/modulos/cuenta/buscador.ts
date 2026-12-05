// Búsqueda en la web de la ficha del libro con SearXNG (metabuscador local).
// docker compose --profile ia up -d buscador
import type { ResultadoWeb } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';

const guardados = new Map<number, { hasta: number; lista: ResultadoWeb[] }>();

export async function buscarEnLaWeb(libroId: number): Promise<ResultadoWeb[]> {
  const previo = guardados.get(libroId);
  if (previo && previo.hasta > Date.now()) return previo.lista;

  const [libro] = await prisma.$queryRaw<{ titulo: string; autores: string | null }[]>`
    SELECT v.titulo, v.autores FROM dbo.vw_inventario_libros v WHERE v.libro_id = ${libroId}`;
  if (!libro) throw new ErrorApp(404, 'NO_ENCONTRADO', 'No encontramos ese libro.');

  const base = (process.env.BUSCADOR_URL?.trim() || 'http://localhost:8888').replace(/\/$/, '');
  const autor = libro.autores?.split(',')[0]?.trim() ?? '';
  // Primero título y autor; si no hay nada, solo el título
  let lista = await consultar(base, `${libro.titulo} ${autor} libro`);
  if (lista.length === 0) lista = await consultar(base, `${libro.titulo} libro`);
  if (lista.length > 0) guardados.set(libroId, { hasta: Date.now() + 6 * 60 * 60 * 1000, lista });
  return lista;
}

async function consultar(base: string, consulta: string): Promise<ResultadoWeb[]> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}/search?q=${encodeURIComponent(consulta)}&format=json&language=es&safesearch=1`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ErrorApp(503, 'BUSCADOR_APAGADO', 'La búsqueda en la web no está disponible. Enciéndela con: docker compose --profile ia up -d buscador');
  }
  if (!respuesta.ok) throw new ErrorApp(502, 'BUSCADOR_ERROR', 'El buscador no respondió. Intenta de nuevo en un momento.');

  const datos = (await respuesta.json()) as { results?: { title?: string; url?: string; content?: string }[] };
  const vistos = new Set<string>();
  const lista: ResultadoWeb[] = [];
  for (const r of datos.results ?? []) {
    if (!r.url || !r.title || !/^https?:\/\//.test(r.url)) continue;
    const sitio = new URL(r.url).hostname.replace(/^www\./, '');
    if (vistos.has(sitio)) continue;
    vistos.add(sitio);
    lista.push({ titulo: r.title.slice(0, 160), url: r.url, sitio, resumen: r.content ? r.content.slice(0, 240) : null });
    if (lista.length === 5) break;
  }
  return lista;
}
