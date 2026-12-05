import { z } from 'zod';

// ============================================================
// Pantallas 21 · Usuarios y bitácora y 22 · Ajustes (solo Administrador)
// Contratos de las rutas /api/admin/... (modulos/administracion en la API).
// ============================================================

type Opcion = { id: number; nombre: string };

// ---------- Pantalla 21 · Usuarios (dbo.vw_usuarios) ----------

// GET /api/admin/usuarios?texto=&rol_id=&tipo=&estado=
export const FiltrosUsuarios = z.object({
  texto: z.string().trim().max(100).optional(), // nombre, usuario, correo o código de empleado
  rol_id: z.coerce.number().int().positive().optional(),
  tipo: z.enum(['EMPLEADO', 'CLIENTE']).optional(),
  estado: z.coerce.number().int().min(0).max(1).optional(),
});
export type FiltrosUsuarios = z.infer<typeof FiltrosUsuarios>;

export type UsuarioFila = {
  usuario_id: number;
  nombre_usuario: string;
  nombre_completo: string;
  correo: string | null;
  rol_id: number;
  rol: string;
  tipo: 'EMPLEADO' | 'CLIENTE' | 'OTRO';
  codigo_empleado: string | null;
  cargo: string | null;
  sucursal: string | null;
  estado: 0 | 1;
  fecha_creacion: string;
  ultimo_acceso: string | null;
  tiene_acceso: boolean; // tiene cuenta para iniciar sesión (Better Auth)
};

// GET /api/admin/usuarios/opciones · roles (con cuántos usuarios tiene cada uno), cargos y sucursales
export type OpcionesUsuarios = {
  roles: (Opcion & { descripcion: string | null; usuarios: number })[];
  cargos: Opcion[];
  sucursales: Opcion[];
};

// POST /api/admin/empleados · dbo.sp_crear_usuario_empleado + cuenta para iniciar sesión
export const CrearEmpleado = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre').max(60, 'Máximo 60 caracteres'),
  segundo_nombre: z.string().trim().max(60, 'Máximo 60 caracteres').optional(),
  apellido: z.string().trim().min(1, 'Escribe el apellido').max(60, 'Máximo 60 caracteres'),
  segundo_apellido: z.string().trim().max(60, 'Máximo 60 caracteres').optional(),
  correo: z.email('Correo no válido').max(120, 'Máximo 120 caracteres'),
  telefono: z.string().trim().regex(/^\+?[\d\s-]{8,25}$/, 'Teléfono no válido (ej. 9999-9999)'),
  tipo_telefono: z.enum(['P', 'L', 'F']),
  cargo_id: z.number({ error: 'Elige el cargo' }).int().positive('Elige el cargo'),
  sucursal_id: z.number({ error: 'Elige la sucursal' }).int().positive('Elige la sucursal'),
  rol_id: z.number({ error: 'Elige el rol' }).int().positive('Elige el rol'),
  nombre_usuario: z
    .string()
    .trim()
    .min(4, 'Mínimo 4 caracteres')
    .max(50, 'Máximo 50 caracteres')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Solo letras, números, punto, guion y guion bajo'),
  contrasena: z.string().min(8, 'Mínimo 8 caracteres').max(100, 'Máximo 100 caracteres'),
  fecha_contratacion: z.iso.date('Fecha no válida').optional(),
});
export type CrearEmpleado = z.infer<typeof CrearEmpleado>;

export type EmpleadoCreado = { empleado_id: number; codigo_empleado: string; persona_id: number; usuario_id: number };

// PATCH /api/admin/usuarios/:id/rol · dbo.sp_cambiar_rol_usuario
export const CambiarRol = z.object({ rol_id: z.number().int().positive() });
export type CambiarRol = z.infer<typeof CambiarRol>;

// PATCH /api/admin/usuarios/:id/estado · dbo.sp_cambiar_estado_usuario (al desactivar se cierran sus sesiones)
export const CambiarEstadoUsuario = z.object({ estado: z.union([z.literal(0), z.literal(1)]) });
export type CambiarEstadoUsuario = z.infer<typeof CambiarEstadoUsuario>;

// POST /api/admin/usuarios/:id/restablecer-contrasena · cierra sus sesiones
export const RestablecerContrasena = z.object({
  contrasena: z.string().min(8, 'Mínimo 8 caracteres').max(100, 'Máximo 100 caracteres'),
});
export type RestablecerContrasena = z.infer<typeof RestablecerContrasena>;

// ---------- Pantalla 21 · Bitácora (dbo.vw_bitacora) ----------

