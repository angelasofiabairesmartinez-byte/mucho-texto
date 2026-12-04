import { z } from 'zod';

// ============================================================
// Pantalla 19 · Compras y proveedores (Bloque 4)
// Contratos de las rutas que usa la pantalla. Registrar la compra
// usa la ruta real POST /api/compras/proveedor (RegistrarCompraProveedor
// en compras.ts, dbo.sp_registrar_compra_proveedor). Las demás son una
// PROPUESTA para Bloque 2; mientras no existan, la app usa datos de
// prueba (// MOCK en apps/web/src/api/comprasProveedores.ts).
// ============================================================

type Opcion = { id: number; nombre: string };

// GET /api/compras/opciones
export type OpcionesCompras = {
  sucursal: Opcion; // la del empleado que inició sesión (se propone por defecto)
  sucursales: Opcion[];
};

// ---------- RF-19.1 Gestión de proveedores (tabla dbo.proveedor) ----------

// GET /api/proveedores?texto=
export type Proveedor = {
  proveedor_id: number;
  nombre: string;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  compras: number; // cuántas compras se le han hecho
  ultima_compra: string | null; // fecha (YYYY-MM-DD) de la compra más reciente
};

const opcional = (max: number, mensaje: string) => z.string().trim().max(max, mensaje).optional();

// POST /api/proveedores y PUT /api/proveedores/:id
// PROPUESTA a Bloque 1: todavía no hay SP para crear o editar proveedores
// (la ruta puede escribir en dbo.proveedor directo con Prisma).
export const DatosProveedor = z.object({
  nombre: z.string().trim().min(3, 'Escribe el nombre del proveedor').max(100, 'Máximo 100 caracteres'),
  telefono: opcional(25, 'Máximo 25 caracteres'),
  correo: z.email('Correo no válido').max(120, 'Máximo 120 caracteres').optional(),
  direccion: opcional(180, 'Máximo 180 caracteres'),
});
export type DatosProveedor = z.infer<typeof DatosProveedor>;

// DELETE /api/proveedores/:id
// Solo si no tiene compras (fk_compra_proveedor no deja borrarlo y se pierde el historial).

// ---------- RF-19.2 Nueva compra ----------

// GET /api/compras/libros?buscar=  · libros que se pueden comprar
export type LibroCompra = {
  libro_id: number;
  titulo: string;
  isbn: string | null;
  autores: string;
  ultimo_costo: number | null; // costo_unitario de la compra más reciente (dbo.detallecompra)
  disponible_sucursal: number; // existencia en la sucursal elegida (dbo.inventariosucursal)
};

// RF-19.3 Registrar compra: POST /api/compras/proveedor
// Cuerpo: RegistrarCompraProveedor · Respuesta: CompraProveedorRegistrada (compras.ts)

// ---------- RF-19.4 Compras recientes ----------

// GET /api/compras?proveedor_id=&texto=
export type FiltrosCompras = {
  proveedor_id: number | null;
  texto: string; // número de factura o número de compra
};

export type CompraResumen = {
  compra_proveedor_id: number;
  fecha_compra: string; // YYYY-MM-DD
  numero_factura: string | null;
  proveedor_id: number;
  proveedor: string;
  empleado: string; // quien la registró
  libros: number; // líneas del detalle
  unidades: number;
  total: number;
};

// GET /api/compras/:id
export type CompraDetalle = CompraResumen & {
  lineas: {
    libro_id: number;
    titulo: string;
    cantidad: number;
    costo_unitario: number;
    subtotal: number;
  }[];
};
