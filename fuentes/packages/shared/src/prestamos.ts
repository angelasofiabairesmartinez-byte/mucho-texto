import { z } from 'zod';

// ============================================================
// Pantalla 14 · Préstamos y devoluciones (Bloque 4)
// Los esquemas siguen los contratos de documentacion/contratos-sp.md
// ============================================================

// POST /api/prestamos  (RF-14.4 · dbo.sp_registrar_prestamo)
export const RegistrarPrestamo = z.object({
  clienteId: z.number().int().positive('Selecciona un cliente'),
  ejemplares: z
    .array(z.number().int().positive())
    .min(1, 'Agrega al menos un ejemplar'),
  observacion: z.string().trim().max(200, 'Máximo 200 caracteres').optional(),
});
export type RegistrarPrestamo = z.infer<typeof RegistrarPrestamo>;

export const EsquemaPrestamoRegistrado = z.object({
  prestamo_id: z.number().int().positive(),
  fecha_vencimiento: z.string(), // la devuelve sp_registrar_prestamo
});
export type PrestamoRegistrado = z.infer<typeof EsquemaPrestamoRegistrado>;

// POST /api/devoluciones  (RF-14.6, RF-14.7, RF-14.8 · dbo.sp_registrar_devolucion)
// Lista cerrada para que el SP marque bien el ejemplar: si contiene "dañ" queda Dañado.
export const CONDICIONES_ENTREGA = ['Buen estado', 'Dañado'] as const;

export const RegistrarDevolucion = z.object({
  ejemplares: z
    .array(
      z.object({
        ejemplar_id: z.number().int().positive(),
        condicion_entrega: z.enum(CONDICIONES_ENTREGA),
      }),
    )
    .min(1, 'Agrega al menos un ejemplar'),
  observacion: z.string().trim().max(200, 'Máximo 200 caracteres').optional(),
});
export type RegistrarDevolucion = z.infer<typeof RegistrarDevolucion>;

export type DevolucionRegistrada = {
  devolucion_id: number;
  multa_total: number;
  // PROPUESTA a Bloque 1: ids de ejemplares que quedaron apartados para una
  // reserva (RF-14.8). El SP todavía no los devuelve.
  reservados: number[];
};

// GET /api/clientes/:id/mostrador  (RF-14.1, RF-14.2, RF-14.5)
// Lo que el bibliotecario necesita ver del cliente antes de prestar.
export type ClienteMostrador = {
  cliente_id: number;
  nombre: string;
  tipo_cliente: string;
  credencial: { credencial_id: number; estado: string; fecha_vencimiento: string } | null;
  prestamos_activos: number;
  limite_prestamos: number;
  multas_pendientes: number; // monto total en lempiras
  puede_prestar: boolean; // dbo.fn_puede_prestar
  motivo_bloqueo: string | null;
};

// GET /api/ejemplares/:codigo  (RF-14.3) · acepta id o código de barras
export type EjemplarMostrador = {
  ejemplar_id: number;
  codigo_barras: string;
  libro_id: number;
  titulo: string;
  estado: string; // nombre de estadoejemplar: Disponible, Prestado, Reservado...
  // Solo si está prestado: a quién y hasta cuándo (para la devolución)
  prestamo: { prestamo_id: number; cliente: string; fecha_vencimiento: string } | null;
};
