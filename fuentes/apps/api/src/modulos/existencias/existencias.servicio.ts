// Pantalla 17 · Catálogo e inventario (Bloque 4): libros, ejemplares,
// incidencias y movimientos de inventario.
import {
  STOCK_MINIMO,
  type DatosLibro,
  type Ejemplar,
  type EstadoIncidencia,
  type Incidencia,
  type LibroDetalle,
  type LibroInventario,
  type MovimientoInventario,
  type NuevoEjemplar,
  type OpcionesInventario,
  type ReportarIncidencia,
  type TipoMovimiento,
} from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import { empleadoSesion } from '../mostrador/mostrador.servicio.js';

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const numONulo = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const dia = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString().slice(0, 10) : String(f).slice(0, 10));
const fechaHora = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString() : String(f));

type Opcion = { id: number; nombre: string };

// La sucursal del empleado; si no tiene, la primera
export async function sucursalDelEmpleado(empleadoId: number): Promise<Opcion> {
  const e = await empleadoSesion(empleadoId);
  const [s] = await prisma.$queryRaw<Opcion[]>`
    SELECT TOP (1) s.id, s.nombre
    FROM dbo.sucursal s
    WHERE ${e.sucursal_id} IS NULL OR s.id = ${e.sucursal_id}
    ORDER BY s.id`;
  if (!s) throw new ErrorApp(409, 'SIN_SUCURSAL', 'No hay sucursales registradas');
  return s;
}

export async function opcionesInventario(empleadoId: number): Promise<OpcionesInventario & { ubicaciones: Opcion[] }> {
  const sucursal = await sucursalDelEmpleado(empleadoId);
  const [sucursales, categorias, editoriales, idiomas, formatos, estados, ubicaciones] = await Promise.all([
    prisma.$queryRaw<Opcion[]>`SELECT s.id, s.nombre FROM dbo.sucursal s ORDER BY s.nombre`,
    prisma.$queryRaw<Opcion[]>`SELECT c.id, c.nombre FROM dbo.categoria c ORDER BY c.nombre`,
    prisma.$queryRaw<Opcion[]>`SELECT e.id, e.nombre FROM dbo.editorial e ORDER BY e.nombre`,
    prisma.$queryRaw<Opcion[]>`SELECT i.id, i.nombre FROM dbo.idioma i ORDER BY i.nombre`,
    prisma.$queryRaw<Opcion[]>`SELECT f.id, f.nombre FROM dbo.formatolibro f ORDER BY f.nombre`,
    prisma.$queryRaw<Opcion[]>`SELECT ee.id, ee.nombre FROM dbo.estadoejemplar ee ORDER BY ee.id`,
    // Cubículos de la sucursal, para ubicar un ejemplar nuevo
    prisma.$queryRaw<Opcion[]>`
      SELECT cu.id, CONCAT(es.codigo, N' · ', cu.codigo) AS nombre
      FROM dbo.cubiculo cu
        INNER JOIN dbo.estante es ON es.id = cu.estante_id
      WHERE es.sucursal_id = ${sucursal.id}
      ORDER BY es.codigo, cu.codigo`,
  ]);
  return { sucursal, sucursales, categorias, editoriales, idiomas, formatos, estados_ejemplar: estados, ubicaciones };
}

