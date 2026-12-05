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
import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import { empleadoSesion } from '../mostrador/mostrador.servicio.js';

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const numONulo = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const dia = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString().slice(0, 10) : String(f).slice(0, 10));
const fechaHora = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString() : String(f));

type Opcion = { id: number; nombre: string };

// dbo.estadoejemplar
const ESTADO_DISPONIBLE = 1;
const ESTADO_PRESTADO = 2;
const ESTADO_RESERVADO = 3;
const ESTADO_DANADO = 5;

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

const regla = (mensaje: string) => new ErrorApp(400, 'REGLA_NEGOCIO', mensaje);
type Tx = Prisma.TransactionClient;

// Valida los datos de un libro antes de escribir (los mismos mensajes para registrar y editar)
async function validarLibro(d: DatosLibro, edicionId: number | null) {
  const isbn = d.isbn?.trim() || null;
  const [r] = await prisma.$queryRaw<{ categoria: number; editorial: number; idioma: number; formato: number; isbn_usado: number }[]>`
    SELECT (SELECT COUNT(*) FROM dbo.categoria c WHERE c.id = ${d.categoria_id}) AS categoria,
           (SELECT COUNT(*) FROM dbo.editorial e WHERE e.id = ${d.editorial_id}) AS editorial,
           (SELECT COUNT(*) FROM dbo.idioma i WHERE i.id = ${d.idioma_id}) AS idioma,
           (SELECT COUNT(*) FROM dbo.formatolibro f WHERE f.id = ${d.formato_libro_id}) AS formato,
           (SELECT COUNT(*) FROM dbo.edicion ed WHERE ed.isbn = ${isbn} AND ed.id <> ${edicionId ?? 0}) AS isbn_usado`;
  if (!num(r?.categoria)) throw regla('La categoría no existe.');
  if (!num(r?.editorial) || !num(r?.idioma) || !num(r?.formato)) throw regla('La editorial, el idioma o el formato no existen.');
  if (isbn && num(r?.isbn_usado)) throw regla('El ISBN ya está registrado.');

  // Autores en el orden escrito, sin repetir; cada uno con nombre y apellido
  const autores = [...new Set(d.autores.split(',').map((a) => a.trim().replace(/\s+/g, ' ')).filter(Boolean))];
  if (!autores.length || autores.some((a) => !a.includes(' '))) throw regla('Cada autor debe tener nombre y apellido.');
  return { isbn, autores };
}

// Busca cada autor por su nombre completo; si no existe lo crea (persona + autor).
// La primera palabra es el nombre y el resto el apellido.
async function guardarAutores(tx: Tx, libroId: number, autores: string[]) {
  await tx.$executeRaw`DELETE FROM dbo.libroautor WHERE libro_id = ${libroId}`;
  const ids: number[] = [];
  for (const nombre of autores) {
    const [existe] = await tx.$queryRaw<{ id: number }[]>`
      SELECT TOP (1) a.id
      FROM dbo.autor a
        INNER JOIN dbo.persona p ON p.id = a.persona_id
      WHERE CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) = ${nombre}
      ORDER BY a.id`;
    let autorId = existe?.id;
    if (!autorId) {
      const espacio = nombre.indexOf(' ');
      const [persona] = await tx.$queryRaw<{ id: number }[]>`
        INSERT INTO dbo.persona (nombre, apellido) OUTPUT INSERTED.id
        VALUES (${nombre.slice(0, espacio).slice(0, 60)}, ${nombre.slice(espacio + 1).slice(0, 60)})`;
      const [autor] = await tx.$queryRaw<{ id: number }[]>`
        INSERT INTO dbo.autor (fecha_registro, persona_id) OUTPUT INSERTED.id
        VALUES (CAST(GETDATE() AS DATE), ${persona!.id})`;
      autorId = autor!.id;
    }
    if (!ids.includes(autorId)) ids.push(autorId);
  }
  for (const [i, autorId] of ids.entries()) {
    await tx.$executeRaw`INSERT INTO dbo.libroautor (libro_id, autor_id, orden_autoria) VALUES (${libroId}, ${autorId}, ${i + 1})`;
  }
}

