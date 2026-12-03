import { z } from 'zod';

// ============================================================
// Pantalla 16 · Clientes y credenciales (Bloque 4)
// Contratos de las rutas del mostrador para clientes.
// Los esquemas siguen dbo.sp_registrar_cliente y dbo.sp_renovar_credencial
// (documentacion/contratos-sp.md). Mientras no existan las rutas,
// la app usa datos de prueba (// MOCK en src/api/clientes.ts).
// ============================================================

export const TIPOS_TELEFONO = { P: 'Personal', L: 'Laboral', F: 'Fijo' } as const;
export const GENEROS = { M: 'Masculino', F: 'Femenino' } as const;
export const ESTADOS_CREDENCIAL = ['ACTIVA', 'VENCIDA', 'SUSPENDIDA'] as const;
export type EstadoCredencial = (typeof ESTADOS_CREDENCIAL)[number];

const opcional = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).optional();

// PUT /api/clientes/:id  (RF-16.3) · los mismos datos que pide el registro
// PROPUESTA a Bloque 1: todavía no hay SP para editar; podría ser sp_editar_cliente.
export const DatosCliente = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre').max(60, 'Máximo 60 caracteres'),
  segundo_nombre: opcional(60),
  apellido: z.string().trim().min(1, 'Escribe el apellido').max(60, 'Máximo 60 caracteres'),
  segundo_apellido: opcional(60),
  correo: z.email('Correo no válido').max(120, 'Máximo 120 caracteres'),
  genero: z.enum(['M', 'F']).optional(),
  fecha_nacimiento: z.iso.date('Fecha no válida').optional(),
  telefono: z.string().trim().regex(/^\+?[\d\s-]{8,25}$/, 'Teléfono no válido (ej. 9999-9999)'),
  tipo_telefono: z.enum(['P', 'L', 'F']),
  tipo_cliente_id: z.number({ error: 'Elige el tipo de cliente' }).int().positive('Elige el tipo de cliente'),
});
export type DatosCliente = z.infer<typeof DatosCliente>;

// POST /api/clientes  (RF-16.1 · dbo.sp_registrar_cliente)
// La contraseña viaja a la API, que calcula el hash (@contrasena_hash).
export const RegistrarCliente = DatosCliente.extend({
  nombre_usuario: z
    .string()
    .trim()
    .min(4, 'Mínimo 4 caracteres')
    .max(50, 'Máximo 50 caracteres')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Solo letras, números, punto, guion y guion bajo'),
  contrasena: z.string().min(8, 'Mínimo 8 caracteres').max(100, 'Máximo 100 caracteres'),
});
export type RegistrarCliente = z.infer<typeof RegistrarCliente>;

export type ClienteRegistrado = {
  cliente_id: number;
  persona_id: number;
  credencial_id: number;
  usuario_id: number;
  fecha_vencimiento: string; // de la credencial
};

// POST /api/clientes/:id/credencial  (RF-16.5 · dbo.sp_renovar_credencial)
export const ACCIONES_CREDENCIAL = ['RENOVAR', 'SUSPENDER', 'REACTIVAR'] as const;
export const CambiarCredencial = z.object({ accion: z.enum(ACCIONES_CREDENCIAL) });
export type CambiarCredencial = z.infer<typeof CambiarCredencial>;
export type CredencialActualizada = { credencial_id: number; estado: EstadoCredencial; fecha_vencimiento: string };

// GET /api/tipos-cliente
export type TipoCliente = { tipo_cliente_id: number; nombre: string; limite_prestamos: number };

// GET /api/clientes?texto=&tipo=&credencial=  (RF-16.2)
// "texto" busca en nombre, correo, teléfono y número de cliente.
export type FiltrosClientes = {
  texto: string;
  tipo_cliente_id: number | null;
  credencial: EstadoCredencial | 'SIN' | null; // SIN = no tiene credencial
};

export type ClienteFila = {
  cliente_id: number;
  nombre_completo: string;
  correo: string | null;
  telefono: string | null;
  tipo_cliente: string;
  credencial: { credencial_id: number; estado: EstadoCredencial; fecha_vencimiento: string } | null;
  prestamos_activos: number;
  multas_pendientes: number; // monto en lempiras
};

// GET /api/clientes/:id  (RF-16.3, RF-16.5)
export type ClienteDetalle = ClienteFila &
  Omit<DatosCliente, 'correo'> & {
    correo: string;
    fecha_registro: string;
    nombre_usuario: string;
    limite_prestamos: number;
  };

// DELETE /api/clientes/:id  (RF-16.4)
// PROPUESTA a Bloque 1: no hay SP; solo se permite si el cliente no tiene
// préstamos activos ni multas pendientes (no se borra su historial).

// GET /api/clientes/:id/historial  (RF-16.6 · dbo.fn_historial_cliente)
export type MovimientoCliente = {
  tipo_movimiento: 'COMPRA' | 'PRÉSTAMO';
  fecha_movimiento: string;
  numero_documento: number;
  libro_id: number;
  titulo: string;
  cantidad: number;
  monto_total: number | null;
  fecha_limite_devolucion: string | null;
  fecha_devolucion: string | null;
  situacion: 'COMPRADO' | 'DEVUELTO' | 'RETRASADO' | 'VIGENTE';
};
