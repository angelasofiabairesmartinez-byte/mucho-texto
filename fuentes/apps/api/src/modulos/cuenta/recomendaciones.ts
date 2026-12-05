// RF-01.4 Recomendaciones con IA (OpenRouter, modelos gratuitos).
// La base propone candidatos (libros de las categorías que le gustan al
// cliente y los más populares que todavía no ha tenido); la IA elige 3 y
// escribe el motivo. Si no hay llave, la IA no responde o responde mal,
// se usan las recomendaciones de la base tal cual.
import type { InicioCliente } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { recomendacionesSql } from './cuenta.servicio.js';

type Recomendaciones = InicioCliente['recomendaciones'];
const HORA = 60 * 60 * 1000;
const guardadas = new Map<number, { hasta: number; lista: Recomendaciones }>();

export async function recomendar(clienteId: number): Promise<{ lista: Recomendaciones; ia: boolean }> {
  const clave = process.env.OPENROUTER_API_KEY?.trim();
  const candidatos = await recomendacionesSql(clienteId, 12);
  const respaldo = { lista: candidatos.slice(0, 3), ia: false };
  if (!clave || candidatos.length === 0) return respaldo;

  const previa = guardadas.get(clienteId);
  if (previa && previa.hasta > Date.now()) return { lista: previa.lista, ia: true };

  try {
    const historial = await prisma.$queryRaw<{ titulo: string; categorias: string | null }[]>`
      SELECT TOP (8) x.titulo, v.categorias
      FROM (
        SELECT l.id, l.titulo, MAX(p.fecha_prestamo) AS fecha FROM dbo.prestamo p
          INNER JOIN dbo.detalleprestamo d ON d.prestamo_id = p.id
          INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
          INNER JOIN dbo.libro l ON l.id = e.libro_id
        WHERE p.cliente_id = ${clienteId}
        GROUP BY l.id, l.titulo
        UNION ALL
        SELECT l.id, l.titulo, MAX(CAST(pl.fecha_ultima_lectura AS DATE)) FROM dbo.progresolectura pl
          INNER JOIN dbo.recursodigital rd ON rd.id = pl.recurso_digital_id
          INNER JOIN dbo.libro l ON l.id = rd.libro_id
        WHERE pl.cliente_id = ${clienteId}
        GROUP BY l.id, l.titulo
      ) x
        LEFT JOIN dbo.vw_inventario_libros v ON v.libro_id = x.id
      ORDER BY x.fecha DESC`;

    const pedido = [
      'Eres el bibliotecario de "Mucho Texto", una biblioteca y librería de Honduras.',
      `Libros que el cliente leyó o prestó: ${historial.map((h) => `"${h.titulo}" (${h.categorias ?? 'sin categoría'})`).join(', ') || 'ninguno todavía'}.`,
      'Elige exactamente 3 libros de esta lista de candidatos (usa solo sus libro_id):',
      ...candidatos.map((c) => `- libro_id ${c.libro_id}: "${c.titulo}" de ${c.autores ?? 'autor desconocido'} (${c.motivo})`),
      'Para cada uno escribe un motivo breve en español, en segunda persona (tú), de máximo 90 caracteres, que mencione lo que ya leyó cuando tenga sentido.',
      'Responde solo con JSON, sin texto extra: {"recomendaciones":[{"libro_id":0,"motivo":"..."}]}',
    ].join('\n');

    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clave}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.WEB_URL ?? 'http://localhost:5173',
        'X-Title': 'Mucho Texto',
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODELO?.trim() || 'openrouter/free',
        messages: [{ role: 'user', content: pedido }],
        temperature: 0.4,
        max_tokens: 400,
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!r.ok) return respaldo;
    const cuerpo = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    const texto = cuerpo.choices?.[0]?.message?.content ?? '';
    const json = /\{[\s\S]*\}/.exec(texto)?.[0];
    if (!json) return respaldo;
    const elegidos = (JSON.parse(json) as { recomendaciones?: { libro_id?: unknown; motivo?: unknown }[] }).recomendaciones ?? [];

    const lista: Recomendaciones = [];
    for (const e of elegidos) {
      const c = candidatos.find((x) => x.libro_id === Number(e.libro_id));
      const motivo = typeof e.motivo === 'string' ? e.motivo.trim().slice(0, 120) : '';
      if (c && motivo && !lista.some((x) => x.libro_id === c.libro_id)) lista.push({ ...c, motivo });
    }
    if (lista.length < 3) return respaldo;
    guardadas.set(clienteId, { hasta: Date.now() + HORA, lista: lista.slice(0, 3) });
    return { lista: lista.slice(0, 3), ia: true };
  } catch {
    return respaldo;
  }
}
