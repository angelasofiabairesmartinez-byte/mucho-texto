
import { z } from 'zod';

// ============================================================
// Pantalla 14 · Préstamos y devoluciones (Bloque 4)
// ============================================================

// POST /api/prestamos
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
  fecha_vencimiento: z.string(),
});
export type PrestamoRegistrado = z.infer<typeof EsquemaPrestamoRegistrado>;

// POST /api/devoluciones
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
  observacion: z
    .string()
    .trim()
    .max(200, 'Máximo 200 caracteres')
    .nullable()
    .optional(),
});
export type RegistrarDevolucion = z.infer<typeof RegistrarDevolucion>;

export const EsquemaDevolucionRegistrada = z.object({
  devolucion_id: z.number().int().positive(),
  multa_total: z.number().nonnegative(),
  reservados: z.array(z.number().int().positive()).optional(),
});
export type DevolucionRegistrada = z.infer<typeof EsquemaDevolucionRegistrada>;

// GET /api/clientes/:id/mostrador
export type ClienteMostrador = {
  cliente_id: number;
  nombre: string;
  tipo_cliente: string;
  credencial: {
    credencial_id: number;
    estado: string;
    fecha_vencimiento: string;
  } | null;
  prestamos_activos: number;
  limite_prestamos: number;
  multas_pendientes: number;
  puede_prestar: boolean;
  motivo_bloqueo: string | null;
  // Ejemplares apartados para el cliente (sus reservas o solicitudes en línea pendientes):
  // el bibliotecario los agrega al préstamo cuando el cliente llega a retirarlos
  apartados: { reserva_id: number; ejemplar_id: number; codigo_barras: string; titulo: string; sucursal: string | null; tipo: string }[];
};

// GET /api/ejemplares/:codigo
export type EjemplarMostrador = {
  ejemplar_id: number;
  codigo_barras: string;
  libro_id: number;
  titulo: string;
  estado: string;
  prestamo: {
    prestamo_id: number;
    cliente: string;
    fecha_vencimiento: string;
  } | null;
};

// POST /api/prestamos/:prestamoId/renovar
export const ParametroPrestamo = z.object({
  prestamoId: z.coerce.number().int().positive(),
});

export type ParametroPrestamo =
  z.infer<typeof ParametroPrestamo>;

export const EsquemaPrestamoRenovado = z.object({
  prestamo_id: z.number().int().positive(),
  fecha_vencimiento: z.string(),
  estado_prestamo_id: z.number().int(),
  numero_renovaciones: z.number().int().nonnegative(),
});

export type ResultadoRenovacionPrestamo =
  z.infer<typeof EsquemaPrestamoRenovado>;