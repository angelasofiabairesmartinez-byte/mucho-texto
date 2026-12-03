import { z } from 'zod';

// ============================================================
// Audiolibros con IA (pantallas 11 y 20, Bloque 3)
// La API convierte el texto de cada capítulo en voz con Kokoro,
// une los capítulos en un solo MP3 y lo registra con
// dbo.sp_registrar_audiolibro.
// ============================================================

export const MAX_CARACTERES_CAPITULO = 20_000;
export const MAX_CARACTERES_LIBRO = 300_000;

// POST /api/admin/libros/:libroId/audiolibro/generar · RF-20.3
export const GenerarAudiolibro = z
  .object({
    capitulos: z
      .array(
        z.object({
          titulo: z.string().trim().min(1, 'Escribe el título del capítulo').max(150),
          texto: z
            .string()
            .trim()
            .min(1, 'El capítulo no tiene texto')
            .max(MAX_CARACTERES_CAPITULO, `Máximo ${MAX_CARACTERES_CAPITULO.toLocaleString('es-HN')} caracteres por capítulo`),
        }),
      )
      .min(1, 'Agrega al menos un capítulo')
      .max(60, 'Máximo 60 capítulos'),
    // Si el libro ya tiene un audiolibro activo, lo retira y publica el nuevo.
    reemplazar: z.boolean().default(false),
  })
  .refine((d) => d.capitulos.reduce((s, c) => s + c.texto.length, 0) <= MAX_CARACTERES_LIBRO, {
    message: `El libro supera ${MAX_CARACTERES_LIBRO.toLocaleString('es-HN')} caracteres`,
    path: ['capitulos'],
  });
export type GenerarAudiolibro = z.input<typeof GenerarAudiolibro>;

export const EsquemaTrabajoCreado = z.object({ trabajo_id: z.string() });
export type TrabajoCreado = z.infer<typeof EsquemaTrabajoCreado>;

// GET /api/admin/audiolibros/trabajos/:trabajoId · RF-20.4 Ver el progreso
export const EsquemaTrabajoAudiolibro = z.object({
  trabajo_id: z.string(),
  libro_id: z.number().int(),
  estado: z.enum(['EN_COLA', 'GENERANDO', 'LISTO', 'ERROR']),
  capitulo_actual: z.number().int(), // 0 mientras está en cola
  total_capitulos: z.number().int(),
  porcentaje: z.number(),
  mensaje: z.string().nullable(), // detalle del error si estado = ERROR
  resultado: z
    .object({
      recurso_digital_id: z.number().int(),
      ruta_archivo: z.string(),
      duracion_segundos: z.number().int(),
      capitulos: z.number().int(),
    })
    .nullable(),
});
export type TrabajoAudiolibro = z.infer<typeof EsquemaTrabajoAudiolibro>;

export const ParametroTrabajo = z.object({ trabajoId: z.string().uuid() });

// Los MP3 se sirven en GET /api/archivos/audiolibros/:archivo (requiere sesión).
export const RUTA_ARCHIVOS_AUDIO = '/api/archivos/audiolibros';
