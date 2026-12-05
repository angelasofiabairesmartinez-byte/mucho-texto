import { z } from 'zod';

export const RegistrarMovimientoInventario = z.object({
  sucursalId: z.number().int().positive(),
  libroId: z.number().int().positive(),
  tipoMovimiento: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE', 'TRASLADO']),
  cantidad: z.number().int().positive(),
  ejemplarId: z.number().int().positive().optional(),
  observacion: z.string().max(250).optional(),
  sucursalDestinoId: z.number().int().positive().optional(),
});

export type RegistrarMovimientoInventario = z.infer<
  typeof RegistrarMovimientoInventario
>;

export const EsquemaMovimientoInventarioRegistrado = z.object({
  movimiento_id: z.number().int().positive(),
  cantidad_disponible: z.number().int().nonnegative(),
});

export type MovimientoInventarioRegistrado = z.infer<
  typeof EsquemaMovimientoInventarioRegistrado
>;
// ============================================================
// Pantalla 17 · Catálogo e inventario (Bloque 4)
// Contratos de las rutas que usa la pantalla (modulos/existencias en la API).
// Los movimientos siguen dbo.sp_registrar_movimiento_inventario
// (documentacion/contratos-sp.md).
// ============================================================

// Debajo de este número de unidades disponibles, un libro tiene "poco stock"
// (el mismo mínimo que muestra la pantalla 13 Inicio del empleado).
export const STOCK_MINIMO = 3;

export const ESTADOS_INCIDENCIA = ['ABIERTA', 'EN PROCESO', 'RESUELTA'] as const; // CK_incidenciaejemplar_estado
export type EstadoIncidencia = (typeof ESTADOS_INCIDENCIA)[number];
export const TIPOS_INCIDENCIA = ['DAÑO', 'HUMEDAD', 'PÉRDIDA', 'ETIQUETA', 'OTRO'] as const;

export const TIPOS_MOVIMIENTO = ['ENTRADA', 'SALIDA', 'AJUSTE', 'TRASLADO'] as const;
export type TipoMovimiento = (typeof TIPOS_MOVIMIENTO)[number];

type Opcion = { id: number; nombre: string };

// GET /api/inventario/opciones · catálogos para los formularios
export type OpcionesInventario = {
  sucursal: Opcion; // la del empleado que inició sesión
  sucursales: Opcion[];
  categorias: Opcion[];
  editoriales: Opcion[];
  idiomas: Opcion[];
  formatos: Opcion[];
  estados_ejemplar: Opcion[]; // dbo.estadoejemplar
  ubicaciones: Opcion[]; // cubículos de la sucursal del empleado: "EST-04 · C-04"
};

// GET /api/inventario/libros?texto=&categoria_id=&solo=  · RF-17.3 (vw_inventario_libros)
export type FiltrosInventario = {
  texto: string; // título, ISBN, autor o número de libro
  categoria_id: number | null;
  solo: 'POCO_STOCK' | 'INCIDENCIAS' | null;
};

export type LibroInventario = {
  libro_id: number;
  titulo: string;
  isbn: string | null;
  autores: string;
  categoria: string;
  precio_venta: number | null;
  disponible_sucursal: number; // en la sucursal del empleado
  disponible_total: number; // en todas las sucursales
  ejemplares: number;
  incidencias_abiertas: number; // ABIERTA o EN PROCESO
};

// RF-17.1 Registro de libros · RF-17.2 Edición
// POST /api/libros y PUT /api/libros/:id
// dbo.sp_registrar_libro y dbo.sp_editar_libro (escriben en edicion, libro,
// librocategoria y libroautor; un autor que no existe se crea). DELETE: dbo.sp_eliminar_libro.
const texto = (min: number, max: number, vacio: string) =>
  z.string().trim().min(min, vacio).max(max, `Máximo ${max} caracteres`);

export const DatosLibro = z.object({
  titulo: texto(1, 180, 'Escribe el título'),
  descripcion: z.string().trim().max(1000, 'Máximo 1000 caracteres').optional(),
  autores: texto(1, 300, 'Escribe al menos un autor'), // separados por coma
  categoria_id: z.number({ error: 'Elige la categoría' }).int().positive('Elige la categoría'),
  isbn: z
    .string()
    .trim()
    .regex(/^(97[89])?[\d-]{9,17}[\dXx]$/, 'ISBN no válido (ej. 978-4-9518-3801-1)')
    .max(20, 'Máximo 20 caracteres')
    .optional(),
  numero_edicion: z.string().trim().max(30, 'Máximo 30 caracteres').optional(),
  anio_publicacion: z
    .number({ error: 'Año no válido' })
    .int('Año no válido')
    .min(1450, 'Año no válido')
    .max(new Date().getFullYear() + 1, 'Año no válido')
    .optional(),
  editorial_id: z.number({ error: 'Elige la editorial' }).int().positive('Elige la editorial'),
  idioma_id: z.number({ error: 'Elige el idioma' }).int().positive('Elige el idioma'),
  formato_libro_id: z.number({ error: 'Elige el formato' }).int().positive('Elige el formato'),
  precio_venta: z.number({ error: 'Precio no válido' }).min(0, 'El precio no puede ser negativo').max(99999999, 'Precio no válido').optional(), // CK_libro_precio_venta
  permite_digital: z.boolean(),
});
export type DatosLibro = z.infer<typeof DatosLibro>;

