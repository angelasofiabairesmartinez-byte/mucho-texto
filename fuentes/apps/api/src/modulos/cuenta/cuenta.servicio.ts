// Pantallas del cliente (Bloque 3): 01 Inicio, 03 Ficha del libro,
// 04 Carrito y pago, 05 Mis préstamos, 06 Mis reservas y 08 Perfil.
import type {
  CompraEnLinea,
  CompraRegistrada,
  CrearResena,
  EditarPerfil,
  InicioCliente,
  LibroFicha,
  LibroResumen,
  MisPrestamos,
  MisReservas,
  OpcionesCompra,
  PerfilCliente,
  PrestamoRenovado,
  SolicitudRegistrada,
} from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import { recomendar } from './recomendaciones.js';

const MULTA_POR_DIA = 5;
// Formas de pago que se aceptan en línea (RF-04.5)
const FORMAS_PAGO_EN_LINEA = [2, 3, 7, 8];
const IMPUESTO_VENTA = 1; // ISV 15%

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const numONulo = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const dia = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString().slice(0, 10) : String(f).slice(0, 10));
const fechaHora = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString() : String(f));

// ------------------------------------------------------------
// Límite y estado de préstamo del cliente
// ------------------------------------------------------------
async function situacion(clienteId: number) {
  const [s] = await prisma.$queryRaw<
    {
      tipo_cliente: string; limite_prestamos: number; limite_renovaciones: number; activos: number;
      solicitudes: number; puede: boolean | number; credencial_ok: number; multas: number;
    }[]
  >`
    SELECT tc.nombre AS tipo_cliente, tc.limite_prestamos, tc.limite_renovaciones,
           dbo.fn_prestamos_activos_cliente(c.id) AS activos,
           (SELECT COUNT(*) FROM dbo.reserva r WHERE r.cliente_id = c.id AND r.tipo = N'S' AND r.estado = N'PENDIENTE') AS solicitudes,
           dbo.fn_puede_prestar(c.id) AS puede,
           CASE WHEN EXISTS (SELECT 1 FROM dbo.credencial cr
                             WHERE cr.cliente_id = c.id AND cr.estado = N'ACTIVA' AND cr.fecha_vencimiento >= CAST(GETDATE() AS DATE))
                THEN 1 ELSE 0 END AS credencial_ok,
           (SELECT COUNT(*) FROM dbo.multa m
              INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
              INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
            WHERE p.cliente_id = c.id AND m.estado = N'PENDIENTE') AS multas
    FROM dbo.cliente c
      INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = ${clienteId}`;
  if (!s) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El cliente no existe.');
  const activos = num(s.activos);
  const solicitudes = num(s.solicitudes);
  const limite = num(s.limite_prestamos);
  let motivo: string | null = null;
  if (num(s.credencial_ok) === 0) motivo = 'Tu credencial no está activa. Renuévala en el mostrador.';
  else if (num(s.multas) > 0) motivo = 'Tienes multas pendientes. Págalas para solicitar préstamos.';
  else if (activos + solicitudes >= limite)
    motivo = limite === 0
      ? `Tu tipo de cliente (${s.tipo_cliente}) no incluye préstamos.`
      : 'Límite de préstamos alcanzado. Devuelve un libro para solicitar otro.';
  return {
    tipo_cliente: s.tipo_cliente,
    limite_prestamos: limite,
    limite_renovaciones: num(s.limite_renovaciones),
    prestamos_activos: activos,
    puede_prestar: motivo === null && Number(s.puede) === 1,
    motivo_bloqueo: motivo,
  };
}

// ------------------------------------------------------------
// Pantalla 01 · Inicio (RF-01.3, RF-01.4, RF-01.7)
// ------------------------------------------------------------
export async function recomendacionesSql(clienteId: number, cantidad = 3): Promise<InicioCliente['recomendaciones']> {
  // Categorías de los libros que el cliente prestó, leyó, compró o guardó;
  // se recomiendan los libros mejor ubicados en vw_ranking_libros que todavía no ha tenido.
  const filas = await prisma.$queryRaw<{ libro_id: number; titulo: string; autores: string | null; motivo: string }[]>`
    WITH suyos AS (
      SELECT e.libro_id FROM dbo.prestamo p
        INNER JOIN dbo.detalleprestamo d ON d.prestamo_id = p.id
        INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
      WHERE p.cliente_id = ${clienteId}
      UNION
      SELECT rd.libro_id FROM dbo.progresolectura pl
        INNER JOIN dbo.recursodigital rd ON rd.id = pl.recurso_digital_id
      WHERE pl.cliente_id = ${clienteId}
      UNION
      SELECT df.libro_id FROM dbo.factura f
        INNER JOIN dbo.detallefactura df ON df.factura_id = f.id
      WHERE f.cliente_id = ${clienteId}
      UNION
      SELECT ld.libro_id FROM dbo.listadeseo ld WHERE ld.cliente_id = ${clienteId}
    ),
    gustos AS (
      SELECT TOP (3) c.id AS categoria_id, c.nombre, COUNT(*) AS veces FROM suyos s
        INNER JOIN dbo.librocategoria lc ON lc.libro_id = s.libro_id
        INNER JOIN dbo.categoria c ON c.id = lc.categoria_id
      GROUP BY c.id, c.nombre
      ORDER BY veces DESC, c.nombre
    ),
    candidatos AS (
      SELECT r.libro_id, r.titulo, v.autores, r.ranking_general,
             CONCAT(N'Porque te interesa ', g.nombre) AS motivo, 0 AS prioridad,
             ROW_NUMBER() OVER (PARTITION BY r.libro_id ORDER BY g.veces DESC) AS n
      FROM dbo.vw_ranking_libros r
        INNER JOIN dbo.vw_inventario_libros v ON v.libro_id = r.libro_id
        INNER JOIN dbo.librocategoria lc ON lc.libro_id = r.libro_id
        INNER JOIN gustos g ON g.categoria_id = lc.categoria_id
      WHERE r.libro_id NOT IN (SELECT s.libro_id FROM suyos s)
      UNION ALL
      SELECT r.libro_id, r.titulo, v.autores, r.ranking_general, N'Popular en la biblioteca', 1, 1
      FROM dbo.vw_ranking_libros r
        INNER JOIN dbo.vw_inventario_libros v ON v.libro_id = r.libro_id
      WHERE r.libro_id NOT IN (SELECT s.libro_id FROM suyos s)
    )
    SELECT TOP (${cantidad}) x.libro_id, x.titulo, x.autores, x.motivo
    FROM (SELECT c.*, ROW_NUMBER() OVER (PARTITION BY c.libro_id ORDER BY c.prioridad, c.n) AS unico FROM candidatos c) x
    WHERE x.unico = 1
    ORDER BY x.prioridad, x.ranking_general, x.titulo`;
  return filas.map((f) => ({ libro_id: f.libro_id, titulo: f.titulo, autores: f.autores, motivo: f.motivo }));
}

