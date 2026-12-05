// Pantalla 19 · Compras y proveedores (Bloque 4). La compra se registra con
// POST /api/compras/proveedor (módulo compras, sp_registrar_compra_proveedor).
import type { CompraDetalle, CompraResumen, DatosProveedor, LibroCompra, OpcionesCompras, Proveedor } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import { sucursalDelEmpleado } from '../existencias/existencias.servicio.js';

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const numONulo = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const dia = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString().slice(0, 10) : String(f).slice(0, 10));

export async function opcionesCompras(empleadoId: number): Promise<OpcionesCompras> {
  const sucursal = await sucursalDelEmpleado(empleadoId);
  const sucursales = await prisma.$queryRaw<{ id: number; nombre: string }[]>`
    SELECT s.id, s.nombre FROM dbo.sucursal s ORDER BY s.nombre`;
  return { sucursal, sucursales };
}

// ---------- RF-19.1 Proveedores (vw_proveedores) ----------
type FilaProveedor = Omit<Proveedor, 'ultima_compra' | 'compras'> & { compras: number; ultima_compra: Date | null };
const aProveedor = (p: FilaProveedor): Proveedor => ({ ...p, compras: num(p.compras), ultima_compra: dia(p.ultima_compra) });

export async function listarProveedores(texto?: string): Promise<Proveedor[]> {
  const patron = texto?.trim() ? `%${texto.trim()}%` : null;
  const numero = texto?.trim() && /^\d{1,9}$/.test(texto.trim()) ? Number(texto.trim()) : null;
  const filas = await prisma.$queryRaw<FilaProveedor[]>`
    SELECT v.proveedor_id, v.nombre, v.telefono, v.correo, v.direccion, v.compras, v.ultima_compra
    FROM dbo.vw_proveedores v
    WHERE ${patron} IS NULL
       OR v.proveedor_id = ${numero}
       OR v.nombre LIKE ${patron}
       OR v.telefono LIKE ${patron}
       OR v.correo LIKE ${patron}
       OR v.direccion LIKE ${patron}
    ORDER BY v.nombre`;
  return filas.map(aProveedor);
}

async function unProveedor(id: number) {
  const [p] = await prisma.$queryRaw<FilaProveedor[]>`
    SELECT v.proveedor_id, v.nombre, v.telefono, v.correo, v.direccion, v.compras, v.ultima_compra
    FROM dbo.vw_proveedores v
    WHERE v.proveedor_id = ${id}`;
  if (!p) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El proveedor no existe.');
  return aProveedor(p);
}

const regla = (mensaje: string) => new ErrorApp(400, 'REGLA_NEGOCIO', mensaje);
const limpio = (v?: string | null) => v?.trim() || null;

async function nombreLibre(nombre: string, id: number | null) {
  const [usado] = await prisma.$queryRaw<{ id: number }[]>`
    SELECT TOP (1) p.id FROM dbo.proveedor p WHERE p.nombre = ${nombre} AND p.id <> ${id ?? 0}`;
  if (usado) throw regla('Ya existe un proveedor con ese nombre.');
}

export async function registrarProveedor(d: DatosProveedor) {
  const nombre = d.nombre.trim();
  await nombreLibre(nombre, null);
  const [r] = await prisma.$queryRaw<{ id: number }[]>`
    INSERT INTO dbo.proveedor (nombre, telefono, correo, direccion)
    OUTPUT INSERTED.id
    VALUES (${nombre}, ${limpio(d.telefono)}, ${limpio(d.correo)}, ${limpio(d.direccion)})`;
  return unProveedor(r!.id);
}

export async function editarProveedor(id: number, d: DatosProveedor) {
  await unProveedor(id);
  const nombre = d.nombre.trim();
  await nombreLibre(nombre, id);
  await prisma.$executeRaw`
    UPDATE dbo.proveedor
    SET nombre = ${nombre}, telefono = ${limpio(d.telefono)}, correo = ${limpio(d.correo)}, direccion = ${limpio(d.direccion)}
    WHERE id = ${id}`;
  return unProveedor(id);
}

// Un proveedor con compras no se borra, para no perder el historial
export async function eliminarProveedor(id: number) {
  const p = await unProveedor(id);
  if (p.compras > 0) throw regla('El proveedor tiene compras registradas; no se puede borrar para no perder el historial.');
  await prisma.$executeRaw`DELETE FROM dbo.proveedor WHERE id = ${id}`;
  return null;
}