// RF-17.3 · Búsqueda de libros con existencias de la sucursal y de todas
export async function librosInventario(
  empleadoId: number,
  f: { texto?: string; categoria_id?: number; solo?: 'POCO_STOCK' | 'INCIDENCIAS' },
): Promise<LibroInventario[]> {
  const sucursal = await sucursalDelEmpleado(empleadoId);
  const texto = f.texto?.trim() ? `%${f.texto.trim()}%` : null;
  const numero = f.texto?.trim() && /^\d{1,9}$/.test(f.texto.trim()) ? Number(f.texto.trim()) : null;
  const categoria = f.categoria_id ?? null;
  const solo = f.solo ?? null;

  const filas = await prisma.$queryRaw<
    { libro_id: number; titulo: string; isbn: string | null; autores: string | null; categoria: string | null; precio_venta: unknown;
      disponible_sucursal: number; disponible_total: number; ejemplares: number; incidencias_abiertas: number }[]
  >`
    SELECT TOP (200) v.libro_id, v.titulo, v.isbn, v.autores, v.categorias AS categoria, v.precio_venta,
           ISNULL(s.cantidad_disponible, 0) AS disponible_sucursal,
           v.stock_disponible AS disponible_total,
           v.total_ejemplares AS ejemplares,
           ISNULL(inc.abiertas, 0) AS incidencias_abiertas
    FROM dbo.vw_inventario_libros v
      LEFT JOIN dbo.inventariosucursal s ON s.libro_id = v.libro_id AND s.sucursal_id = ${sucursal.id}
      LEFT JOIN (SELECT e.libro_id, COUNT(*) AS abiertas
                 FROM dbo.incidenciaejemplar ie
                   INNER JOIN dbo.ejemplar e ON e.id = ie.ejemplar_id
                 WHERE ie.estado <> N'RESUELTA'
                 GROUP BY e.libro_id) inc ON inc.libro_id = v.libro_id
    WHERE (${texto} IS NULL
           OR v.libro_id = ${numero}
           OR v.titulo LIKE ${texto}
           OR v.autores LIKE ${texto}
           OR REPLACE(v.isbn, N'-', N'') LIKE REPLACE(${texto}, N'-', N''))
      AND (${categoria} IS NULL
           OR EXISTS (SELECT 1 FROM dbo.librocategoria lc WHERE lc.libro_id = v.libro_id AND lc.categoria_id = ${categoria}))
      AND (${solo} IS NULL
           OR (${solo} = N'POCO_STOCK' AND ISNULL(s.cantidad_disponible, 0) < ${STOCK_MINIMO})
           OR (${solo} = N'INCIDENCIAS' AND ISNULL(inc.abiertas, 0) > 0))
    ORDER BY v.titulo`;

  return filas.map((l) => ({
    ...l,
    autores: l.autores ?? '',
    categoria: l.categoria ?? '',
    precio_venta: numONulo(l.precio_venta),
    disponible_sucursal: num(l.disponible_sucursal),
    disponible_total: num(l.disponible_total),
    ejemplares: num(l.ejemplares),
    incidencias_abiertas: num(l.incidencias_abiertas),
  }));
}

export async function detalleLibro(libroId: number): Promise<LibroDetalle> {
  const [l] = await prisma.$queryRaw<
    { libro_id: number; titulo: string; descripcion: string | null; precio_venta: unknown; permite_digital: number; isbn: string | null;
      numero_edicion: string | null; anio_publicacion: unknown; editorial_id: number; editorial: string; idioma_id: number; idioma: string;
      formato_libro_id: number; formato: string; autores: string | null; categoria_id: number | null; categoria: string | null }[]
  >`
    SELECT l.id AS libro_id, l.titulo, l.descripcion, l.precio_venta, l.permite_digital,
           ed.isbn, ed.numero_edicion, ed.anio_publicacion,
           ed.editorial_id, eo.nombre AS editorial, ed.idioma_id, i.nombre AS idioma, ed.formato_libro_id, fl.nombre AS formato,
           v.autores, ca.categoria_id, ca.categoria
    FROM dbo.libro l
      INNER JOIN dbo.edicion ed ON ed.id = l.edicion_id
      INNER JOIN dbo.editorial eo ON eo.id = ed.editorial_id
      INNER JOIN dbo.idioma i ON i.id = ed.idioma_id
      INNER JOIN dbo.formatolibro fl ON fl.id = ed.formato_libro_id
      INNER JOIN dbo.vw_inventario_libros v ON v.libro_id = l.id
      OUTER APPLY (SELECT TOP (1) c.id AS categoria_id, c.nombre AS categoria
                   FROM dbo.librocategoria lc
                     INNER JOIN dbo.categoria c ON c.id = lc.categoria_id
                   WHERE lc.libro_id = l.id
                   ORDER BY c.id) ca
    WHERE l.id = ${libroId}`;
  if (!l) throw new ErrorApp(404, 'NO_ENCONTRADO', `No existe un libro con el número ${libroId}.`);

  const stock = await prisma.$queryRaw<{ sucursal_id: number; sucursal: string; disponible: number; danada: number; reservada: number; actualizado: Date }[]>`
    SELECT s.id AS sucursal_id, s.nombre AS sucursal, i.cantidad_disponible AS disponible, i.cantidad_danada AS danada,
           i.cantidad_reservada AS reservada, i.fecha_actualizacion AS actualizado
    FROM dbo.inventariosucursal i
      INNER JOIN dbo.sucursal s ON s.id = i.sucursal_id
    WHERE i.libro_id = ${libroId}
    ORDER BY s.nombre`;

  return {
    libro_id: l.libro_id,
    titulo: l.titulo,
    descripcion: l.descripcion ?? undefined,
    autores: l.autores ?? '',
    categoria_id: l.categoria_id ?? 0,
    categoria: l.categoria ?? '',
    isbn: l.isbn ?? undefined,
    numero_edicion: l.numero_edicion ?? undefined,
    anio_publicacion: numONulo(l.anio_publicacion) ?? undefined,
    editorial_id: l.editorial_id,
    editorial: l.editorial,
    idioma_id: l.idioma_id,
    idioma: l.idioma,
    formato_libro_id: l.formato_libro_id,
    formato: l.formato,
    precio_venta: numONulo(l.precio_venta) ?? undefined,
    permite_digital: num(l.permite_digital) === 1,
    stock: stock.map((s) => ({
      ...s,
      disponible: num(s.disponible),
      danada: num(s.danada),
      reservada: num(s.reservada),
      actualizado: fechaHora(s.actualizado)!,
    })),
  };
}