// GET /api/admin/bitacora?desde=&hasta=&usuario_id=&accion=&tabla=&pagina=
export const ACCIONES_BITACORA = ['INSERT', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'] as const;
export const FiltrosBitacora = z.object({
  desde: z.iso.date().optional(),
  hasta: z.iso.date().optional(),
  usuario_id: z.coerce.number().int().positive().optional(),
  accion: z.enum(ACCIONES_BITACORA).optional(),
  tabla: z.string().trim().max(100).optional(),
  pagina: z.coerce.number().int().positive().default(1),
});
export type FiltrosBitacora = z.input<typeof FiltrosBitacora>;

export type EntradaBitacora = {
  auditoria_id: number;
  fecha_hora: string;
  usuario_id: number | null;
  nombre_usuario: string | null;
  usuario: string | null;
  rol: string | null;
  accion: string;
  tabla_afectada: string;
  registro_id: string | null;
  detalle: string | null;
};

export type PaginaBitacora = { total: number; pagina: number; por_pagina: number; filas: EntradaBitacora[]; tablas: string[] };

// ---------- Pantalla 22 · Ajustes ----------

export const CATALOGOS = ['categoria', 'editorial', 'idioma', 'formatolibro', 'formapago', 'cargo'] as const;
export type Catalogo = (typeof CATALOGOS)[number];

type ItemCatalogo = Opcion & { descripcion?: string | null; usos: number };

// GET /api/admin/ajustes
export type Ajustes = {
  tipos_cliente: { tipo_cliente_id: number; nombre: string; descripcion: string | null; limite_prestamos: number; limite_renovaciones: number; clientes: number }[];
  descuentos: {
    descuento_id: number;
    nombre: string;
    descripcion: string | null;
    tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO';
    valor: number;
    fecha_inicio: string;
    fecha_fin: string | null;
    estado: 0 | 1;
    vigente: boolean; // activo y dentro de sus fechas hoy
    tipo_cliente_id: number | null;
    tipo_cliente: string | null;
    categoria_id: number | null;
    categoria: string | null;
  }[];
  impuestos: { impuesto_id: number; nombre: string; porcentaje: number; fecha_inicio: string; fecha_fin: string | null; estado: 0 | 1; vigente: boolean }[];
  sucursales: { sucursal_id: number; nombre: string; direccion: string; telefono: string | null; empleados: number }[];
  catalogos: Record<Catalogo, ItemCatalogo[]>;
};

const fecha = z.iso.date('Fecha no válida');
const nombre = (max: number) => z.string().trim().min(1, 'Escribe el nombre').max(max, `Máximo ${max} caracteres`);

// POST /api/admin/tipos-cliente y PUT /api/admin/tipos-cliente/:id · dbo.sp_guardar_tipo_cliente
export const GuardarTipoCliente = z.object({
  nombre: nombre(40),
  descripcion: z.string().trim().max(150).optional(),
  limite_prestamos: z.number().int().min(0).max(20, 'Máximo 20'),
  limite_renovaciones: z.number().int().min(0).max(5, 'Máximo 5'),
});
export type GuardarTipoCliente = z.infer<typeof GuardarTipoCliente>;

// POST /api/admin/descuentos y PUT /api/admin/descuentos/:id · dbo.sp_guardar_descuento
export const GuardarDescuento = z
  .object({
    nombre: nombre(80),
    descripcion: z.string().trim().max(250).optional(),
    tipo_descuento: z.enum(['PORCENTAJE', 'MONTO_FIJO']),
    valor: z.number({ error: 'Escribe el valor' }).min(0, 'No puede ser negativo'),
    fecha_inicio: fecha,
    fecha_fin: fecha.nullable().optional(),
    estado: z.union([z.literal(0), z.literal(1)]).default(1),
    tipo_cliente_id: z.number().int().positive().nullable().optional(),
    categoria_id: z.number().int().positive().nullable().optional(),
  })
  .refine((d) => d.tipo_descuento !== 'PORCENTAJE' || d.valor <= 100, { message: 'Un porcentaje va de 0 a 100', path: ['valor'] })
  .refine((d) => !d.fecha_fin || d.fecha_fin >= d.fecha_inicio, { message: 'La fecha final es anterior a la inicial', path: ['fecha_fin'] });
export type GuardarDescuento = z.input<typeof GuardarDescuento>;

// POST /api/admin/impuestos y PUT /api/admin/impuestos/:id · dbo.sp_guardar_impuesto
export const GuardarImpuesto = z
  .object({
    nombre: nombre(80),
    porcentaje: z.number({ error: 'Escribe el porcentaje' }).min(0).max(100, 'Máximo 100'),
    fecha_inicio: fecha,
    fecha_fin: fecha.nullable().optional(),
    estado: z.union([z.literal(0), z.literal(1)]).default(1),
  })
  .refine((d) => !d.fecha_fin || d.fecha_fin >= d.fecha_inicio, { message: 'La fecha final es anterior a la inicial', path: ['fecha_fin'] });
export type GuardarImpuesto = z.input<typeof GuardarImpuesto>;

// POST /api/admin/sucursales y PUT /api/admin/sucursales/:id · dbo.sp_guardar_sucursal
export const GuardarSucursal = z.object({
  nombre: nombre(80),
  direccion: z.string().trim().min(1, 'Escribe la dirección').max(180, 'Máximo 180 caracteres'),
  telefono: z.string().trim().max(25).optional(),
});
export type GuardarSucursal = z.infer<typeof GuardarSucursal>;

// POST /api/admin/catalogos/:catalogo y PUT /api/admin/catalogos/:catalogo/:id · dbo.sp_guardar_catalogo
// descripcion solo se guarda en categoría y cargo
export const GuardarCatalogo = z.object({
  nombre: nombre(100),
  descripcion: z.string().trim().max(200).optional(),
});
export type GuardarCatalogo = z.infer<typeof GuardarCatalogo>;