// GET /api/libros/:id/inventario · ficha completa del libro elegido
export type LibroDetalle = DatosLibro & {
  libro_id: number;
  categoria: string;
  editorial: string;
  idioma: string;
  formato: string;
  // RF-17.3 Stock por sucursal (dbo.inventariosucursal), solo sucursales con fila
  stock: { sucursal_id: number; sucursal: string; disponible: number; danada: number; reservada: number; actualizado: string }[];
};

// RF-17.4 Ejemplares · GET /api/libros/:id/ejemplares
export type Ejemplar = {
  ejemplar_id: number;
  codigo_barras: string;
  sucursal: string;
  ubicacion: string | null; // estante y cubículo
  estado_ejemplar_id: number;
  estado: string;
  fecha_adquisicion: string | null;
  precio_adquisicion: number | null;
};

// POST /api/libros/:id/ejemplares · se agrega en la sucursal del empleado (dbo.sp_registrar_ejemplar)
// ubicacion: el cubículo ("C-04" o "EST-04 · C-04"); sin ubicación queda en el primero de la sucursal.
export const NuevoEjemplar = z.object({
  codigo_barras: z.string().trim().regex(/^\d{8,40}$/, 'Solo números (8 a 40 dígitos)'),
  ubicacion: z.string().trim().max(40, 'Máximo 40 caracteres').optional(),
  precio_adquisicion: z.number({ error: 'Precio no válido' }).min(0, 'El precio no puede ser negativo').optional(),
});
export type NuevoEjemplar = z.infer<typeof NuevoEjemplar>;

// PATCH /api/ejemplares/:id  { estado_ejemplar_id }
export type CambiarEstadoEjemplar = { estado_ejemplar_id: number };

// RF-17.5 Incidencias (dbo.incidenciaejemplar) · GET /api/libros/:id/incidencias
export type Incidencia = {
  incidencia_id: number;
  ejemplar_id: number;
  codigo_barras: string;
  tipo_incidencia: string;
  descripcion: string;
  estado: EstadoIncidencia;
  fecha_reporte: string;
  fecha_resolucion: string | null;
  empleado: string;
};

// POST /api/incidencias · dbo.sp_registrar_incidencia (PATCH: dbo.sp_actualizar_incidencia)
export const ReportarIncidencia = z.object({
  ejemplar_id: z.number({ error: 'Elige el ejemplar' }).int().positive('Elige el ejemplar'),
  tipo_incidencia: z.enum(TIPOS_INCIDENCIA, { error: 'Elige el tipo' }),
  descripcion: texto(5, 250, 'Describe lo que pasó (mínimo 5 letras)'),
});
export type ReportarIncidencia = z.infer<typeof ReportarIncidencia>;

// PATCH /api/incidencias/:id  { estado }
export type CambiarEstadoIncidencia = { estado: EstadoIncidencia };

// RF-17.6 Movimientos de inventario
// POST /api/inventario/movimientos · dbo.sp_registrar_movimiento_inventario
// La API pone @sucursal_id y @empleado_id con la sesión del empleado.
export const RegistrarMovimiento = z
  .object({
    libro_id: z.number().int().positive(),
    tipo_movimiento: z.enum(TIPOS_MOVIMIENTO, { error: 'Elige el tipo' }),
    cantidad: z.number({ error: 'Escribe la cantidad' }).int('Solo números enteros').positive('La cantidad debe ser mayor a cero'), // 50005
    ejemplar_id: z.number().int().positive().optional(),
    observacion: z.string().trim().max(200, 'Máximo 200 caracteres').optional(),
    sucursal_destino_id: z.number().int().positive().optional(),
  })
  .refine((m) => m.tipo_movimiento !== 'TRASLADO' || m.sucursal_destino_id !== undefined, {
    message: 'Elige la sucursal de destino', // 50008
    path: ['sucursal_destino_id'],
  });
export type RegistrarMovimiento = z.infer<typeof RegistrarMovimiento>;

export type MovimientoRegistrado = { movimiento_id: number; cantidad_disponible: number };

// GET /api/libros/:id/movimientos (dbo.movimientoinventario)
export type MovimientoInventario = {
  movimiento_id: number;
  sucursal: string;
  tipo_movimiento: TipoMovimiento;
  cantidad: number;
  fecha_movimiento: string;
  empleado: string;
  observacion: string | null;
};