export async function inicioCliente(clienteId: number): Promise<InicioCliente> {
  const s = await situacion(clienteId);
  const [proximo] = await prisma.$queryRaw<{ titulo: string; fecha_vencimiento: Date }[]>`
    SELECT TOP (1) l.titulo, p.fecha_vencimiento FROM dbo.prestamo p
      INNER JOIN dbo.detalleprestamo d ON d.prestamo_id = p.id
      INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
      INNER JOIN dbo.libro l ON l.id = e.libro_id
    WHERE p.cliente_id = ${clienteId}
      AND p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14)
      AND NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd WHERE dd.detalle_prestamo_id = d.id)
    ORDER BY p.fecha_vencimiento`;
  const [leyendo] = await prisma.$queryRaw<
    { recurso_id: number; libro_id: number; titulo: string; posicion_actual: number; total_paginas: number; porcentaje: unknown; recurso_audio_id: number | null }[]
  >`
    SELECT TOP (1) rd.id AS recurso_id, rd.libro_id, l.titulo, pl.posicion_actual, rd.total_paginas, pl.porcentaje,
           (SELECT TOP (1) ra.id FROM dbo.recursodigital ra WHERE ra.libro_id = rd.libro_id AND ra.tipo = N'A' AND ra.estado = 1) AS recurso_audio_id
    FROM dbo.progresolectura pl
      INNER JOIN dbo.recursodigital rd ON rd.id = pl.recurso_digital_id
      INNER JOIN dbo.libro l ON l.id = rd.libro_id
    WHERE pl.cliente_id = ${clienteId} AND rd.tipo = N'T' AND rd.estado = 1 AND pl.porcentaje < 100
    ORDER BY pl.fecha_ultima_lectura DESC`;
  const recomendaciones = await recomendar(clienteId);
  return {
    prestamos_activos: s.prestamos_activos,
    limite_prestamos: s.limite_prestamos,
    proximo_vencimiento: proximo ? { titulo: proximo.titulo, fecha: dia(proximo.fecha_vencimiento) ?? '' } : null,
    continuar_leyendo: leyendo
      ? {
          recurso_id: leyendo.recurso_id,
          libro_id: leyendo.libro_id,
          titulo: leyendo.titulo,
          pagina_actual: num(leyendo.posicion_actual),
          total_paginas: num(leyendo.total_paginas),
          porcentaje: Math.round(num(leyendo.porcentaje)),
          recurso_audio_id: leyendo.recurso_audio_id,
        }
      : null,
    recomendaciones: recomendaciones.lista,
    recomendaciones_ia: recomendaciones.ia,
  };
}

