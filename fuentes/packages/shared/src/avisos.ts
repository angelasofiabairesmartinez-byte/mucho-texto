import { z } from 'zod';

// ============================================================
// Pantalla 07 · Notificaciones y pantalla 12 · Lista de deseos (Bloque 3)
// Los avisos los crea dbo.sp_generar_notificaciones (RF-07.5).
// ============================================================

// notificacion.tipo
export const TIPOS_NOTIFICACION = {
  V: 'Vencimientos',
  R: 'Reservas',
  M: 'Multas',
  D: 'Descuentos',
  G: 'Generales',
} as const;
export type TipoNotificacion = keyof typeof TIPOS_NOTIFICACION;

export type Notificacion = {
  notificacion_id: number;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  referencia_id: number | null; // préstamo (V), reserva (R), multa (M) o libro (D)
  fecha_envio: string;
  leida: boolean;
  fecha_lectura: string | null;
};

// GET /api/mi-cuenta/notificaciones · RF-07.1
export type MisNotificaciones = { no_leidas: number; lista: Notificacion[] };

// GET /api/mi-cuenta/notificaciones/no-leidas (contador del menú)
export type ContadorNotificaciones = { no_leidas: number };

// POST /api/mi-cuenta/notificaciones/leer-todas · RF-07.3
export type NotificacionesMarcadas = { marcadas: number };

export const ParametroNotificacion = z.object({ notificacionId: z.coerce.number().int().positive() });

// GET /api/mi-cuenta/deseos · RF-12.1
export type LibroDeseado = {
  libro_id: number;
  titulo: string;
  autores: string | null;
  ruta_portada: string | null;
  precio_venta: number | null;
  precio_con_descuento: number | null; // null si no hay un descuento vigente para el cliente
  descuento: string | null; // nombre del descuento
  unidades_disponibles: number;
  disponible_digital: boolean;
  avisar_descuento: boolean;
  fecha_agregado: string;
};

// PUT / DELETE /api/mi-cuenta/deseos/:libroId · RF-03.8, RF-12.4
export const ParametroDeseo = z.object({ libroId: z.coerce.number().int().positive() });

// PATCH /api/mi-cuenta/deseos/:libroId · RF-12.2 Avisarme si baja de precio
export const CambiarAvisoDeseo = z.object({ avisar: z.boolean() });
export type CambiarAvisoDeseo = z.infer<typeof CambiarAvisoDeseo>;