// RF-17.1 · sp_registrar_libro
export async function registrarLibro(d: DatosLibro) {
  const [r] = await prisma.$queryRaw<{ libro_id: number }[]>`
    EXEC dbo.sp_registrar_libro
      @titulo = ${d.titulo}, @descripcion = ${d.descripcion || null}, @autores = ${d.autores},
      @categoria_id = ${d.categoria_id}, @isbn = ${d.isbn || null}, @numero_edicion = ${d.numero_edicion || null},
      @anio_publicacion = ${d.anio_publicacion ?? null}, @editorial_id = ${d.editorial_id}, @idioma_id = ${d.idioma_id},
      @formato_libro_id = ${d.formato_libro_id}, @precio_venta = ${d.precio_venta ?? null}, @permite_digital = ${d.permite_digital ? 1 : 0}`;
  if (!r) throw new ErrorApp(500, 'LIBRO_SIN_RESULTADO', 'El procedimiento no devolvió el libro');
  return detalleLibro(r.libro_id);
}

// RF-17.2 · sp_editar_libro
export async function editarLibro(libroId: number, d: DatosLibro) {
  await prisma.$queryRaw`
    EXEC dbo.sp_editar_libro
      @libro_id = ${libroId},
      @titulo = ${d.titulo}, @descripcion = ${d.descripcion || null}, @autores = ${d.autores},
      @categoria_id = ${d.categoria_id}, @isbn = ${d.isbn || null}, @numero_edicion = ${d.numero_edicion || null},
      @anio_publicacion = ${d.anio_publicacion ?? null}, @editorial_id = ${d.editorial_id}, @idioma_id = ${d.idioma_id},
      @formato_libro_id = ${d.formato_libro_id}, @precio_venta = ${d.precio_venta ?? null}, @permite_digital = ${d.permite_digital ? 1 : 0}`;
  return detalleLibro(libroId);
}

// RF-17.2 · sp_eliminar_libro
export async function eliminarLibro(libroId: number) {
  await prisma.$queryRaw`EXEC dbo.sp_eliminar_libro @libro_id = ${libroId}`;
  return null;
}

// ------------------------------------------------------------
// RF-17.4 Ejemplares
// ------------------------------------------------------------
export async function ejemplaresLibro(libroId: number): Promise<Ejemplar[]> {
  const filas = await prisma.$queryRaw<
    (Omit<Ejemplar, 'fecha_adquisicion' | 'precio_adquisicion'> & { fecha_adquisicion: Date | null; precio_adquisicion: unknown })[]
  >`
    SELECT e.id AS ejemplar_id, e.codigo_barras, ISNULL(s.nombre, N'Sin ubicar') AS sucursal,
           CASE WHEN cu.id IS NULL THEN NULL ELSE CONCAT(es.codigo, N' · ', cu.codigo) END AS ubicacion,
           e.estado_ejemplar_id, ee.nombre AS estado, e.fecha_adquisicion, e.precio_adquisicion
    FROM dbo.ejemplar e
      INNER JOIN dbo.estadoejemplar ee ON ee.id = e.estado_ejemplar_id
      LEFT JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
      LEFT JOIN dbo.estante es ON es.id = cu.estante_id
      LEFT JOIN dbo.sucursal s ON s.id = es.sucursal_id
    WHERE e.libro_id = ${libroId}
    ORDER BY s.nombre, e.codigo_barras`;
  return filas.map((e) => ({ ...e, fecha_adquisicion: dia(e.fecha_adquisicion), precio_adquisicion: numONulo(e.precio_adquisicion) }));
}