// ------------------------------------------------------------
// Pantalla 03 · Ficha del libro (RF-03.1 a RF-03.9)
// ------------------------------------------------------------
export async function fichaLibro(libroId: number, clienteId: number | null): Promise<LibroFicha> {
  const [libro] = await prisma.$queryRaw<
    (LibroResumen & { descripcion: string | null; numero_edicion: string | null; anio_publicacion: unknown; ruta_portada: string | null })[]
  >`
    SELECT v.libro_id, v.titulo, v.autores, v.categorias, v.precio_venta, v.isbn, v.editorial, v.idioma, v.formato,
           v.permite_digital, v.ejemplares_disponibles,
           CAST(CASE WHEN EXISTS (SELECT 1 FROM dbo.recursodigital r WHERE r.libro_id = v.libro_id AND r.tipo = N'T' AND r.estado = 1)
                THEN 1 ELSE 0 END AS BIT) AS tiene_texto,
           CAST(CASE WHEN EXISTS (SELECT 1 FROM dbo.recursodigital r WHERE r.libro_id = v.libro_id AND r.tipo = N'A' AND r.estado = 1)
                THEN 1 ELSE 0 END AS BIT) AS tiene_audio,
           l.descripcion, ed.numero_edicion, ed.anio_publicacion, l.ruta_portada
    FROM dbo.vw_inventario_libros v
      INNER JOIN dbo.libro l ON l.id = v.libro_id
      LEFT JOIN dbo.edicion ed ON ed.id = l.edicion_id
    WHERE v.libro_id = ${libroId}`;
  if (!libro) throw new ErrorApp(404, 'NO_ENCONTRADO', 'No encontramos ese libro.');

  const [disponibilidad, recursos, resenas] = await Promise.all([
    prisma.$queryRaw<{ sucursal_id: number; sucursal: string; disponibles: number }[]>`
      SELECT s.id AS sucursal_id, s.nombre AS sucursal, COUNT(*) AS disponibles FROM dbo.ejemplar e
        INNER JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
        INNER JOIN dbo.estante es ON es.id = cu.estante_id
        INNER JOIN dbo.sucursal s ON s.id = es.sucursal_id
      WHERE e.libro_id = ${libroId} AND e.estado_ejemplar_id = 1
      GROUP BY s.id, s.nombre
      ORDER BY disponibles DESC, s.nombre`,
    prisma.$queryRaw<{ recurso_id: number; tipo: 'T' | 'A' }[]>`
      SELECT rd.id AS recurso_id, rd.tipo FROM dbo.recursodigital rd
      WHERE rd.libro_id = ${libroId} AND rd.estado = 1
      ORDER BY rd.tipo DESC`,
    prisma.$queryRaw<{ id: number; cliente_id: number; cliente: string; calificacion: number; comentario: string | null; fecha_resena: Date }[]>`
      SELECT TOP (30) r.id, r.cliente_id, CONCAT(pe.nombre, N' ', LEFT(pe.apellido, 1), N'.') AS cliente, r.calificacion, r.comentario, r.fecha_resena
      FROM dbo.resenalibro r
        INNER JOIN dbo.cliente c ON c.id = r.cliente_id
        INNER JOIN dbo.persona pe ON pe.id = c.persona_id
      WHERE r.libro_id = ${libroId} AND r.estado = 1
      ORDER BY r.fecha_resena DESC`,
  ]);
  const [totales] = await prisma.$queryRaw<{ promedio: unknown; total: number }[]>`
    SELECT CAST(AVG(CAST(r.calificacion AS DECIMAL(5,2))) AS DECIMAL(4,2)) AS promedio, COUNT(*) AS total
    FROM dbo.resenalibro r
    WHERE r.libro_id = ${libroId} AND r.estado = 1`;

  let cliente: LibroFicha['cliente'] = null;
  if (clienteId) {
    const s = await situacion(clienteId);
    const [extra] = await prisma.$queryRaw<{ deseo: number; reseno: number; reserva: number }[]>`
      SELECT (SELECT COUNT(*) FROM dbo.listadeseo ld WHERE ld.cliente_id = ${clienteId} AND ld.libro_id = ${libroId}) AS deseo,
             (SELECT COUNT(*) FROM dbo.resenalibro r WHERE r.cliente_id = ${clienteId} AND r.libro_id = ${libroId}) AS reseno,
             (SELECT COUNT(*) FROM dbo.reserva r WHERE r.cliente_id = ${clienteId} AND r.libro_id = ${libroId} AND r.estado = N'PENDIENTE') AS reserva`;
    cliente = {
      prestamos_activos: s.prestamos_activos,
      limite_prestamos: s.limite_prestamos,
      puede_prestar: s.puede_prestar,
      motivo_bloqueo: s.motivo_bloqueo,
      en_lista_deseos: num(extra?.deseo) > 0,
      ya_reseno: num(extra?.reseno) > 0,
      reserva_pendiente: num(extra?.reserva) > 0,
    };
  }

  return {
    ...libro,
    precio_venta: numONulo(libro.precio_venta),
    permite_digital: num(libro.permite_digital),
    ejemplares_disponibles: num(libro.ejemplares_disponibles),
    tiene_texto: Boolean(libro.tiene_texto),
    tiene_audio: Boolean(libro.tiene_audio),
    anio_publicacion: numONulo(libro.anio_publicacion),
    disponibilidad: disponibilidad.map((d) => ({ ...d, disponibles: num(d.disponibles) })),
    recursos,
    resenas: {
      promedio: numONulo(totales?.promedio),
      total: num(totales?.total),
      lista: resenas.map((r) => ({
        id: r.id,
        cliente: clienteId && r.cliente_id === clienteId ? 'Tú' : r.cliente,
        calificacion: num(r.calificacion),
        comentario: r.comentario,
        fecha: dia(r.fecha_resena) ?? '',
      })),
    },
    cliente,
  };
}

// RF-03.9 Reseña (una por cliente y libro).
export async function crearResena(clienteId: number, libroId: number, datos: CrearResena): Promise<{ resena_id: number }> {
  const existe = await prisma.$queryRaw<{ id: number }[]>`SELECT l.id FROM dbo.libro l WHERE l.id = ${libroId}`;
  if (existe.length === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'No encontramos ese libro.');
  const ya = await prisma.$queryRaw<{ id: number }[]>`
    SELECT r.id FROM dbo.resenalibro r WHERE r.cliente_id = ${clienteId} AND r.libro_id = ${libroId}`;
  if (ya.length > 0) throw new ErrorApp(409, 'YA_RESENO', 'Ya escribiste una reseña de este libro.');
  const [fila] = await prisma.$queryRaw<{ resena_id: number }[]>`
    INSERT INTO dbo.resenalibro (cliente_id, libro_id, calificacion, comentario)
    OUTPUT INSERTED.id AS resena_id
    VALUES (${clienteId}, ${libroId}, ${datos.calificacion}, ${datos.comentario?.trim() || null})`;
  return { resena_id: num(fila?.resena_id) };
}

