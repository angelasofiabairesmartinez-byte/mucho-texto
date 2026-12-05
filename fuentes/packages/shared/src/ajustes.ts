import { z } from 'zod';

// ============================================================
// Pantalla 22 · Ajustes (Bloque 4)
// Contratos de las rutas que usa la pantalla. Son una PROPUESTA para
// Bloque 2; mientras no existan, la app usa datos de prueba
// (// MOCK en apps/web/src/api/ajustes.ts).
// La pantalla trabaja sobre un BORRADOR: nada se guarda hasta pulsar
// "Guardar cambios" (RF-22.6), que manda solo las filas cambiadas en una
// sola petición; la API las guarda en UNA transacción y deja cada cambio
// en la bitácora (dbo.sp_registrar_auditoria).
// ============================================================

const texto = (min: number, max: number, mensaje: string) => z.string().trim().min(min, mensaje).max(max, `Máximo ${max} caracteres`);
const opcional = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).nullable();
const fecha = z.iso.date('Fecha no válida');
const estado = z.union([z.literal(0), z.literal(1)]);
// En el borrador las filas nuevas llevan id negativo; al guardar se mandan con id null
const id = z.number().int().nullable();

// ---------- RF-22.1 Límites por tipo de cliente (dbo.tipocliente) ----------
// Solo se editan los límites; los tipos los usa la pantalla 16 y las reglas de préstamo.
export const FilaTipoCliente = z.object({
  id: z.number().int().positive(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  limite_prestamos: z.number({ error: 'Escribe un número' }).int('Solo números enteros').min(0, 'Mínimo 0').max(20, 'Máximo 20'), // CK_tipocliente_limite_prestamos
  limite_renovaciones: z.number({ error: 'Escribe un número' }).int('Solo números enteros').min(0, 'Mínimo 0').max(5, 'Máximo 5'), // CK_tipocliente_limite_renovaciones
});
export type FilaTipoCliente = z.infer<typeof FilaTipoCliente>;

// ---------- RF-22.2 Descuentos (dbo.descuento) ----------
export const TIPOS_DESCUENTO = { PORCENTAJE: 'Porcentaje', MONTO_FIJO: 'Monto fijo (L)' } as const;
export const FilaDescuento = z
  .object({
    id,
    nombre: texto(1, 80, 'Escribe el nombre'),
    descripcion: opcional(250),
    tipo_descuento: z.enum(['PORCENTAJE', 'MONTO_FIJO']),
    valor: z.number({ error: 'Escribe el valor' }).gt(0, 'Debe ser mayor que 0'),
    fecha_inicio: fecha,
    fecha_fin: fecha.nullable(),
    estado,
    tipo_cliente_id: z.number().int().positive().nullable(), // null = cualquier tipo de cliente
    categoria_id: z.number().int().positive().nullable(), // null = cualquier categoría
  })
  .refine((d) => d.tipo_descuento !== 'PORCENTAJE' || d.valor <= 100, { path: ['valor'], message: 'Un porcentaje no pasa de 100' })
  .refine((d) => !d.fecha_fin || d.fecha_fin >= d.fecha_inicio, { path: ['fecha_fin'], message: 'Termina antes de empezar' });
export type FilaDescuento = z.infer<typeof FilaDescuento>;

// ---------- RF-22.3 Impuestos (dbo.impuesto) ----------
// El ISV 15% (id 1) lo usan las ventas (IMPUESTO_VENTA en la API): no se puede desactivar.
export const IMPUESTO_VENTA = 1;
export const FilaImpuesto = z
  .object({
    id,
    nombre: texto(1, 80, 'Escribe el nombre'),
    porcentaje: z.number({ error: 'Escribe el porcentaje' }).min(0, 'Mínimo 0').max(100, 'Máximo 100'), // CK_impuesto_porcentaje
    fecha_inicio: fecha,
    fecha_fin: fecha.nullable(),
    estado,
  })
  .refine((d) => !d.fecha_fin || d.fecha_fin >= d.fecha_inicio, { path: ['fecha_fin'], message: 'Termina antes de empezar' })
  .refine((d) => d.id !== IMPUESTO_VENTA || d.estado === 1, { path: ['estado'], message: 'Lo usan las ventas: no se puede desactivar' });
export type FilaImpuesto = z.infer<typeof FilaImpuesto>;

// ---------- RF-22.4 Catálogos ----------
// Listas sencillas de nombres. No se borran (los libros, ejemplares y facturas las usan);
// solo se corrigen o se agregan. Los estados de ejemplar y de préstamo son de solo
// lectura: los procedimientos los buscan por nombre ('Disponible', 'Activo'…).
export const CATALOGOS = {
  categoria: { nombre: 'Categorías', tabla: 'categoria', conDescripcion: true, max: 80, editable: true },
  editorial: { nombre: 'Editoriales', tabla: 'editorial', conDescripcion: false, max: 100, editable: true },
  idioma: { nombre: 'Idiomas', tabla: 'idioma', conDescripcion: false, max: 50, editable: true },
  formato: { nombre: 'Formatos de libro', tabla: 'formatolibro', conDescripcion: false, max: 40, editable: true },
  forma_pago: { nombre: 'Formas de pago', tabla: 'formapago', conDescripcion: false, max: 40, editable: true },
  estado_ejemplar: { nombre: 'Estados de ejemplar', tabla: 'estadoejemplar', conDescripcion: true, max: 30, editable: false },
  estado_prestamo: { nombre: 'Estados de préstamo', tabla: 'estadoprestamo', conDescripcion: true, max: 30, editable: false },
} as const;
export type Catalogo = keyof typeof CATALOGOS;

export const FilaCatalogo = z.object({
  id,
  nombre: texto(1, 100, 'Escribe el nombre'), // el máximo de cada tabla está en CATALOGOS[c].max
  descripcion: opcional(200),
});
export type FilaCatalogo = z.infer<typeof FilaCatalogo>;

// ---------- RF-22.5 Sucursales (dbo.sucursal) ----------
// No se borran (inventario, estantes y préstamos dependen de ellas).
export const FilaSucursal = z.object({
  id,
  nombre: texto(3, 80, 'Escribe el nombre'),
  direccion: texto(5, 180, 'Escribe la dirección'),
  telefono: z.string().trim().regex(/^\+?[\d\s-]{8,25}$/, 'Teléfono no válido (ej. +504 2222-3333)').nullable(),
});
export type FilaSucursal = z.infer<typeof FilaSucursal>;

// ---------- Lo que devuelve GET /api/ajustes ----------
export type Ajustes = {
  tipos_cliente: FilaTipoCliente[];
  descuentos: FilaDescuento[];
  impuestos: FilaImpuesto[];
  catalogos: Record<Catalogo, FilaCatalogo[]>;
  sucursales: FilaSucursal[];
  // Reglas que hoy están fijas en la BD (no se editan aquí): ver fn_calcular_multa y sp_registrar_prestamo
  reglas: { plazo_prestamo_dias: number; multa_por_dia: number };
};

// ---------- RF-22.6 Guardar cambios: PUT /api/ajustes ----------
// Solo las filas nuevas (id null) o cambiadas. Si algo falla, no se guarda nada.
export const GuardarAjustes = z.object({
  tipos_cliente: z.array(FilaTipoCliente),
  descuentos: z.array(FilaDescuento),
  impuestos: z.array(FilaImpuesto),
  catalogos: z.array(FilaCatalogo.extend({ catalogo: z.enum(Object.keys(CATALOGOS) as [Catalogo, ...Catalogo[]]) })),
  sucursales: z.array(FilaSucursal),
});
export type GuardarAjustes = z.infer<typeof GuardarAjustes>;

export type AjustesGuardados = { cambios: number; ajustes: Ajustes };