// sp_registrar_ejemplar: queda en la sucursal del empleado y suma 1 a sus existencias
export async function agregarEjemplar(libroId: number, d: NuevoEjemplar, empleadoId: number) {
  const sucursal = await sucursalDelEmpleado(empleadoId);
  const [r] = await prisma.$queryRaw<{ ejemplar_id: number; cantidad_disponible: number }[]>`
    EXEC dbo.sp_registrar_ejemplar
      @libro_id = ${libroId}, @sucursal_id = ${sucursal.id}, @empleado_id = ${empleadoId},
      @codigo_barras = ${d.codigo_barras}, @ubicacion = ${d.ubicacion || null}, @precio_adquisicion = ${d.precio_adquisicion ?? null}`;
  if (!r) throw new ErrorApp(500, 'EJEMPLAR_SIN_RESULTADO', 'El procedimiento no devolvió el ejemplar');
  return { ejemplar_id: r.ejemplar_id, cantidad_disponible: num(r.cantidad_disponible) };
}

// sp_cambiar_estado_ejemplar
export async function cambiarEstadoEjemplar(ejemplarId: number, estadoId: number) {
  await prisma.$queryRaw`EXEC dbo.sp_cambiar_estado_ejemplar @ejemplar_id = ${ejemplarId}, @estado_ejemplar_id = ${estadoId}`;
  return null;
}

// ------------------------------------------------------------
// RF-17.5 Incidencias
// ------------------------------------------------------------
export async function incidenciasLibro(libroId: number): Promise<Incidencia[]> {
  const filas = await prisma.$queryRaw<
    (Omit<Incidencia, 'fecha_reporte' | 'fecha_resolucion'> & { fecha_reporte: Date; fecha_resolucion: Date | null })[]
  >`
    SELECT ie.id AS incidencia_id, ie.ejemplar_id, e.codigo_barras, ie.tipo_incidencia, ie.descripcion, ie.estado,
           ie.fecha_reporte, ie.fecha_resolucion, CONCAT_WS(N' ', p.nombre, p.apellido) AS empleado
    FROM dbo.incidenciaejemplar ie
      INNER JOIN dbo.ejemplar e ON e.id = ie.ejemplar_id
      INNER JOIN dbo.empleado em ON em.id = ie.empleado_id
      INNER JOIN dbo.persona p ON p.id = em.persona_id
    WHERE e.libro_id = ${libroId}
    ORDER BY CASE WHEN ie.estado = N'RESUELTA' THEN 1 ELSE 0 END, ie.fecha_reporte DESC`;
  return filas.map((i) => ({ ...i, fecha_reporte: fechaHora(i.fecha_reporte)!, fecha_resolucion: fechaHora(i.fecha_resolucion) }));
}

export async function reportarIncidencia(d: ReportarIncidencia, empleadoId: number) {
  const [r] = await prisma.$queryRaw<{ incidencia_id: number }[]>`
    EXEC dbo.sp_registrar_incidencia
      @ejemplar_id = ${d.ejemplar_id}, @empleado_id = ${empleadoId},
      @tipo_incidencia = ${d.tipo_incidencia}, @descripcion = ${d.descripcion}`;
  if (!r) throw new ErrorApp(500, 'INCIDENCIA_SIN_RESULTADO', 'El procedimiento no devolvió la incidencia');
  return r;
}

export async function cambiarEstadoIncidencia(incidenciaId: number, estado: EstadoIncidencia) {
  await prisma.$queryRaw`EXEC dbo.sp_actualizar_incidencia @incidencia_id = ${incidenciaId}, @estado = ${estado}`;
  return null;
}

// ------------------------------------------------------------
// RF-17.6 Movimientos de inventario
// ------------------------------------------------------------
export async function movimientosLibro(libroId: number): Promise<MovimientoInventario[]> {
  const filas = await prisma.$queryRaw<
    { movimiento_id: number; sucursal: string; tipo_movimiento: TipoMovimiento; cantidad: number; fecha_movimiento: Date; empleado: string; observacion: string | null }[]
  >`
    SELECT TOP (100) m.id AS movimiento_id, s.nombre AS sucursal, m.tipo_movimiento, m.cantidad, m.fecha_movimiento,
           CONCAT_WS(N' ', p.nombre, p.apellido) AS empleado, m.observacion
    FROM dbo.movimientoinventario m
      INNER JOIN dbo.sucursal s ON s.id = m.sucursal_id
      INNER JOIN dbo.empleado em ON em.id = m.empleado_id
      INNER JOIN dbo.persona p ON p.id = em.persona_id
    WHERE m.libro_id = ${libroId}
    ORDER BY m.fecha_movimiento DESC, m.id DESC`;
  return filas.map((m) => ({ ...m, cantidad: num(m.cantidad), fecha_movimiento: fechaHora(m.fecha_movimiento)! }));
}