// RF-03.3 Solicitud de préstamo en línea (dbo.sp_solicitar_prestamo).
export async function solicitarPrestamo(
  clienteId: number,
  libroId: number,
  sucursalId: number | null,
): Promise<SolicitudRegistrada & { sucursal: string; fecha_limite_retiro: string }> {
  const [fila] = await prisma.$queryRaw<
    { reserva_id: number; sucursal: string; fecha_limite_retiro: Date; prestamos_activos: number; limite_prestamos: number; plazo_dias: number }[]
  >`EXEC dbo.sp_solicitar_prestamo @cliente_id = ${clienteId}, @libro_id = ${libroId}, @sucursal_id = ${sucursalId}`;
  if (!fila) throw new ErrorApp(500, 'SIN_RESULTADO', 'No se pudo registrar la solicitud.');
  return {
    prestamos_activos: num(fila.prestamos_activos),
    limite_prestamos: num(fila.limite_prestamos),
    plazo_dias: num(fila.plazo_dias),
    sucursal: fila.sucursal,
    fecha_limite_retiro: fechaHora(fila.fecha_limite_retiro) ?? '',
  };
}

// ------------------------------------------------------------
// Pantalla 04 · Carrito y pago (RF-04.2 a RF-04.7)
// ------------------------------------------------------------
// En línea solo se ofrecen los descuentos que el sistema puede comprobar solo:
// los del tipo de cliente y los de la categoría de los libros. Los generales
// (cupones, empleados, campañas) se aplican en caja, donde el empleado verifica.
export async function opcionesCompra(clienteId: number, libros: number[]): Promise<OpcionesCompra> {
  const lista = JSON.stringify(libros);
  const descuentos = await prisma.$queryRaw<
    { descuento_id: number; nombre: string; tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO'; valor: unknown; categoria_id: number | null; libros_aplica: string | null }[]
  >`
    SELECT d.id AS descuento_id, d.nombre, d.tipo_descuento, d.valor, d.categoria_id,
           (SELECT STRING_AGG(CAST(lc.libro_id AS NVARCHAR(10)), N',') FROM dbo.librocategoria lc
            WHERE lc.categoria_id = d.categoria_id AND lc.libro_id IN (SELECT CAST(j.value AS INT) FROM OPENJSON(${lista}) j)) AS libros_aplica
    FROM dbo.descuento d
      INNER JOIN dbo.cliente c ON c.id = ${clienteId}
    WHERE d.estado = 1
      AND d.fecha_inicio <= CAST(GETDATE() AS DATE)
      AND (d.fecha_fin IS NULL OR d.fecha_fin >= CAST(GETDATE() AS DATE))
      AND (d.tipo_cliente_id IS NULL OR d.tipo_cliente_id = c.tipo_cliente_id)
      AND (d.tipo_cliente_id IS NOT NULL OR d.categoria_id IS NOT NULL)
    ORDER BY d.valor DESC, d.nombre`;
  const [impuesto] = await prisma.$queryRaw<{ impuesto_id: number; nombre: string; porcentaje: unknown }[]>`
    SELECT i.id AS impuesto_id, i.nombre, i.porcentaje FROM dbo.impuesto i WHERE i.id = ${IMPUESTO_VENTA}`;
  const formas = await prisma.$queryRaw<{ forma_pago_id: number; nombre: string }[]>`
    SELECT f.id AS forma_pago_id, f.nombre FROM dbo.formapago f
    WHERE f.id IN (${FORMAS_PAGO_EN_LINEA[0]}, ${FORMAS_PAGO_EN_LINEA[1]}, ${FORMAS_PAGO_EN_LINEA[2]}, ${FORMAS_PAGO_EN_LINEA[3]})
    ORDER BY f.id`;
  const existencias = await prisma.$queryRaw<
    { sucursal_id: number; nombre: string; direccion: string; libro_id: number; unidades: number }[]
  >`
    SELECT s.id AS sucursal_id, s.nombre, s.direccion, i.libro_id, i.cantidad_disponible AS unidades FROM dbo.sucursal s
      INNER JOIN dbo.inventariosucursal i ON i.sucursal_id = s.id
    WHERE i.libro_id IN (SELECT CAST(j.value AS INT) FROM OPENJSON(${lista}) j)
      AND i.cantidad_disponible > 0
    ORDER BY s.nombre`;

  const sucursales = new Map<number, OpcionesCompra['sucursales'][number]>();
  for (const e of existencias) {
    const s = sucursales.get(e.sucursal_id) ?? {
      sucursal_id: e.sucursal_id, nombre: e.nombre, direccion: e.direccion, horas_para_retiro: 24, existencias: [],
    };
    s.existencias.push({ libro_id: e.libro_id, unidades: num(e.unidades) });
    sucursales.set(e.sucursal_id, s);
  }
  // Primero las sucursales que tienen todos los libros del carrito
  const ordenadas = [...sucursales.values()].sort((a, b) => b.existencias.length - a.existencias.length || a.nombre.localeCompare(b.nombre));
  for (const s of ordenadas) {
    s.horas_para_retiro = s.existencias.length === libros.length ? 24 : 48;
    for (const id of libros) if (!s.existencias.some((x) => x.libro_id === id)) s.existencias.push({ libro_id: id, unidades: 0 });
  }

  return {
    descuentos: descuentos
      .map((d) => ({
        descuento_id: d.descuento_id,
        nombre: d.nombre,
        tipo_descuento: d.tipo_descuento,
        valor: num(d.valor),
        libros_aplica: d.categoria_id === null ? null : (d.libros_aplica ?? '').split(',').filter(Boolean).map(Number),
      }))
      .filter((d) => d.libros_aplica === null || d.libros_aplica.length > 0),
    impuesto: { impuesto_id: impuesto?.impuesto_id ?? IMPUESTO_VENTA, nombre: impuesto?.nombre ?? 'ISV 15%', porcentaje: num(impuesto?.porcentaje ?? 15) },
    formas_pago: formas,
    sucursales: ordenadas,
  };
}

// RF-04.6 Compra en línea: dbo.sp_registrar_venta con canal L.
export async function comprar(clienteId: number, c: CompraEnLinea): Promise<CompraRegistrada> {
  if (!FORMAS_PAGO_EN_LINEA.includes(c.formaPagoId))
    throw new ErrorApp(400, 'FORMA_PAGO_NO_VALIDA', 'Esa forma de pago no se acepta en línea.');

  // Libros a los que aplica el descuento (si tiene categoría, solo los de esa categoría)
  let aplica: number[] | null = null;
  if (c.descuentoId) {
    const opciones = await opcionesCompra(clienteId, c.items.map((i) => i.libroId));
    const d = opciones.descuentos.find((x) => x.descuento_id === c.descuentoId);
    if (!d) throw new ErrorApp(400, 'DESCUENTO_NO_VALIDO', 'Ese descuento no te corresponde o ya no está vigente.');
    aplica = d.libros_aplica;
  }
  const detalle = c.items.map((i) => ({
    libro_id: i.libroId,
    cantidad: i.cantidad,
    descuento_id: c.descuentoId && (aplica === null || aplica.includes(i.libroId)) ? c.descuentoId : null,
    impuesto_id: IMPUESTO_VENTA,
  }));
  const json = JSON.stringify(detalle);

  // Total con las mismas reglas del SP (descuento e impuesto por línea)
  const [calculo] = await prisma.$queryRaw<{ total: unknown }[]>`
    SELECT SUM(x.base - x.descuento + CAST(ROUND((x.base - x.descuento) * i.porcentaje / 100.0, 2) AS DECIMAL(10,2))) AS total
    FROM (
      SELECT j.impuesto_id, CAST(b.precio_venta * j.cantidad AS DECIMAL(10,2)) AS base,
             CAST(ISNULL(CASE WHEN u.du > b.precio_venta THEN b.precio_venta ELSE u.du END, 0) * j.cantidad AS DECIMAL(10,2)) AS descuento
      FROM OPENJSON(${json}) WITH (libro_id INT '$.libro_id', cantidad INT '$.cantidad', descuento_id INT '$.descuento_id', impuesto_id INT '$.impuesto_id') j
        INNER JOIN dbo.libro b ON b.id = j.libro_id
        LEFT JOIN dbo.descuento d ON d.id = j.descuento_id
        OUTER APPLY (SELECT CASE WHEN d.tipo_descuento = N'PORCENTAJE' THEN ROUND(b.precio_venta * d.valor / 100.0, 2) ELSE d.valor END AS du) u
    ) x
      INNER JOIN dbo.impuesto i ON i.id = x.impuesto_id`;
  const total = num(calculo?.total);

  // RF-04.7 Pago rechazado (pasarela simulada): la billetera móvil acepta hasta L 5,000 por compra.
  if (c.formaPagoId === 7 && total > 5000)
    throw new ErrorApp(402, 'PAGO_RECHAZADO', 'La billetera móvil rechazó el pago: el monto supera tu límite diario.');

  // La venta en línea queda a nombre del primer empleado con usuario activo
  const [empleado] = await prisma.$queryRaw<{ id: number }[]>`
    SELECT TOP (1) e.id FROM dbo.empleado e
      INNER JOIN dbo.usuario u ON u.persona_id = e.persona_id
    WHERE u.estado = 1
    ORDER BY e.id`;
  const empleadoId = empleado?.id ?? 1;
  const pagos = JSON.stringify([{ forma_pago_id: c.formaPagoId, monto: total, referencia: `EN LINEA ${Date.now()}` }]);

  const [fila] = await prisma.$queryRaw<{ factura_id: number; subtotal: unknown; descuento_total: unknown; impuesto_total: unknown; total: unknown }[]>`
    EXEC dbo.sp_registrar_venta @empleado_id = ${empleadoId}, @sucursal_id = ${c.sucursalId}, @cliente_id = ${clienteId},
         @detalle = ${json}, @pagos = ${pagos}, @canal = N'L'`;
  if (!fila) throw new ErrorApp(500, 'SIN_RESULTADO', 'No se pudo registrar la compra.');
  return {
    factura_id: fila.factura_id,
    subtotal: num(fila.subtotal),
    descuento_total: num(fila.descuento_total),
    impuesto_total: num(fila.impuesto_total),
    total: num(fila.total),
  };
}

// ------------------------------------------------------------
// Pantalla 05 · Mis préstamos (RF-05.1 a RF-05.5)
// ------------------------------------------------------------
export async function misPrestamos(clienteId: number): Promise<MisPrestamos> {
  const s = await situacion(clienteId);
  const activos = await prisma.$queryRaw<
    {
      prestamo_id: number; detalle_id: number; libro_id: number; titulo: string; autores: string | null; fecha_prestamo: Date;
      fecha_vencimiento: Date; dias_restantes: number; renovaciones: number; reservado_por_otro: number; multa: unknown;
    }[]
  >`
    SELECT p.id AS prestamo_id, d.id AS detalle_id, l.id AS libro_id, l.titulo, v.autores, p.fecha_prestamo, p.fecha_vencimiento,
           DATEDIFF(DAY, CAST(GETDATE() AS DATE), p.fecha_vencimiento) AS dias_restantes,
           p.numero_renovaciones AS renovaciones,
           CASE WHEN EXISTS (SELECT 1 FROM dbo.reserva r
                             WHERE r.libro_id = l.id AND r.estado = N'PENDIENTE' AND r.tipo = N'R' AND r.cliente_id <> p.cliente_id)
                THEN 1 ELSE 0 END AS reservado_por_otro,
           dbo.fn_calcular_multa(d.id, CAST(GETDATE() AS DATE)) AS multa
    FROM dbo.prestamo p
      INNER JOIN dbo.detalleprestamo d ON d.prestamo_id = p.id
      INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
      INNER JOIN dbo.libro l ON l.id = e.libro_id
      LEFT JOIN dbo.vw_inventario_libros v ON v.libro_id = l.id
    WHERE p.cliente_id = ${clienteId}
      AND p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14)
      AND NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd WHERE dd.detalle_prestamo_id = d.id)
    ORDER BY p.fecha_vencimiento, l.titulo`;
  const historial = await prisma.$queryRaw<
    { prestamo_id: number; libro_id: number; titulo: string; fecha_prestamo: Date; fecha_devolucion: Date; condicion: string | null; multa: unknown }[]
  >`
    SELECT TOP (30) p.id AS prestamo_id, l.id AS libro_id, l.titulo, p.fecha_prestamo, dv.fecha_devolucion, dd.condicion_entrega AS condicion,
           (SELECT SUM(m.monto) FROM dbo.multa m WHERE m.detalle_prestamo_id = d.id) AS multa
    FROM dbo.prestamo p
      INNER JOIN dbo.detalleprestamo d ON d.prestamo_id = p.id
      INNER JOIN dbo.detalledevolucion dd ON dd.detalle_prestamo_id = d.id
      INNER JOIN dbo.devolucion dv ON dv.id = dd.devolucion_id
      INNER JOIN dbo.ejemplar e ON e.id = d.ejemplar_id
      INNER JOIN dbo.libro l ON l.id = e.libro_id
    WHERE p.cliente_id = ${clienteId}
    ORDER BY dv.fecha_devolucion DESC`;

  const [multas] = await prisma.$queryRaw<{ total: number }[]>`
    SELECT COUNT(*) AS total FROM dbo.multa m
      INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
      INNER JOIN dbo.prestamo p ON p.id = d.prestamo_id
    WHERE p.cliente_id = ${clienteId} AND m.estado = N'PENDIENTE'`;
  const tieneMultas = num(multas?.total) > 0;

  return {
    tipo_cliente: s.tipo_cliente,
    prestamos_en_uso: s.prestamos_activos,
    limite_prestamos: s.limite_prestamos,
    limite_renovaciones: s.limite_renovaciones,
    activos: activos.map((p) => {
      const dias = num(p.dias_restantes);
      const usadas = num(p.renovaciones);
      // Mismas reglas que dbo.sp_renovar_prestamo
      const motivo =
        dias < 0 ? 'Está vencido: devuélvelo en la biblioteca.'
        : usadas >= s.limite_renovaciones ? (s.limite_renovaciones === 0 ? 'Tu tipo de cliente no incluye renovaciones.' : 'Ya usaste tus renovaciones para este préstamo.')
        : tieneMultas ? 'Tienes multas pendientes.'
        : num(p.reservado_por_otro) === 1 ? 'Otro cliente reservó este libro.'
        : null;
      return {
        prestamo_id: p.prestamo_id,
        libro_id: p.libro_id,
        titulo: p.titulo,
        autores: p.autores,
        fecha_prestamo: dia(p.fecha_prestamo) ?? '',
        fecha_vencimiento: dia(p.fecha_vencimiento) ?? '',
        dias_restantes: dias,
        renovaciones_usadas: usadas,
        puede_renovar: motivo === null,
        motivo_no_renovar: motivo,
        multa_estimada: dias < 0 ? num(p.multa) || -dias * MULTA_POR_DIA : 0,
      };
    }),
    historial: historial.map((h) => ({
      prestamo_id: h.prestamo_id,
      libro_id: h.libro_id,
      titulo: h.titulo,
      fecha_prestamo: dia(h.fecha_prestamo) ?? '',
      fecha_devolucion: dia(h.fecha_devolucion) ?? '',
      condicion: h.condicion ?? 'Sin observaciones',
      multa: numONulo(h.multa),
    })),
  };
}

// RF-05.3 Renovar (dbo.sp_renovar_prestamo), solo préstamos del cliente.
export async function renovarPrestamo(clienteId: number, prestamoId: number): Promise<PrestamoRenovado> {
  const suyo = await prisma.$queryRaw<{ id: number }[]>`
    SELECT p.id FROM dbo.prestamo p WHERE p.id = ${prestamoId} AND p.cliente_id = ${clienteId}`;
  if (suyo.length === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El préstamo no existe.');
  const [fila] = await prisma.$queryRaw<{ prestamo_id: number; fecha_vencimiento: Date; numero_renovaciones: number }[]>`
    EXEC dbo.sp_renovar_prestamo @prestamo_id = ${prestamoId}`;
  if (!fila) throw new ErrorApp(500, 'SIN_RESULTADO', 'No se pudo renovar el préstamo.');
  return {
    prestamo_id: fila.prestamo_id,
    fecha_vencimiento: dia(fila.fecha_vencimiento) ?? '',
    numero_renovaciones: num(fila.numero_renovaciones),
  };
}

// ------------------------------------------------------------
// Pantalla 06 · Mis reservas (RF-06.1 a RF-06.5)
// ------------------------------------------------------------
export async function misReservas(clienteId: number): Promise<MisReservas> {
  const activas = await prisma.$queryRaw<
    {
      reserva_id: number; libro_id: number; titulo: string; autores: string | null; tipo: 'R' | 'S'; fecha_reserva: Date;
      ejemplar_id: number | null; fecha_vencimiento: Date | null; sucursal: string | null; posicion: number; en_fila: number;
    }[]
  >`
    SELECT r.id AS reserva_id, l.id AS libro_id, l.titulo, v.autores, r.tipo, r.fecha_reserva, r.ejemplar_id, r.fecha_vencimiento,
           COALESCE(s.nombre, su.nombre) AS sucursal,
           (SELECT COUNT(*) FROM dbo.reserva x
            WHERE x.libro_id = r.libro_id AND x.estado = N'PENDIENTE' AND x.tipo = N'R' AND x.ejemplar_id IS NULL
              AND (x.fecha_reserva < r.fecha_reserva OR (x.fecha_reserva = r.fecha_reserva AND x.id <= r.id))) AS posicion,
           (SELECT COUNT(*) FROM dbo.reserva x
            WHERE x.libro_id = r.libro_id AND x.estado = N'PENDIENTE' AND x.tipo = N'R' AND x.ejemplar_id IS NULL) AS en_fila
    FROM dbo.reserva r
      INNER JOIN dbo.libro l ON l.id = r.libro_id
      LEFT JOIN dbo.vw_inventario_libros v ON v.libro_id = l.id
      LEFT JOIN dbo.ejemplar e ON e.id = r.ejemplar_id
      LEFT JOIN dbo.cubiculo cu ON cu.id = e.cubiculo_id
      LEFT JOIN dbo.estante es ON es.id = cu.estante_id
      LEFT JOIN dbo.sucursal s ON s.id = es.sucursal_id
      LEFT JOIN dbo.sucursal su ON su.id = r.sucursal_id
    WHERE r.cliente_id = ${clienteId} AND r.estado = N'PENDIENTE'
    ORDER BY r.fecha_reserva DESC`;
  const anteriores = await prisma.$queryRaw<
    { reserva_id: number; libro_id: number; titulo: string; fecha_reserva: Date; estado: 'ATENDIDA' | 'VENCIDA' | 'CANCELADA' }[]
  >`
    SELECT TOP (30) r.id AS reserva_id, l.id AS libro_id, l.titulo, r.fecha_reserva, r.estado FROM dbo.reserva r
      INNER JOIN dbo.libro l ON l.id = r.libro_id
    WHERE r.cliente_id = ${clienteId} AND r.estado <> N'PENDIENTE'
    ORDER BY r.fecha_reserva DESC`;

  return {
    activas: activas.map((r) => {
      const disponible = r.ejemplar_id !== null;
      return {
        reserva_id: r.reserva_id,
        libro_id: r.libro_id,
        titulo: r.titulo,
        autores: r.autores,
        tipo: r.tipo,
        fecha_reserva: dia(r.fecha_reserva) ?? '',
        disponible,
        posicion_fila: disponible ? null : num(r.posicion),
        total_en_fila: disponible ? null : num(r.en_fila),
        sucursal: disponible ? r.sucursal : null,
        fecha_limite_retiro: disponible ? dia(r.fecha_vencimiento) : null,
      };
    }),
    anteriores: anteriores.map((r) => ({ ...r, fecha_reserva: dia(r.fecha_reserva) ?? '' })),
  };
}

// ------------------------------------------------------------
// Pantalla 08 · Perfil y credencial QR (RF-08.1 a RF-08.5)
// ------------------------------------------------------------
export async function perfil(clienteId: number): Promise<PerfilCliente> {
  const [p] = await prisma.$queryRaw<
    { cliente_id: number; persona_id: number; nombre_completo: string; tipo_cliente: string; fecha_registro: Date; correo: string | null }[]
  >`
    SELECT c.id AS cliente_id, pe.id AS persona_id,
           CONCAT_WS(N' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS nombre_completo,
           tc.nombre AS tipo_cliente, c.fecha_registro, pe.correo
    FROM dbo.cliente c
      INNER JOIN dbo.persona pe ON pe.id = c.persona_id
      INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
    WHERE c.id = ${clienteId}`;
  if (!p) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El cliente no existe.');

  const [telefonos, credencial, resumen] = await Promise.all([
    prisma.$queryRaw<{ telefono_id: number; numero: string; tipo: 'P' | 'L' | 'F' }[]>`
      SELECT t.id AS telefono_id, t.numero, t.tipo FROM dbo.telefono t WHERE t.persona_id = ${p.persona_id} ORDER BY t.id`,
    prisma.$queryRaw<{ credencial_id: number; estado: 'ACTIVA' | 'VENCIDA' | 'SUSPENDIDA'; fecha_vencimiento: Date | null }[]>`
      SELECT TOP (1) cr.id AS credencial_id,
             CASE WHEN cr.estado = N'ACTIVA' AND cr.fecha_vencimiento < CAST(GETDATE() AS DATE) THEN N'VENCIDA' ELSE cr.estado END AS estado,
             cr.fecha_vencimiento
      FROM dbo.credencial cr
      WHERE cr.cliente_id = ${clienteId}
      ORDER BY CASE WHEN cr.estado = N'ACTIVA' THEN 0 ELSE 1 END, cr.fecha_vencimiento DESC`,
    prisma.$queryRaw<
      { prestamos: number; leidos: number; saldo: unknown; reservas: number; deseos: number; compras: number; notas: number; multas: number }[]
    >`
      SELECT dbo.fn_prestamos_activos_cliente(${clienteId}) AS prestamos,
             (SELECT COUNT(*) FROM dbo.progresolectura pl WHERE pl.cliente_id = ${clienteId} AND pl.porcentaje >= 100) AS leidos,
             (SELECT SUM(m.monto - ISNULL(pg.pagado, 0))
              FROM dbo.multa m
                INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
                INNER JOIN dbo.prestamo pr ON pr.id = d.prestamo_id
                LEFT JOIN (SELECT pm.multa_id, SUM(pm.monto) AS pagado FROM dbo.pagomulta pm GROUP BY pm.multa_id) pg ON pg.multa_id = m.id
              WHERE pr.cliente_id = ${clienteId} AND m.estado = N'PENDIENTE') AS saldo,
             (SELECT COUNT(*) FROM dbo.reserva r WHERE r.cliente_id = ${clienteId} AND r.estado = N'PENDIENTE') AS reservas,
             (SELECT COUNT(*) FROM dbo.listadeseo ld WHERE ld.cliente_id = ${clienteId}) AS deseos,
             (SELECT COUNT(*) FROM dbo.factura f WHERE f.cliente_id = ${clienteId}) AS compras,
             (SELECT COUNT(*) FROM dbo.notalectura n WHERE n.cliente_id = ${clienteId} AND n.tipo <> N'M') AS notas,
             (SELECT COUNT(*) FROM dbo.multa m
                INNER JOIN dbo.detalleprestamo d ON d.id = m.detalle_prestamo_id
                INNER JOIN dbo.prestamo pr ON pr.id = d.prestamo_id
              WHERE pr.cliente_id = ${clienteId} AND m.estado = N'PENDIENTE') AS multas`,
  ]);
  const r = resumen[0];
  const cr = credencial[0];
  return {
    cliente_id: p.cliente_id,
    nombre_completo: p.nombre_completo,
    tipo_cliente: p.tipo_cliente,
    fecha_registro: dia(p.fecha_registro) ?? '',
    correo: p.correo,
    telefonos,
    credencial: cr ? { credencial_id: cr.credencial_id, estado: cr.estado, fecha_vencimiento: dia(cr.fecha_vencimiento) } : null,
    resumen: { prestamos_activos: num(r?.prestamos), libros_leidos: num(r?.leidos), multas_pendientes: num(r?.saldo) },
    contadores: {
      reservas: num(r?.reservas),
      lista_deseos: num(r?.deseos),
      compras: num(r?.compras),
      notas: num(r?.notas),
      multas: num(r?.multas),
    },
  };
}

// RF-08.5 Editar correo y teléfonos; cada cambio queda en historialcliente.
export async function editarPerfil(clienteId: number, cambios: EditarPerfil): Promise<PerfilCliente> {
  const antes = await perfil(clienteId);
  const [persona] = await prisma.$queryRaw<{ persona_id: number }[]>`
    SELECT c.persona_id FROM dbo.cliente c WHERE c.id = ${clienteId}`;
  if (!persona) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El cliente no existe.');
  const personaId = persona.persona_id;
  const telefonosAntes = antes.telefonos.map((t) => `${t.numero} (${t.tipo})`).join(', ');
  const telefonosDespues = cambios.telefonos.map((t) => `${t.numero.trim()} (${t.tipo})`).join(', ');

  await prisma.$transaction(async (tx) => {
    if ((antes.correo ?? '') !== cambios.correo) {
      await tx.$executeRaw`UPDATE dbo.persona SET correo = ${cambios.correo} WHERE id = ${personaId}`;
      await tx.$executeRaw`
        INSERT INTO dbo.historialcliente (cliente_id, tipo_cambio, descripcion)
        VALUES (${clienteId}, N'Actualización de correo', ${`Correo: ${antes.correo ?? 'sin correo'} → ${cambios.correo}`.slice(0, 250)})`;
    }
    if (telefonosAntes !== telefonosDespues) {
      await tx.$executeRaw`DELETE FROM dbo.telefono WHERE persona_id = ${personaId}`;
      for (const t of cambios.telefonos) {
        await tx.$executeRaw`INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES (${t.numero.trim()}, ${personaId}, ${t.tipo})`;
      }
      await tx.$executeRaw`
        INSERT INTO dbo.historialcliente (cliente_id, tipo_cambio, descripcion)
        VALUES (${clienteId}, N'Actualización de teléfonos', ${`Teléfonos: ${telefonosAntes || 'ninguno'} → ${telefonosDespues || 'ninguno'}`.slice(0, 250)})`;
    }
  });
  return perfil(clienteId);
}