// ---------- RF-19.2 Libros que se pueden comprar ----------
export async function librosCompra(buscar: string, sucursalId: number): Promise<LibroCompra[]> {
  const texto = buscar.trim();
  if (!texto) return [];
  const patron = `%${texto}%`;
  const numero = /^\d{1,9}$/.test(texto) ? Number(texto) : null;
  const filas = await prisma.$queryRaw<
    { libro_id: number; titulo: string; isbn: string | null; autores: string | null; ultimo_costo: unknown; disponible_sucursal: number }[]
  >`
    SELECT TOP (8) v.libro_id, v.titulo, v.isbn, v.autores, uc.costo_unitario AS ultimo_costo,
           ISNULL(i.cantidad_disponible, 0) AS disponible_sucursal
    FROM dbo.vw_inventario_libros v
      LEFT JOIN dbo.inventariosucursal i ON i.libro_id = v.libro_id AND i.sucursal_id = ${sucursalId}
      OUTER APPLY (SELECT TOP (1) dc.costo_unitario
                   FROM dbo.detallecompra dc
                     INNER JOIN dbo.compraproveedor c ON c.id = dc.compra_proveedor_id
                   WHERE dc.libro_id = v.libro_id
                   ORDER BY c.fecha_compra DESC, c.id DESC) uc
    WHERE v.libro_id = ${numero}
       OR v.titulo LIKE ${patron}
       OR v.autores LIKE ${patron}
       OR REPLACE(v.isbn, N'-', N'') LIKE REPLACE(${patron}, N'-', N'')
    ORDER BY CASE WHEN v.libro_id = ${numero} THEN 0 ELSE 1 END, v.titulo`;
  return filas.map((l) => ({
    ...l,
    autores: l.autores ?? '',
    ultimo_costo: numONulo(l.ultimo_costo),
    disponible_sucursal: num(l.disponible_sucursal),
  }));
}

// ---------- RF-19.4 Compras recientes (vw_compras_proveedor) ----------
type FilaCompra = Omit<CompraResumen, 'fecha_compra' | 'total'> & { fecha_compra: Date; total: unknown };
const aCompra = (c: FilaCompra): CompraResumen => ({
  ...c,
  fecha_compra: dia(c.fecha_compra)!,
  libros: num(c.libros),
  unidades: num(c.unidades),
  total: num(c.total),
});

export async function listarCompras(f: { proveedor_id?: number; texto?: string }): Promise<CompraResumen[]> {
  const texto = f.texto?.trim().replace(/^#/, '') || null;
  const numero = texto && /^\d{1,9}$/.test(texto) ? Number(texto) : null;
  const patron = texto ? `%${texto}%` : null;
  const filas = await prisma.$queryRaw<FilaCompra[]>`
    SELECT TOP (100) c.compra_proveedor_id, c.fecha_compra, c.numero_factura, c.proveedor_id, c.proveedor, c.empleado,
           c.libros, c.unidades, c.total
    FROM dbo.vw_compras_proveedor c
    WHERE (${f.proveedor_id ?? null} IS NULL OR c.proveedor_id = ${f.proveedor_id ?? null})
      AND (${patron} IS NULL OR c.compra_proveedor_id = ${numero} OR c.numero_factura LIKE ${patron})
    ORDER BY c.fecha_compra DESC, c.compra_proveedor_id DESC`;
  return filas.map(aCompra);
}

export async function detalleCompra(id: number): Promise<CompraDetalle> {
  const [c] = await prisma.$queryRaw<FilaCompra[]>`
    SELECT c.compra_proveedor_id, c.fecha_compra, c.numero_factura, c.proveedor_id, c.proveedor, c.empleado,
           c.libros, c.unidades, c.total
    FROM dbo.vw_compras_proveedor c
    WHERE c.compra_proveedor_id = ${id}`;
  if (!c) throw new ErrorApp(404, 'NO_ENCONTRADO', 'La compra no existe.');
  const lineas = await prisma.$queryRaw<{ libro_id: number; titulo: string; cantidad: number; costo_unitario: unknown }[]>`
    SELECT dc.libro_id, l.titulo, dc.cantidad, dc.costo_unitario
    FROM dbo.detallecompra dc
      INNER JOIN dbo.libro l ON l.id = dc.libro_id
    WHERE dc.compra_proveedor_id = ${id}
    ORDER BY dc.id`;
  return {
    ...aCompra(c),
    lineas: lineas.map((x) => {
      const costo = num(x.costo_unitario);
      const cantidad = num(x.cantidad);
      return { libro_id: x.libro_id, titulo: x.titulo, cantidad, costo_unitario: costo, subtotal: Math.round(cantidad * costo * 100) / 100 };
    }),
  };
}
