
import { z } from 'zod';

// ============================================================
// GET /api/libros · Búsqueda y filtros del catálogo
// ============================================================

export const BuscarLibros = z.object({
  buscar: z.string().trim().max(100).optional(),
  categoria: z.string().trim().max(80).optional(),
  autor: z.string().trim().max(100).optional(),
  idioma: z.string().trim().max(50).optional(),
  formato: z.string().trim().max(40).optional(),
  orden: z.enum(['titulo', 'recientes']).default('titulo'),
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(50).default(20),
});

export type BuscarLibros = z.infer<typeof BuscarLibros>;

// Respuesta de cada libro del catálogo
export const EsquemaLibroResumen = z.object({
  libro_id: z.number(),
  titulo: z.string(),
  autores: z.string().nullable(),
  categorias: z.string().nullable(),
  precio_venta: z.union([z.number(), z.string()]).nullable(),
  isbn: z.string().nullable(),
  editorial: z.string().nullable(),
  idioma: z.string().nullable(),
  formato: z.string().nullable(),
  permite_digital: z.number(),
  ejemplares_disponibles: z.number(),
  tiene_texto: z.boolean(),
  tiene_audio: z.boolean(),
});

export type LibroResumen = z.infer<typeof EsquemaLibroResumen>;

// ============================================================
// GET /api/catalogos/filtros
// ============================================================

export const EsquemaFiltrosCatalogo = z.object({
  categorias: z.array(z.string()),
  idiomas: z.array(z.string()),
  formatos: z.array(z.string()),
});

export type FiltrosCatalogo = z.infer<typeof EsquemaFiltrosCatalogo>;

// ============================================================
// GET /api/libros/ranking
// ============================================================

export const EsquemaLibroRanking = z.object({
  libro_id: z.number(),
  titulo: z.string(),
  cantidad_prestamos: z.number(),
  cantidad_ventas: z.number(),
  calificacion_promedio: z.number().nullable(),
  total_resenas: z.number(),
  ranking_prestamos: z.number(),
  ranking_ventas: z.number(),
  ranking_calificacion: z.number(),
  ranking_general: z.number(),
});

export type LibroRanking = z.infer<typeof EsquemaLibroRanking>;
