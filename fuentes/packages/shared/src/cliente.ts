import { z } from 'zod';
import type { LibroResumen } from './catalogo.js';

// ============================================================
// Contratos de las rutas del cliente para las pantallas 01 y 03.
// Bloque 2 implementa las rutas devolviendo EXACTAMENTE estas formas.
// Mientras tanto, la app usa datos de prueba (// MOCK en src/api/).
// ============================================================

// GET /api/clientes/yo/inicio · Pantalla 01 (RF-01.3, RF-01.4, RF-01.7)
export type InicioCliente = {
  prestamos_activos: number;
  limite_prestamos: number;
  proximo_vencimiento: { titulo: string; fecha: string } | null;
  continuar_leyendo: {
    recurso_id: number;
    libro_id: number;
    titulo: string;
    pagina_actual: number;
    total_paginas: number;
    porcentaje: number;
    recurso_audio_id: number | null;
  } | null;
  recomendaciones: { libro_id: number; titulo: string; autores: string | null; motivo: string }[];
  recomendaciones_ia: boolean; // true si los motivos los escribió la IA (OpenRouter)
};

// GET /api/libros/:id · Pantalla 03 (RF-03.1 a RF-03.9)
export type Resena = {
  id: number;
  cliente: string;
  calificacion: number;
  comentario: string | null;
  fecha: string;
};

export type LibroFicha = LibroResumen & {
  descripcion: string | null;
  numero_edicion: string | null;
  anio_publicacion: number | null;
  ruta_portada: string | null;
  disponibilidad: { sucursal_id: number; sucursal: string; disponibles: number }[];
  recursos: { recurso_id: number; tipo: 'T' | 'A' }[];
  resenas: { promedio: number | null; total: number; lista: Resena[] };
  // null si no hay sesión de cliente
  cliente: {
    prestamos_activos: number;
    limite_prestamos: number;
    puede_prestar: boolean;
    motivo_bloqueo: string | null; // mensaje cuando puede_prestar = false
    en_lista_deseos: boolean;
    ya_reseno: boolean;
    reserva_pendiente: boolean;
  } | null;
};

// POST /api/prestamos/solicitudes · RF-03.3
// sucursalId: dónde lo retira el cliente (si no la elige, la que tenga más ejemplares)
export const SolicitarPrestamo = z.object({ libroId: z.number().int().positive(), sucursalId: z.number().int().positive().optional() });
export type SolicitarPrestamo = z.infer<typeof SolicitarPrestamo>;
export type SolicitudRegistrada = { prestamos_activos: number; limite_prestamos: number; plazo_dias: number };

// POST /api/reservas · RF-03.5 (dbo.sp_crear_reserva)
export const CrearReserva = z.object({ libroId: z.number().int().positive() });
export type CrearReserva = z.infer<typeof CrearReserva>;
export const EsquemaReservaCreada = z.object({
  reserva_id: z.number().int().positive(),
  estado: z.string(),
});

export type ReservaCreada = z.infer<typeof EsquemaReservaCreada>;

// PUT / DELETE /api/mi-cuenta/deseos/:libroId · RF-03.8
export type EstadoDeseo = { en_lista_deseos: boolean };

// POST /api/libros/:id/resenas · RF-03.9
export const CrearResena = z.object({
  calificacion: z.number({ error: 'Elige de 1 a 5 estrellas' }).int().min(1, 'Elige de 1 a 5 estrellas').max(5),
  comentario: z.string().trim().max(500, 'Máximo 500 caracteres').optional(),
});
export type CrearResena = z.infer<typeof CrearResena>;

// GET /api/reportes/credenciales-clientes-inactivas
export const CredencialClienteInactiva = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  correo: z.string(),
  tipo_cliente: z.string(),
  credencial_id: z.number(),
  fecha_registro: z.string(),
  fecha_vencimiento: z.string().nullable(),
  estado_credencial: z.string(),
  situacion: z.string(),
  dias_vencida: z.number(),
  tiene_otra_credencial_activa: z.string(),
});
export type CredencialClienteInactiva = z.infer<typeof CredencialClienteInactiva>;

// GET /api/reportes/credenciales-empleados
export const CredencialEmpleado = z.object({
  empleado_id: z.number(),
  codigo_empleado: z.string(),
  empleado: z.string(),
  correo: z.string(),
  cargo: z.string(),
  usuario_id: z.number().nullable(),
  nombre_usuario: z.string().nullable(),
  rol: z.string().nullable(),
  estado_cuenta: z.string(),
  fecha_creacion_cuenta: z.string().nullable(),
  credenciales_emitidas_activas: z.number(),
  credenciales_emitidas_inactivas: z.number(),
});
export type CredencialEmpleado = z.infer<typeof CredencialEmpleado>;


 // ============================================================
 // Contratos de respuesta de las vistas del módulo Clientes
 // ============================================================