// RF-17.1 · Registra edición, libro, categoría y autores en una transacción
export async function registrarLibro(d: DatosLibro) {
  const { isbn, autores } = await validarLibro(d, null);
  const libroId = await prisma.$transaction(async (tx) => {
    const [edicion] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO dbo.edicion (numero_edicion, anio_publicacion, isbn, editorial_id, idioma_id, formato_libro_id)
      OUTPUT INSERTED.id
      VALUES (${d.numero_edicion || null}, ${d.anio_publicacion ?? null}, ${isbn}, ${d.editorial_id}, ${d.idioma_id}, ${d.formato_libro_id})`;
    const [libro] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO dbo.libro (titulo, descripcion, edicion_id, precio_venta, permite_digital)
      OUTPUT INSERTED.id
      VALUES (${d.titulo.trim()}, ${d.descripcion || null}, ${edicion!.id}, ${d.precio_venta ?? null}, ${d.permite_digital ? 1 : 0})`;
    await tx.$executeRaw`INSERT INTO dbo.librocategoria (libro_id, categoria_id) VALUES (${libro!.id}, ${d.categoria_id})`;
    await guardarAutores(tx, libro!.id, autores);
    return libro!.id;
  });
  return detalleLibro(libroId);
}

// RF-17.2 · Edita el libro; reemplaza su categoría y sus autores
export async function editarLibro(libroId: number, d: DatosLibro) {
  const [libro] = await prisma.$queryRaw<{ edicion_id: number }[]>`SELECT l.edicion_id FROM dbo.libro l WHERE l.id = ${libroId}`;
  if (!libro) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El libro no existe.');
  const { isbn, autores } = await validarLibro(d, libro.edicion_id);
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      UPDATE dbo.edicion
      SET numero_edicion = ${d.numero_edicion || null}, anio_publicacion = ${d.anio_publicacion ?? null}, isbn = ${isbn},
          editorial_id = ${d.editorial_id}, idioma_id = ${d.idioma_id}, formato_libro_id = ${d.formato_libro_id}
      WHERE id = ${libro.edicion_id}`;
    await tx.$executeRaw`
      UPDATE dbo.libro
      SET titulo = ${d.titulo.trim()}, descripcion = ${d.descripcion || null},
          precio_venta = ${d.precio_venta ?? null}, permite_digital = ${d.permite_digital ? 1 : 0}
      WHERE id = ${libroId}`;
    await tx.$executeRaw`DELETE FROM dbo.librocategoria WHERE libro_id = ${libroId}`;
    await tx.$executeRaw`INSERT INTO dbo.librocategoria (libro_id, categoria_id) VALUES (${libroId}, ${d.categoria_id})`;
    await guardarAutores(tx, libroId, autores);
  });
  return detalleLibro(libroId);
}

// RF-17.2 · Solo un libro registrado por error: sin ejemplares, existencias ni historial
export async function eliminarLibro(libroId: number) {
  const [r] = await prisma.$queryRaw<{ edicion_id: number; ejemplares: number; existencias: number; historial: number }[]>`
    SELECT l.edicion_id,
           (SELECT COUNT(*) FROM dbo.ejemplar e WHERE e.libro_id = l.id) AS ejemplares,
           (SELECT ISNULL(SUM(i.cantidad_disponible + i.cantidad_danada + i.cantidad_reservada), 0)
            FROM dbo.inventariosucursal i WHERE i.libro_id = l.id) AS existencias,
           (SELECT COUNT(*) FROM dbo.detallefactura df WHERE df.libro_id = l.id)
           + (SELECT COUNT(*) FROM dbo.detallecompra dc WHERE dc.libro_id = l.id)
           + (SELECT COUNT(*) FROM dbo.movimientoinventario m WHERE m.libro_id = l.id)
           + (SELECT COUNT(*) FROM dbo.reserva r WHERE r.libro_id = l.id)
           + (SELECT COUNT(*) FROM dbo.recursodigital rd WHERE rd.libro_id = l.id) AS historial
    FROM dbo.libro l
    WHERE l.id = ${libroId}`;
  if (!r) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El libro no existe.');
  if (num(r.ejemplares)) throw regla('El libro tiene ejemplares registrados; cambie su estado a Descartado en lugar de borrarlo.');
  if (num(r.existencias)) throw regla('El libro tiene existencias en alguna sucursal; registre su salida primero.');
  if (num(r.historial)) throw regla('El libro tiene historial (ventas, compras, movimientos, reservas o versión digital) y no se puede borrar.');

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`DELETE FROM dbo.listadeseo WHERE libro_id = ${libroId}`;
    await tx.$executeRaw`DELETE FROM dbo.resenalibro WHERE libro_id = ${libroId}`;
    await tx.$executeRaw`DELETE FROM dbo.inventariosucursal WHERE libro_id = ${libroId}`;
    await tx.$executeRaw`DELETE FROM dbo.librocategoria WHERE libro_id = ${libroId}`;
    await tx.$executeRaw`DELETE FROM dbo.libroautor WHERE libro_id = ${libroId}`;
    await tx.$executeRaw`DELETE FROM dbo.libro WHERE id = ${libroId}`;
    await tx.$executeRaw`
      DELETE FROM dbo.edicion
      WHERE id = ${r.edicion_id} AND NOT EXISTS (SELECT 1 FROM dbo.libro l WHERE l.edicion_id = ${r.edicion_id})`;
  });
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

// Queda Disponible en el cubículo indicado (o el primero de la sucursal del empleado),
// suma 1 a las existencias de la sucursal y deja un movimiento ENTRADA.
export async function agregarEjemplar(libroId: number, d: NuevoEjemplar, empleadoId: number) {
  const sucursal = await sucursalDelEmpleado(empleadoId);
  const ubicacion = d.ubicacion?.trim() || null;
  const [r] = await prisma.$queryRaw<{ libro: number; codigo_usado: number; cubiculo_id: number | null }[]>`
    SELECT (SELECT COUNT(*) FROM dbo.libro l WHERE l.id = ${libroId}) AS libro,
           (SELECT COUNT(*) FROM dbo.ejemplar e WHERE e.codigo_barras = ${d.codigo_barras}) AS codigo_usado,
           (SELECT TOP (1) cu.id
            FROM dbo.cubiculo cu
              INNER JOIN dbo.estante es ON es.id = cu.estante_id
            WHERE es.sucursal_id = ${sucursal.id}
              AND (${ubicacion} IS NULL OR cu.codigo = ${ubicacion} OR CONCAT(es.codigo, N' · ', cu.codigo) = ${ubicacion})
            ORDER BY es.codigo, cu.codigo) AS cubiculo_id`;
  if (!num(r?.libro)) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El libro no existe.');
  if (num(r?.codigo_usado)) throw regla('Ya existe un ejemplar con ese código de barras.');
  if (!r?.cubiculo_id) {
    throw regla(ubicacion
      ? 'La ubicación no existe en la sucursal; use el código del cubículo (ej. C-04).'
      : 'La sucursal no tiene estantes para ubicar el ejemplar.');
  }

  return prisma.$transaction(async (tx) => {
    const [ej] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO dbo.ejemplar (codigo_barras, fecha_adquisicion, precio_adquisicion, libro_id, cubiculo_id, estado_ejemplar_id)
      OUTPUT INSERTED.id
      VALUES (${d.codigo_barras}, CAST(GETDATE() AS DATE), ${d.precio_adquisicion ?? null}, ${libroId}, ${r.cubiculo_id}, ${ESTADO_DISPONIBLE})`;
    const sumado = await tx.$executeRaw`
      UPDATE dbo.inventariosucursal
      SET cantidad_disponible = cantidad_disponible + 1, fecha_actualizacion = GETDATE()
      WHERE sucursal_id = ${sucursal.id} AND libro_id = ${libroId}`;
    if (sumado === 0) {
      await tx.$executeRaw`INSERT INTO dbo.inventariosucursal (sucursal_id, libro_id, cantidad_disponible) VALUES (${sucursal.id}, ${libroId}, 1)`;
    }
    await tx.$executeRaw`
      INSERT INTO dbo.movimientoinventario (sucursal_id, libro_id, ejemplar_id, empleado_id, tipo_movimiento, cantidad, observacion)
      VALUES (${sucursal.id}, ${libroId}, ${ej!.id}, ${empleadoId}, N'ENTRADA', 1, ${`Ejemplar nuevo ${d.codigo_barras}`})`;
    const [inv] = await tx.$queryRaw<{ cantidad_disponible: number }[]>`
      SELECT i.cantidad_disponible FROM dbo.inventariosucursal i WHERE i.sucursal_id = ${sucursal.id} AND i.libro_id = ${libroId}`;
    return { ejemplar_id: ej!.id, cantidad_disponible: num(inv?.cantidad_disponible) };
  });
}

