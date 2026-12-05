import { z } from 'zod';

// ============================================================
// Contratos de las rutas "mi cuenta" para las pantallas 04, 05, 06,
// 08, 09 y 10. Bloque 2 implementa las rutas devolviendo EXACTAMENTE
// estas formas (pueden armarse con las vistas que ya existen).
// Mientras tanto, la app usa datos de prueba (// MOCK en src/api/).
// ============================================================

// ---------- Pantalla 04 · Carrito y pago ----------

// GET /api/mi-cuenta/compra/opciones?libros=1,7 · RF-04.2, RF-04.4, RF-04.5
export type OpcionesCompra = {
  // Solo descuentos vigentes que le corresponden al cliente (tipo de cliente)
  // o a los libros del carrito (categoría). libros_aplica null = todo el carrito.
  descuentos: {
    descuento_id: number;
    nombre: string;
    tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO';
    valor: number;
    libros_aplica: number[] | null;
  }[];
  impuesto: { impuesto_id: number; nombre: string; porcentaje: number };
  formas_pago: { forma_pago_id: number; nombre: string }[];
  sucursales: {
    sucursal_id: number;
    nombre: string;
    direccion: string;
    horas_para_retiro: number;
    existencias: { libro_id: number; unidades: number }[];
  }[];
};

// POST /api/mi-cuenta/compras · RF-04.6 (dbo.sp_registrar_venta con canal L)
export const CompraEnLinea = z.object({
  sucursalId: z.number().int().positive(),
  formaPagoId: z.number().int().positive(),
  descuentoId: z.number().int().positive().nullable(),
  items: z
    .array(z.object({ libroId: z.number().int().positive(), cantidad: z.number().int().min(1).max(20) }))
    .min(1, 'El carrito está vacío'),
});
export type CompraEnLinea = z.infer<typeof CompraEnLinea>;
export type CompraRegistrada = {
  factura_id: number;
  subtotal: number;
  descuento_total: number;
  impuesto_total: number;
  total: number;
};

// ---------- Pantalla 05 · Mis préstamos ----------

// GET /api/mi-cuenta/prestamos · RF-05.1 a RF-05.5
export type MisPrestamos = {
  tipo_cliente: string;
  prestamos_en_uso: number;
  limite_prestamos: number;
  limite_renovaciones: number;
  activos: {
    prestamo_id: number;
    libro_id: number;
    titulo: string;
    autores: string | null;
    fecha_prestamo: string;
    fecha_vencimiento: string;
    dias_restantes: number; // negativo si está vencido
    renovaciones_usadas: number;
    puede_renovar: boolean;
    motivo_no_renovar: string | null;
    multa_estimada: number; // L 5.00 por día de atraso
  }[];
  historial: {
    prestamo_id: number;
    libro_id: number;
    titulo: string;
    fecha_prestamo: string;
    fecha_devolucion: string;
    condicion: string;
    multa: number | null;
  }[];
};

// POST /api/mi-cuenta/prestamos/:prestamoId/renovar · RF-05.3 (dbo.sp_renovar_prestamo)
export type PrestamoRenovado = {
  prestamo_id: number;
  fecha_vencimiento: string;
  numero_renovaciones: number;
};

// ---------- Pantalla 06 · Mis reservas ----------

// GET /api/mi-cuenta/reservas · RF-06.1 a RF-06.5
export type MisReservas = {
  activas: {
    reserva_id: number;
    libro_id: number;
    titulo: string;
    autores: string | null;
    tipo: 'R' | 'S'; // R: Reserva; S: Solicitud de préstamo
    fecha_reserva: string;
    disponible: boolean; // true: ya hay un ejemplar apartado
    posicion_fila: number | null; // solo si está pendiente
    total_en_fila: number | null;
    sucursal: string | null; // donde se retira (si está disponible)
    fecha_limite_retiro: string | null; // 3 días desde que quedó disponible
  }[];
  anteriores: {
    reserva_id: number;
    libro_id: number;
    titulo: string;
    fecha_reserva: string;
    estado: 'ATENDIDA' | 'VENCIDA' | 'CANCELADA';
  }[];
};

// POST /api/mi-cuenta/reservas/:reservaId/cancelar · RF-06.4 (dbo.sp_cancelar_reserva)
export const EsquemaReservaCancelada = z.object({
  reserva_id: z.number().int().positive(),
  estado: z.string(),
});

export type ReservaCancelada = z.infer<typeof EsquemaReservaCancelada>;