// GET /api/mi-cuenta/prestamos/vigentes
export const EsquemaPrestamoVigente = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  correo: z.string(),
  credencial_id: z.number(),
  vencimiento_credencial: z.string().nullable(),
  prestamo_id: z.number(),
  fecha_prestamo: z.string(),
  fecha_limite_devolucion: z.string(),
  dias_restantes: z.number(),
  libro_id: z.number(),
  titulo: z.string(),
  codigo_barras: z.string(),
  estado_prestamo: z.string(),
});

// GET /api/mi-cuenta/prestamos/retrasados
export const EsquemaPrestamoRetrasado = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  correo: z.string(),
  credencial_id: z.number(),
  vencimiento_credencial: z.string().nullable(),
  prestamo_id: z.number(),
  fecha_prestamo: z.string(),
  fecha_limite_devolucion: z.string(),
  dias_retraso: z.number(),
  libro_id: z.number(),
  titulo: z.string(),
  codigo_barras: z.string(),
  estado_prestamo: z.string(),
});

// GET /api/mi-cuenta/historial
export const EsquemaMovimientoHistorial = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  tipo_movimiento: z.string(),
  fecha_movimiento: z.string(),
  numero_documento: z.number(),
  libro_id: z.number(),
  titulo: z.string(),
  isbn: z.string().nullable(),
  cantidad: z.number(),
  monto_total: z.string().nullable(),
  fecha_limite_devolucion: z.string().nullable(),
  fecha_devolucion: z.string().nullable(),
  situacion: z.string(),
});

// GET /api/mi-cuenta/biblioteca-digital
export const EsquemaRecursoBibliotecaDigital = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  libro_id: z.number(),
  titulo: z.string(),
  tipo_recurso: z.string(),
  posicion_actual: z.number(),
  posicion_final: z.number(),
  porcentaje: z.number(),
  situacion: z.string(),
  fecha_inicio: z.string(),
  fecha_ultima_lectura: z.string().nullable(),
  total_notas: z.number(),
});

// GET /api/catalogo-digital
export const EsquemaLibroCatalogoDigital = z.object({
  libro_id: z.number(),
  titulo: z.string(),
  tiene_texto: z.string(),
  total_paginas: z.number().nullable(),
  tiene_audio: z.string(),
  audio_generado_ia: z.string().nullable(),
  voz_narracion: z.string().nullable(),
  duracion_audio: z.string().nullable(),
  lectores: z.number(),
  avance_promedio: z.number().nullable(),
});

// GET /api/mi-cuenta/lista-deseos
export const EsquemaLibroListaDeseos = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  libro_id: z.number(),
  titulo: z.string(),
  precio_venta: z.number(),
  unidades_disponibles: z.number(),
  disponible_digital: z.string(),
  avisar_descuento: z.string(),
  fecha_agregado: z.string(),
  dias_en_lista: z.number(),
});

// GET /api/reportes/ventas-por-canal
export const EsquemaVentaPorCanal = z.object({
  periodo: z.string(),
  canal: z.string(),
  facturas: z.number(),
  unidades_vendidas: z.number(),
  subtotal: z.number(),
  descuentos: z.number(),
  impuestos: z.number(),
  total_vendido: z.number(),
  ticket_promedio: z.number(),
});

// GET /api/mi-cuenta/multas/pendientes
export const EsquemaMultasPendientesCliente = z.object({
  cliente_id: z.number(),
  cantidad_multas_pendientes: z.number(),
  monto_total_pendiente: z.number(),
  total_abonado: z.number(),
  saldo_pendiente: z.number(),
  multa_mas_antigua: z.string().nullable(),
});

// GET /api/reportes/facturas
export const EsquemaFactura = z.object({
  factura_id: z.number(),
  fecha: z.string(),
  canal: z.string(),
  cliente_id: z.number().nullable(),
  cliente: z.string(),
  empleado_id: z.number(),
  empleado: z.string(),
  lineas: z.number(),
  unidades: z.number(),
  subtotal: z.number(),
  descuento_total: z.number(),
  impuesto_total: z.number(),
  total: z.number(),
  formas_pago: z.string().nullable(),
  total_pagado: z.number(),
  saldo_pendiente: z.number(),
  estado_pago: z.string(),
});

// GET /api/reportes/inventario-sucursales
export const EsquemaInventarioSucursal = z.object({
  sucursal_id: z.number(),
  sucursal: z.string(),
  direccion: z.string(),
  telefono: z.string().nullable(),
  titulos_distintos: z.number(),
  unidades_disponibles: z.number(),
  unidades_danadas: z.number(),
  unidades_reservadas: z.number(),
  total_unidades: z.number(),
  ejemplares_ubicados: z.number(),
  ultima_actualizacion: z.string().nullable(),
});