// Prestado y Reservado los ponen los préstamos y las reservas, no se eligen aquí.
// Disponible ↔ Dañado mueve la unidad entre disponibles y dañadas de su sucursal.
export async function cambiarEstadoEjemplar(ejemplarId: number, estadoId: number) {
  const [e] = await prisma.$queryRaw<{ estado: number; libro_id: number; sucursal_id: number | null; existe_estado: number; apartado: number }[]>`
    SELECT e.estado_ejemplar_id AS estado, e.libro_id, es.sucursal_id,
           (SELECT COUNT(*) FROM dbo.estadoejemplar ee WHERE ee.id = ${estadoId}) AS existe_estado,
           (SELECT COUNT(*) FROM dbo.reserva r WHERE r.ejemplar_id = e.id AND r.estado = N'PENDIENTE') AS apartado
    FROM dbo.ejemplar e
      LEFT JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
      LEFT JOIN dbo.estante es ON es.id = cu.estante_id
    WHERE e.id = ${ejemplarId}`;
  if (!e) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El ejemplar no existe.');
  if (!num(e.existe_estado)) throw regla('El estado no existe.');
  if (estadoId === e.estado) return null;
  if (estadoId === ESTADO_PRESTADO || estadoId === ESTADO_RESERVADO) throw regla('Prestado y Reservado los pone el sistema con los préstamos y las reservas.');
  if (e.estado === ESTADO_PRESTADO) throw regla('El ejemplar está prestado; registre su devolución primero.');
  if (e.estado === ESTADO_RESERVADO && num(e.apartado)) throw regla('El ejemplar está apartado para una reserva pendiente.');

  const aDanado = e.estado === ESTADO_DISPONIBLE && estadoId === ESTADO_DANADO;
  const aDisponible = e.estado === ESTADO_DANADO && estadoId === ESTADO_DISPONIBLE;
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`UPDATE dbo.ejemplar SET estado_ejemplar_id = ${estadoId} WHERE id = ${ejemplarId}`;
    if (e.sucursal_id !== null && (aDanado || aDisponible)) {
      await tx.$executeRaw`
        UPDATE dbo.inventariosucursal
        SET cantidad_disponible = CASE WHEN ${aDanado ? 1 : 0} = 1 THEN IIF(cantidad_disponible > 0, cantidad_disponible - 1, 0) ELSE cantidad_disponible + 1 END,
            cantidad_danada = CASE WHEN ${aDanado ? 1 : 0} = 1 THEN cantidad_danada + 1 ELSE IIF(cantidad_danada > 0, cantidad_danada - 1, 0) END,
            fecha_actualizacion = GETDATE()
        WHERE sucursal_id = ${e.sucursal_id} AND libro_id = ${e.libro_id}`;
    }
  });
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

