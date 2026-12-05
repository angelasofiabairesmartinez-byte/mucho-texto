import { z } from 'zod';

// ============================================================
// Pantalla 21 · Usuarios y bitácora (Bloque 4)
// Contratos de las rutas que usa la pantalla. Son una PROPUESTA para
// Bloque 2; mientras no existan, la app usa datos de prueba
// (// MOCK en apps/web/src/api/usuariosBitacora.ts).
// Tablas: dbo.usuario, dbo.rol, dbo.empleado, dbo.persona, dbo.cargo,
// dbo.auditoria (y auth_user / auth_account de Better Auth para la contraseña).
// ============================================================

type Opcion = { id: number; nombre: string };

// GET /api/usuarios/opciones
export type OpcionesUsuarios = {
  roles: (Opcion & { descripcion: string | null })[];
  cargos: Opcion[];
};

export const ROL_CLIENTE = 'Cliente';

// ---------- RF-21.1 Listar cuentas ----------

export const TIPOS_CUENTA = { EMPLEADO: 'Empleado', CLIENTE: 'Cliente' } as const;
export type TipoCuenta = keyof typeof TIPOS_CUENTA;

// GET /api/usuarios?texto=&rol_id=&estado=&tipo=
export type FiltrosCuentas = {
  texto: string; // usuario, nombre o correo
  rol_id: number | null;
  estado: 0 | 1 | null; // usuario.estado (1 activo, 0 inactivo)
  tipo: TipoCuenta | null;
};

export type Cuenta = {
  usuario_id: number;
  nombre_usuario: string;
  nombre_completo: string;
  correo: string | null; // persona.correo: con él se inicia sesión
  tipo: TipoCuenta; // EMPLEADO si la persona está en dbo.empleado; CLIENTE si está en dbo.cliente
  rol_id: number;
  rol: string;
  estado: 0 | 1;
  fecha_creacion: string; // DATETIME2 (YYYY-MM-DD HH:mm:ss)
  ultimo_acceso: string | null; // auditoria más reciente con accion = LOGIN
  empleado_id: number | null;
  codigo_empleado: string | null;
  cargo: string | null;
};

// ---------- RF-21.2 Crear cuenta ----------

// Solo para empleados que todavía no tienen cuenta (UQ_usuario_persona_id).
// Las cuentas de clientes se crean solas al registrarse (pantalla 02 o la 16).
// POST /api/usuarios · Respuesta: CuentaCreada
export const CrearCuenta = z.object({
  empleado_id: z.number({ error: 'Elige el empleado' }).int().positive('Elige el empleado'),
  nombre_usuario: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Mínimo 3 caracteres')
    .max(50, 'Máximo 50 caracteres')
    .regex(/^[a-z0-9._]+$/, 'Solo letras sin tilde, números, punto y guion bajo'),
  rol_id: z.number({ error: 'Elige el rol' }).int().positive('Elige el rol'),
});
export type CrearCuenta = z.infer<typeof CrearCuenta>;

// La contraseña temporal se muestra UNA sola vez; la API guarda solo el hash.
export type CuentaCreada = { cuenta: Cuenta; contrasena_temporal: string };

// ---------- RF-21.3 Cambiar rol · RF-21.4 Activar o desactivar ----------

// PATCH /api/usuarios/:id/rol
export const CambiarRol = z.object({ rol_id: z.number().int().positive('Elige el rol') });
export type CambiarRol = z.infer<typeof CambiarRol>;

// PATCH /api/usuarios/:id/estado
// Al desactivar, la API también cierra sus sesiones abiertas (auth_session).
export const CambiarEstadoCuenta = z.object({ estado: z.union([z.literal(0), z.literal(1)]) });
export type CambiarEstadoCuenta = z.infer<typeof CambiarEstadoCuenta>;

// Reglas (la API debe validarlas igual):
// - Nadie cambia su propio rol ni desactiva su propia cuenta.
// - Siempre queda al menos un Administrador activo.
// - Una cuenta de cliente siempre tiene el rol Cliente, y una de empleado nunca.

// ---------- RF-21.5 Restablecer contraseña ----------

// POST /api/usuarios/:id/restablecer-contrasena
export type ContrasenaRestablecida = { usuario_id: number; contrasena_temporal: string };

// ---------- RF-21.6 Empleados ----------

// GET /api/empleados?texto=&cargo_id=
export type FiltrosEmpleados = { texto: string; cargo_id: number | null };

export type Empleado = {
  empleado_id: number;
  codigo_empleado: string;
  nombre_completo: string;
  correo: string | null;
  cargo_id: number;
  cargo: string;
  fecha_contratacion: string; // YYYY-MM-DD
  // Su cuenta, si tiene
  usuario_id: number | null;
  nombre_usuario: string | null;
  rol: string | null;
  estado_cuenta: 0 | 1 | null;
};

const opcional = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).optional();

// POST /api/empleados · Respuesta: Empleado
// Crea la persona y el empleado; el código (EMP-031) lo pone la API.
export const RegistrarEmpleado = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre').max(60, 'Máximo 60 caracteres'),
  segundo_nombre: opcional(60),
  apellido: z.string().trim().min(1, 'Escribe el apellido').max(60, 'Máximo 60 caracteres'),
  segundo_apellido: opcional(60),
  correo: z.email('Correo no válido').max(120, 'Máximo 120 caracteres'),
  genero: z.enum(['M', 'F']).optional(),
  fecha_nacimiento: z.iso.date('Fecha no válida').optional(),
  cargo_id: z.number({ error: 'Elige el cargo' }).int().positive('Elige el cargo'),
  fecha_contratacion: z.iso.date('Fecha no válida'),
});
export type RegistrarEmpleado = z.infer<typeof RegistrarEmpleado>;

// ---------- RF-21.7 Bitácora (dbo.auditoria) ----------

export const ACCIONES_BITACORA = ['INSERT', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'] as const;
export type AccionBitacora = (typeof ACCIONES_BITACORA)[number];

// GET /api/auditoria?usuario=&accion=&tabla=&desde=&hasta=&pagina=
export type FiltrosBitacora = {
  usuario: string; // nombre de usuario (contiene)
  accion: AccionBitacora | null;
  tabla: string | null;
  desde: string | null; // YYYY-MM-DD
  hasta: string | null;
  pagina: number; // desde 1
};

export type FilaBitacora = {
  auditoria_id: number;
  fecha_hora: string; // DATETIME2 (YYYY-MM-DD HH:mm:ss)
  usuario_id: number | null;
  nombre_usuario: string | null; // null = acción del sistema
  accion: AccionBitacora;
  tabla_afectada: string;
  registro_id: string | null;
  detalle: string | null;
};

export type PaginaBitacora = {
  filas: FilaBitacora[];
  total: number;
  pagina: number;
  por_pagina: number;
  tablas: string[]; // tablas que aparecen en la bitácora (para el filtro)
};