// GET /api/mi-cuenta/limite-prestamos
export const EsquemaLimitePrestamosCliente = z.object({
  cliente_id: z.number(),
  cliente: z.string(),
  tipo_cliente: z.string(),
  limite_prestamos: z.number(),
  limite_renovaciones: z.number(),
  prestamos_en_uso: z.number(),
  cupos_disponibles: z.number(),
  credencial_activa: z.string(),
  saldo_multas_pendientes: z.number(),
  puede_prestar: z.string(),
});

// GET /api/mi-cuenta/reservas/pendientes
export const EsquemaReservaPendienteCliente = z.object({
  reserva_id: z.number(),
  cliente_id: z.number(),
  cliente: z.string(),
  libro_id: z.number(),
  titulo: z.string(),
  fecha_reserva: z.string(),
  fecha_vencimiento: z.string().nullable(),
  posicion_fila: z.number(),
  total_en_fila: z.number(),
  ejemplares_disponibles: z.number(),
});



// ============================================================
// Contratos de procedimientos almacenados digitales
// ============================================================

// PATCH /api/mi-cuenta/biblioteca-digital/:recursoDigitalId/progreso
export const GuardarProgresoLectura = z.object({
  posicion: z.number().int().min(0),
});
export type GuardarProgresoLectura = z.infer<typeof GuardarProgresoLectura>;

export const EsquemaProgresoLectura = z.object({
  progreso_id: z.number(),
  posicion_actual: z.number(),
  porcentaje: z.number(),
  capitulo_numero: z.number().nullable(),
  capitulo_titulo: z.string().nullable(),
});
export type ProgresoLectura = z.infer<typeof EsquemaProgresoLectura>;

// POST /api/admin/libros/:libroId/audiolibro
export const RegistrarAudiolibro = z.object({
  ruta_archivo: z.string().max(300),
  duracion_segundos: z.number().int().positive(),
  generado_ia: z.number().int().min(0).max(1).default(1),
  voz_narracion: z.string().max(60).nullable().optional(),
  capitulos: z.array(
    z.object({
      numero: z.number().int().positive(),
      titulo: z.string().min(1).max(150),
      posicion_inicio: z.number().int().min(0).max(2_147_483_647),
    })
  ).nullable().optional(),
});
export type RegistrarAudiolibro = z.infer<typeof RegistrarAudiolibro>;

export const EsquemaAudiolibroRegistrado = z.object({
  recurso_digital_id: z.number(),
  libro_id: z.number(),
  duracion_segundos: z.number(),
  capitulos: z.number(),
});
export type AudiolibroRegistrado = z.infer<typeof EsquemaAudiolibroRegistrado>;

// PATCH /api/admin/recursos-digitales/:recursoDigitalId/retirar
export const EsquemaRecursoDigitalRetirado = z.object({
  recurso_digital_id: z.number(),
  libro_id: z.number(),
  tipo: z.enum(['T', 'A']),
  lectores_afectados: z.number(),
});
export type RecursoDigitalRetirado = z.infer<typeof EsquemaRecursoDigitalRetirado>;


// ============================================================
// Parámetros de rutas de recursos digitales
// ============================================================

// PATCH /api/mi-cuenta/biblioteca-digital/:recursoDigitalId/progreso
export const ParametroRecursoDigital = z.object({
  recursoDigitalId: z.coerce.number().int().positive(),
});

// POST /api/admin/libros/:libroId/audiolibro
export const ParametroLibro = z.object({
  libroId: z.coerce.number().int().positive(),
});
// ============================================================
// POST /api/registro/cliente
// Completar el registro de un usuario autenticado con Google.
// ============================================================

export const CompletarRegistroCliente = z.object({
  apellido: z.string().trim().min(1, 'El apellido es obligatorio').max(60),
  telefono: z.string().trim().min(1, 'El teléfono es obligatorio').max(25),
});

export type CompletarRegistroCliente = z.infer<
  typeof CompletarRegistroCliente
>;

// POST /api/mi-cuenta/multas/:multaId/pagos
export const ParametroPagoMulta = z.object({
  multaId: z.coerce.number().int().positive(),
});
export type ParametroPagoMulta = z.infer<typeof ParametroPagoMulta>;

export const RegistrarPagoMulta = z.object({
  monto: z.number().positive(),
  formaPagoId: z.number().int().positive(),
});
export type RegistrarPagoMulta = z.infer<typeof RegistrarPagoMulta>;

export const EsquemaPagoMultaRegistrado = z.object({
  pago_multa_id: z.number().int().positive(),
  saldo_pendiente: z.number().nonnegative(),
  estado_multa: z.enum(['PENDIENTE', 'PAGADA']),
});
export type PagoMultaRegistrado =
  z.infer<typeof EsquemaPagoMultaRegistrado>;

// GET /api/libros/:id/web · Búsqueda en la web con SearXNG (ficha del libro)
export type ResultadoWeb = { titulo: string; url: string; sitio: string; resumen: string | null };