// Queda ABIERTA
export async function reportarIncidencia(d: ReportarIncidencia, empleadoId: number) {
  const [e] = await prisma.$queryRaw<{ id: number }[]>`SELECT e.id FROM dbo.ejemplar e WHERE e.id = ${d.ejemplar_id}`;
  if (!e) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El ejemplar no existe.');
  const [r] = await prisma.$queryRaw<{ incidencia_id: number }[]>`
    INSERT INTO dbo.incidenciaejemplar (ejemplar_id, empleado_id, tipo_incidencia, descripcion, estado)
    OUTPUT INSERTED.id AS incidencia_id
    VALUES (${d.ejemplar_id}, ${empleadoId}, ${d.tipo_incidencia.trim()}, ${d.descripcion.trim()}, N'ABIERTA')`;
  return r!;
}

// ABIERTA → EN PROCESO → RESUELTA (con fecha). Una resuelta ya no cambia.
export async function cambiarEstadoIncidencia(incidenciaId: number, estado: EstadoIncidencia) {
  const [i] = await prisma.$queryRaw<{ estado: string }[]>`SELECT i.estado FROM dbo.incidenciaejemplar i WHERE i.id = ${incidenciaId}`;
  if (!i) throw new ErrorApp(404, 'NO_ENCONTRADO', 'La incidencia no existe.');
  if (i.estado === 'RESUELTA') throw regla('La incidencia ya está resuelta.');
  await prisma.$executeRaw`
    UPDATE dbo.incidenciaejemplar
    SET estado = ${estado}, fecha_resolucion = CASE WHEN ${estado} = N'RESUELTA' THEN GETDATE() ELSE NULL END
    WHERE id = ${incidenciaId}`;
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