// Parámetro DELETE /api/mi-cuenta/reservas/:reservaId
export const ParametroReserva = z.object({
  reservaId: z.coerce.number().int().positive(),
});
// ---------- Pantalla 08 · Perfil y credencial QR ----------

// GET /api/mi-cuenta/perfil · RF-08.1 a RF-08.4
export type PerfilCliente = {
  cliente_id: number;
  nombre_completo: string;
  tipo_cliente: string;
  fecha_registro: string;
  correo: string | null;
  telefonos: { telefono_id: number; numero: string; tipo: 'P' | 'L' | 'F' }[];
  credencial: {
    credencial_id: number;
    estado: 'ACTIVA' | 'VENCIDA' | 'SUSPENDIDA';
    fecha_vencimiento: string | null;
  } | null;
  resumen: {
    prestamos_activos: number;
    libros_leidos: number; // progreso al 100 %
    multas_pendientes: number; // saldo en lempiras
  };
  contadores: {
    reservas: number;
    lista_deseos: number;
    compras: number;
    notas: number;
    multas: number;
  };
};

// PATCH /api/mi-cuenta/perfil · RF-08.5 (cada cambio se guarda en historialcliente)
export const EditarPerfil = z.object({
  correo: z.email('Correo no válido'),
  telefonos: z
    .array(
      z.object({
        numero: z.string().trim().regex(/^\+?[0-9 -]{8,20}$/, 'Teléfono no válido'),
        tipo: z.enum(['P', 'L', 'F']),
      }),
    )
    .max(3, 'Máximo 3 teléfonos'),
});
export type EditarPerfil = z.infer<typeof EditarPerfil>;

// Contenido del código QR de la credencial (lo lee la pantalla 14).
export const qrCredencial = (credencialId: number) => `MT-CRED-${credencialId}`;

// ---------- Pantalla 09 · Mi biblioteca digital ----------

// GET /api/mi-cuenta/mis-libros · RF-09.1 a RF-09.6
export type MiBiblioteca = {
  recursos: {
    recurso_id: number;
    libro_id: number;
    titulo: string;
    autores: string | null;
    tipo: 'T' | 'A'; // T: eBook; A: Audiolibro
    posicion_actual: number; // página o segundo
    total: number; // total de páginas o duración en segundos
    porcentaje: number;
    fecha_ultima_lectura: string | null;
  }[];
  // Libros con eBook o audiolibro que el cliente todavía no ha abierto (los más nuevos primero).
  disponibles: {
    libro_id: number;
    titulo: string;
    autores: string | null;
    recurso_texto_id: number | null;
    recurso_audio_id: number | null;
  }[];
  notas: { subrayados: number; notas: number; libros: number };
};

// ---------- Pantalla 10 · Lector ----------

export type NotaLectura = {
  nota_id: number;
  tipo: 'S' | 'N' | 'M'; // S: Subrayado; N: Nota; M: Marcador
  posicion: number; // página
  texto_seleccionado: string | null;
  nota: string | null;
  color: string | null; // hexadecimal, ej. #FDE68A
  fecha_creacion: string;
};

// GET /api/mi-cuenta/biblioteca-digital/:recursoId/lectura · RF-10.1, RF-10.3, RF-10.7, RF-10.8
export type Lectura = {
  recurso_id: number;
  libro_id: number;
  titulo: string;
  autores: string | null;
  total_paginas: number;
  posicion_actual: number;
  // false si el libro todavía no tiene su texto cargado (se sube en la pantalla 20)
  texto_disponible: boolean;
  capitulos: { numero: number; titulo: string; posicion_inicio: number }[];
  notas: NotaLectura[];
};

// GET /api/mi-cuenta/biblioteca-digital/:recursoId/paginas?desde=1&hasta=10 · RF-10.1
export type PaginaTexto = { numero: number; texto: string };

// PATCH /api/mi-cuenta/biblioteca-digital/:recursoId/progreso · RF-10.2
// Ya la publica Bloque 2 (dbo.sp_guardar_progreso_lectura).

// POST /api/mi-cuenta/biblioteca-digital/:recursoId/notas · RF-10.5, RF-10.6
export const CrearNota = z.object({
  tipo: z.enum(['S', 'N', 'M']),
  posicion: z.number().int().min(1),
  textoSeleccionado: z.string().max(500).nullable(),
  nota: z.string().trim().max(500).nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable(),
});
export type CrearNota = z.infer<typeof CrearNota>;

// DELETE /api/mi-cuenta/biblioteca-digital/:recursoId/notas/:notaId
