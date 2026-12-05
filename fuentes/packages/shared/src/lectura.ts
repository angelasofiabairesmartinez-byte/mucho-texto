import { z } from 'zod';

// ============================================================
// Pantalla 20 · Subir o reemplazar el texto de un libro (RF-20.2)
// y pantalla 10 · Lector. Bloque 3.
// ============================================================

export const MAX_CARACTERES_TEXTO = 1_500_000;
// Caracteres aproximados por página del lector.
export const CARACTERES_POR_PAGINA = 1_600;

// POST /api/admin/libros/:libroId/texto (dbo.sp_publicar_texto_digital)
export const PublicarTexto = z
  .object({
    capitulos: z
      .array(z.object({ titulo: z.string().trim().min(1).max(150), texto: z.string().trim().min(1) }))
      .min(1, 'Agrega al menos un capítulo')
      .max(300),
    autorizacionEditorial: z.literal(true, { error: 'Confirma que la editorial autorizó la versión digital' }),
  })
  .refine((d) => d.capitulos.reduce((s, c) => s + c.texto.length, 0) <= MAX_CARACTERES_TEXTO, {
    message: `El libro no puede pasar de ${MAX_CARACTERES_TEXTO.toLocaleString('es-HN')} caracteres`,
  });
export type PublicarTexto = z.infer<typeof PublicarTexto>;

export type TextoPublicado = {
  recurso_digital_id: number;
  libro_id: number;
  total_paginas: number;
  capitulos: number;
  reemplazado: boolean;
};

// GET /api/mi-cuenta/biblioteca-digital/:recursoId/paginas?desde=1&hasta=10
export const ConsultaPaginas = z
  .object({ desde: z.coerce.number().int().min(1), hasta: z.coerce.number().int().min(1) })
  .refine((q) => q.hasta >= q.desde && q.hasta - q.desde < 30, { message: 'Pide como máximo 30 páginas a la vez' });

export const ParametroNotaLectura = z.object({
  recursoId: z.coerce.number().int().positive(),
  notaId: z.coerce.number().int().positive(),
});
