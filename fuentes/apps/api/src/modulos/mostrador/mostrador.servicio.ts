// Pantallas del empleado (Bloque 4): 13 Inicio, 14 Préstamos y devoluciones,
// 15 Caja y 16 Clientes y credenciales.
import { STOCK_MINIMO } from '@muchotexto/shared';
import type {
  CambiarCredencial,
  ClienteCaja,
  ClienteDetalle,
  ClienteFila,
  ClienteMostrador,
  ClienteRegistrado,
  CredencialActualizada,
  DatosCliente,
  EjemplarMostrador,
  EstadoCredencial,
  FacturaConsulta,
  InicioEmpleado,
  LibroCaja,
  MovimientoCliente,
  MultaPendiente,
  OpcionesCaja,
  PendienteDia,
  CasoPorAtender,
  RegistrarCliente,
  TipoCliente,
} from '@muchotexto/shared';
import { hashPassword } from 'better-auth/crypto';
import { auth } from '../../compartido/auth.js';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';

const IMPUESTO_PREDETERMINADO = 1; // ISV 15%
// En caja no se ofrecen: el pago en línea es de la app, el mixto ya se arma
// combinando formas de pago y el contra entrega es para envíos
const PAGO_EN_LINEA = 8;
const PAGO_MIXTO = 11;
const PAGO_CONTRA_ENTREGA = 15;
const MULTA_POR_DIA = 5;

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const numONulo = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const dia = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString().slice(0, 10) : String(f).slice(0, 10));
const fechaHora = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString() : String(f));

// ------------------------------------------------------------
// Empleado que inició sesión y su sucursal
// ------------------------------------------------------------
type Empleado = { empleado_id: number; nombre_completo: string; cargo: string; sucursal_id: number | null; sucursal: string | null };

export async function empleadoSesion(empleadoId: number): Promise<Empleado> {
  const [e] = await prisma.$queryRaw<Empleado[]>`
    SELECT e.id AS empleado_id, CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) AS nombre_completo,
           c.nombre AS cargo, e.sucursal_id, s.nombre AS sucursal
    FROM dbo.empleado e
      INNER JOIN dbo.persona p ON p.id = e.persona_id
      INNER JOIN dbo.cargo c ON c.id = e.cargo_id
      LEFT JOIN dbo.sucursal s ON s.id = e.sucursal_id
    WHERE e.id = ${empleadoId}`;
  if (!e) throw new ErrorApp(403, 'SIN_EMPLEADO', 'La cuenta no tiene un empleado vinculado');
  return e;
}

// ============================================================
// Pantalla 13 · Inicio del empleado
// ============================================================
export async function inicioEmpleado(empleadoId: number, usuarioId: number): Promise<InicioEmpleado> {
  const e = await empleadoSesion(empleadoId);
  const suc = e.sucursal_id;

  // RF-13.1 Último acceso: el inicio de sesión anterior al actual (bitácora)
  const [acceso] = await prisma.$queryRaw<{ fecha_hora: Date }[]>`
    SELECT a.fecha_hora
    FROM dbo.auditoria a
    WHERE a.usuario_id = ${usuarioId} AND a.accion = N'LOGIN'
    ORDER BY a.fecha_hora DESC
    OFFSET 1 ROWS FETCH NEXT 1 ROWS ONLY`;

  // RF-13.3 Contadores del día (los de préstamos y reservas son de la sucursal del empleado)
  const [c] = await prisma.$queryRaw<
    { vencen_hoy: number; atrasados: number; reservas: number; credenciales: number; multas: number; stock: number; incidencias: number }[]
  >`
    SELECT
      (SELECT COUNT(*) FROM dbo.prestamo p
       WHERE p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14) AND p.fecha_vencimiento = CAST(GETDATE() AS DATE)) AS vencen_hoy,
      (SELECT COUNT(*) FROM dbo.prestamo p
       WHERE p.estado_prestamo_id IN (1, 3, 4, 8, 11, 12, 14) AND p.fecha_vencimiento < CAST(GETDATE() AS DATE)) AS atrasados,
      (SELECT COUNT(*) FROM dbo.reserva r
       WHERE r.estado = N'PENDIENTE' AND (${suc} IS NULL OR r.sucursal_id IS NULL OR r.sucursal_id = ${suc})) AS reservas,
      (SELECT COUNT(*) FROM dbo.credencial cr
       WHERE cr.estado = N'ACTIVA'
         AND cr.fecha_vencimiento BETWEEN CAST(GETDATE() AS DATE) AND DATEADD(DAY, 30, CAST(GETDATE() AS DATE))) AS credenciales,
      (SELECT COUNT(*) FROM dbo.vw_multas_pendientes_cliente m WHERE m.saldo_pendiente > 0) AS multas,
      (SELECT COUNT(*) FROM dbo.inventariosucursal i
       WHERE (${suc} IS NULL OR i.sucursal_id = ${suc}) AND i.cantidad_disponible < ${STOCK_MINIMO}) AS stock,
      (SELECT COUNT(*) FROM dbo.incidenciaejemplar ie
         INNER JOIN dbo.ejemplar ej ON ej.id = ie.ejemplar_id
         LEFT JOIN dbo.cubiculo cu ON cu.id = ej.cubiculo_id
         LEFT JOIN dbo.estante es ON es.id = cu.estante_id
       WHERE ie.estado <> N'RESUELTA' AND (${suc} IS NULL OR es.sucursal_id = ${suc})) AS incidencias`;

  const pendientes: PendienteDia[] = [
    { clave: 'vencen_hoy', texto: 'Préstamos vencen hoy', cantidad: num(c?.vencen_hoy), ruta: '/empleado/prestamos', urgente: false },
    { clave: 'atrasados', texto: 'Préstamos atrasados', cantidad: num(c?.atrasados), ruta: '/empleado/prestamos', urgente: num(c?.atrasados) > 0 },
    { clave: 'reservas_por_apartar', texto: 'Reservas por apartar o entregar', cantidad: num(c?.reservas), ruta: '/empleado/prestamos', urgente: false },
    { clave: 'credenciales_por_vencer', texto: 'Credenciales vencen este mes', cantidad: num(c?.credenciales), ruta: '/empleado/clientes', urgente: false },
    { clave: 'multas_por_cobrar', texto: 'Clientes con multas por cobrar', cantidad: num(c?.multas), ruta: '/empleado/caja', urgente: false },
    { clave: 'stock_bajo', texto: 'Libros con poco stock', cantidad: num(c?.stock), ruta: '/empleado/inventario', urgente: num(c?.stock) > 0 },
    { clave: 'incidencias_abiertas', texto: 'Incidencias sin resolver', cantidad: num(c?.incidencias), ruta: '/empleado/inventario', urgente: false },
  ];

  // RF-13.4 Casos concretos: los más antiguos de cada tema
  const casos = await prisma.$queryRaw<{ id: string; tipo: CasoPorAtender['tipo']; titulo: string; detalle: string; fecha: Date; ruta: string }[]>`
    SELECT TOP (12) x.id, x.tipo, x.titulo, x.detalle, x.fecha, x.ruta
    FROM (
      SELECT * FROM (
        SELECT TOP (4) CONCAT(N'atraso-', r.prestamo_id, N'-', r.codigo_barras) AS id, N'ATRASO' AS tipo, r.titulo,
               CONCAT(r.cliente, N' · ', r.dias_retraso, N' días de atraso · multa L ',
                      FORMAT(r.dias_retraso * ${MULTA_POR_DIA}, N'0.00')) AS detalle,
               CAST(r.fecha_limite_devolucion AS DATETIME2(0)) AS fecha, N'/empleado/prestamos' AS ruta
        FROM dbo.vw_clientes_prestamos_retrasados r
        WHERE r.dias_retraso > 0
        ORDER BY r.fecha_limite_devolucion
      ) a
      UNION ALL
      SELECT * FROM (
        SELECT TOP (3) CONCAT(N'multa-', m.cliente_id) AS id, N'MULTA' AS tipo, CONCAT(N'Multa pendiente de ', m.cliente) AS titulo,
               CONCAT(N'L ', FORMAT(m.saldo_pendiente, N'0.00'), N' · bloquea sus préstamos') AS detalle,
               CAST(m.multa_mas_antigua AS DATETIME2(0)) AS fecha, N'/empleado/caja' AS ruta
        FROM dbo.vw_multas_pendientes_cliente m
        WHERE m.saldo_pendiente > 0
        ORDER BY m.multa_mas_antigua
      ) b
      UNION ALL
      SELECT * FROM (
        SELECT TOP (3) CONCAT(N'reserva-', v.reserva_id) AS id, N'RESERVA' AS tipo, v.titulo,
               CONCAT(N'Reservado por ', v.cliente,
                      CASE WHEN r.ejemplar_id IS NOT NULL THEN N' · ya está apartado, entregar al cliente'
                           WHEN v.ejemplares_disponibles > 0 THEN N' · hay ejemplares para apartar'
                           ELSE N' · apartar cuando lo devuelvan' END) AS detalle,
               v.fecha_reserva AS fecha, N'/empleado/prestamos' AS ruta
        FROM dbo.vw_reservas_pendientes v
          INNER JOIN dbo.reserva r ON r.id = v.reserva_id
        WHERE ${suc} IS NULL OR r.sucursal_id IS NULL OR r.sucursal_id = ${suc}
        ORDER BY v.fecha_reserva
      ) c
      UNION ALL
      SELECT * FROM (
        SELECT TOP (3) CONCAT(N'stock-', i.sucursal_id, N'-', i.libro_id) AS id, N'STOCK' AS tipo, l.titulo,
               CONCAT(N'Quedan ', i.cantidad_disponible, N' en ', s.nombre) AS detalle,
               i.fecha_actualizacion AS fecha, N'/empleado/inventario' AS ruta
        FROM dbo.inventariosucursal i
          INNER JOIN dbo.libro l ON l.id = i.libro_id
          INNER JOIN dbo.sucursal s ON s.id = i.sucursal_id
        WHERE (${suc} IS NULL OR i.sucursal_id = ${suc}) AND i.cantidad_disponible < ${STOCK_MINIMO}
        ORDER BY i.cantidad_disponible, i.fecha_actualizacion
      ) d
      UNION ALL
      SELECT * FROM (
        SELECT TOP (3) CONCAT(N'cred-', ci.credencial_id) AS id, N'CREDENCIAL' AS tipo, CONCAT(N'Credencial vencida de ', ci.cliente) AS titulo,
               N'Renovarla para que pueda prestar' AS detalle, CAST(ci.fecha_vencimiento AS DATETIME2(0)) AS fecha, N'/empleado/clientes' AS ruta
        FROM dbo.vw_clientes_credenciales_inactivas ci
        WHERE ci.situacion = N'VENCIDA POR FECHA'
        ORDER BY ci.fecha_vencimiento DESC
      ) e
    ) x
    ORDER BY x.fecha`;

  return {
    empleado: {
      empleado_id: e.empleado_id,
      nombre_completo: e.nombre_completo,
      cargo: e.cargo,
      sucursal: e.sucursal ?? 'Todas las sucursales',
      ultimo_acceso: acceso ? fechaHora(acceso.fecha_hora) : null,
    },
    pendientes,
    por_atender: casos.map((x) => ({ ...x, fecha: fechaHora(x.fecha)! })),
  };
}

// ============================================================
// Datos de un cliente para el mostrador (pantallas 14, 15 y 16)
// ============================================================
type FilaCliente = {
  cliente_id: number;
  nombre_completo: string;
  nombre: string;
  segundo_nombre: string | null;
  apellido: string;
  segundo_apellido: string | null;
  correo: string | null;
  genero: 'M' | 'F' | null;
  fecha_nacimiento: Date | null;
  telefono: string | null;
  tipo_telefono: 'P' | 'L' | 'F' | null;
  tipo_cliente_id: number;
  tipo_cliente: string;
  limite_prestamos: number;
  fecha_registro: Date;
  nombre_usuario: string | null;
  credencial_id: number | null;
  credencial_estado: EstadoCredencial | null;
  credencial_vence: Date | null;
  prestamos_activos: number;
  multas_pendientes: number;
};

// Una fila por cliente activo. La credencial es la más reciente; una ACTIVA
// con fecha pasada se muestra como VENCIDA (igual que fn_puede_prestar).
async function buscarClientes(filtro: {
  clienteId?: number | null;
  credencialId?: number | null;
  texto?: string | null;
  tipoClienteId?: number | null;
  credencial?: string | null;
}): Promise<FilaCliente[]> {
  const texto = filtro.texto?.trim() ? `%${filtro.texto.trim()}%` : null;
  const numero = filtro.texto?.trim() && /^\d+$/.test(filtro.texto.trim()) ? Number(filtro.texto.trim()) : null;
  const filas = await prisma.$queryRaw<FilaCliente[]>`
    SELECT TOP (200) c.id AS cliente_id,
           CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) AS nombre_completo,
           p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido, p.correo, p.genero, p.fecha_nacimiento,
           t.numero AS telefono, t.tipo AS tipo_telefono,
           c.tipo_cliente_id, tc.nombre AS tipo_cliente, tc.limite_prestamos, c.fecha_registro,
           u.nombre_usuario,
           cr.id AS credencial_id,
           CASE WHEN cr.estado = N'ACTIVA' AND cr.fecha_vencimiento < CAST(GETDATE() AS DATE) THEN N'VENCIDA' ELSE cr.estado END AS credencial_estado,
           cr.fecha_vencimiento AS credencial_vence,
           dbo.fn_prestamos_activos_cliente(c.id) AS prestamos_activos,
           ISNULL(mp.saldo_pendiente, 0) AS multas_pendientes
    FROM dbo.cliente c
      INNER JOIN dbo.persona p ON p.id = c.persona_id
      INNER JOIN dbo.tipocliente tc ON tc.id = c.tipo_cliente_id
      LEFT JOIN dbo.usuario u ON u.persona_id = p.id
      LEFT JOIN dbo.vw_multas_pendientes_cliente mp ON mp.cliente_id = c.id
      OUTER APPLY (SELECT TOP (1) te.numero, te.tipo FROM dbo.telefono te WHERE te.persona_id = p.id ORDER BY te.id) t
      OUTER APPLY (SELECT TOP (1) x.id, x.estado, x.fecha_vencimiento FROM dbo.credencial x WHERE x.cliente_id = c.id ORDER BY x.id DESC) cr
    WHERE ISNULL(u.estado, 1) = 1
      AND (${filtro.clienteId ?? null} IS NULL OR c.id = ${filtro.clienteId ?? null})
      AND (${filtro.credencialId ?? null} IS NULL
           OR EXISTS (SELECT 1 FROM dbo.credencial x WHERE x.cliente_id = c.id AND x.id = ${filtro.credencialId ?? null}))
      AND (${filtro.tipoClienteId ?? null} IS NULL OR c.tipo_cliente_id = ${filtro.tipoClienteId ?? null})
      AND (${texto} IS NULL
           OR c.id = ${numero}
           OR CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) LIKE ${texto}
           OR p.correo LIKE ${texto}
           OR EXISTS (SELECT 1 FROM dbo.telefono te WHERE te.persona_id = p.id AND te.numero LIKE ${texto}))
    ORDER BY nombre_completo`;
  const estado = filtro.credencial ?? null;
  return filas
    .map((f) => ({ ...f, prestamos_activos: num(f.prestamos_activos), multas_pendientes: num(f.multas_pendientes), limite_prestamos: num(f.limite_prestamos) }))
    .filter((f) => !estado || (estado === 'SIN' ? f.credencial_id === null : f.credencial_estado === estado));
}

async function unCliente(filtro: { clienteId?: number; credencialId?: number }) {
  const [c] = await buscarClientes(filtro);
  if (!c) {
    throw new ErrorApp(
      404,
      'NO_ENCONTRADO',
      filtro.credencialId ? `No existe un carnet con el número ${filtro.credencialId}.` : `No existe un cliente con el número ${filtro.clienteId}.`,
    );
  }
  return c;
}

const credencialDe = (c: FilaCliente) =>
  c.credencial_id === null
    ? null
    : { credencial_id: c.credencial_id, estado: c.credencial_estado!, fecha_vencimiento: dia(c.credencial_vence)! };

// Misma lógica que dbo.fn_puede_prestar, con el motivo para mostrarlo
function motivoBloqueo(c: FilaCliente): string | null {
  if (c.credencial_estado !== 'ACTIVA') return 'La credencial no está activa o está vencida.';
  if (c.multas_pendientes > 0) return 'El cliente tiene multas pendientes.';
  if (c.prestamos_activos >= c.limite_prestamos) return 'El cliente alcanzó su límite de préstamos.';
  return null;
}

// Ejemplares apartados para el cliente: reservas y solicitudes PENDIENTES con ejemplar
async function apartadosDe(clienteId: number): Promise<ClienteMostrador['apartados']> {
  const filas = await prisma.$queryRaw<
    { reserva_id: number; ejemplar_id: number; codigo_barras: string; titulo: string; sucursal: string | null; tipo: string }[]
  >`
    SELECT r.id AS reserva_id, e.id AS ejemplar_id, e.codigo_barras, l.titulo, s.nombre AS sucursal, r.tipo FROM dbo.reserva r
      INNER JOIN dbo.ejemplar e ON e.id = r.ejemplar_id
      INNER JOIN dbo.libro l ON l.id = r.libro_id
      LEFT JOIN dbo.sucursal s ON s.id = r.sucursal_id
    WHERE r.cliente_id = ${clienteId}
      AND r.estado = N'PENDIENTE'
    ORDER BY r.fecha_reserva`;
  return filas.map((f) => ({ ...f, reserva_id: Number(f.reserva_id), ejemplar_id: Number(f.ejemplar_id) }));
}

function aMostrador(c: FilaCliente, apartados: ClienteMostrador['apartados']): ClienteMostrador {
  const motivo = motivoBloqueo(c);
  return {
    cliente_id: c.cliente_id,
    nombre: c.nombre_completo,
    tipo_cliente: c.tipo_cliente,
    credencial: credencialDe(c),
    prestamos_activos: c.prestamos_activos,
    limite_prestamos: c.limite_prestamos,
    multas_pendientes: c.multas_pendientes,
    puede_prestar: motivo === null,
    motivo_bloqueo: motivo,
    apartados,
  };
}

function aCaja(c: FilaCliente): ClienteCaja {
  return {
    cliente_id: c.cliente_id,
    nombre: c.nombre_completo,
    tipo_cliente_id: c.tipo_cliente_id,
    tipo_cliente: c.tipo_cliente,
    multas_pendientes: c.multas_pendientes,
  };
}

function aFila(c: FilaCliente): ClienteFila {
  return {
    cliente_id: c.cliente_id,
    nombre_completo: c.nombre_completo,
    correo: c.correo,
    telefono: c.telefono,
    tipo_cliente: c.tipo_cliente,
    credencial: credencialDe(c),
    prestamos_activos: c.prestamos_activos,
    multas_pendientes: c.multas_pendientes,
  };
}

function aDetalle(c: FilaCliente): ClienteDetalle {
  return {
    ...aFila(c),
    nombre: c.nombre,
    segundo_nombre: c.segundo_nombre ?? undefined,
    apellido: c.apellido,
    segundo_apellido: c.segundo_apellido ?? undefined,
    correo: c.correo ?? '',
    genero: c.genero ?? undefined,
    fecha_nacimiento: dia(c.fecha_nacimiento) ?? undefined,
    telefono: c.telefono ?? '',
    tipo_telefono: c.tipo_telefono ?? 'P',
    tipo_cliente_id: c.tipo_cliente_id,
    fecha_registro: dia(c.fecha_registro)!,
    nombre_usuario: c.nombre_usuario ?? '',
    limite_prestamos: c.limite_prestamos,
  };
}

// ============================================================
// Pantalla 14 · Préstamos y devoluciones
// ============================================================
export async function clienteMostrador(clienteId: number) {
  const c = await unCliente({ clienteId });
  return aMostrador(c, await apartadosDe(c.cliente_id));
}

// El QR del carnet trae el id de la credencial. Lo usan las pantallas 14, 15 y 16,
// así que devuelve lo que necesita cada una.
export async function clientePorCredencial(credencialId: number): Promise<ClienteMostrador & ClienteCaja> {
  const c = await unCliente({ credencialId });
  return { ...aMostrador(c, await apartadosDe(c.cliente_id)), ...aCaja(c) };
}

// Busca un ejemplar por su código de barras o por su número
export async function buscarEjemplar(codigo: string): Promise<EjemplarMostrador> {
  const limpio = codigo.trim();
  const id = /^\d{1,9}$/.test(limpio) ? Number(limpio) : null;
  const [e] = await prisma.$queryRaw<
    { ejemplar_id: number; codigo_barras: string; libro_id: number; titulo: string; estado: string;
      prestamo_id: number | null; cliente: string | null; fecha_vencimiento: Date | null }[]
  >`
    SELECT TOP (1) e.id AS ejemplar_id, e.codigo_barras, e.libro_id, l.titulo, ee.nombre AS estado,
           pr.prestamo_id, pr.cliente, pr.fecha_vencimiento
    FROM dbo.ejemplar e
      INNER JOIN dbo.libro l ON l.id = e.libro_id
      INNER JOIN dbo.estadoejemplar ee ON ee.id = e.estado_ejemplar_id
      OUTER APPLY (
        SELECT TOP (1) p.id AS prestamo_id, p.fecha_vencimiento,
               CONCAT_WS(N' ', pe.nombre, pe.segundo_nombre, pe.apellido, pe.segundo_apellido) AS cliente
        FROM dbo.detalleprestamo dp
          INNER JOIN dbo.prestamo p ON p.id = dp.prestamo_id
          INNER JOIN dbo.cliente cl ON cl.id = p.cliente_id
          INNER JOIN dbo.persona pe ON pe.id = cl.persona_id
        WHERE dp.ejemplar_id = e.id
          AND NOT EXISTS (SELECT 1 FROM dbo.detalledevolucion dd WHERE dd.detalle_prestamo_id = dp.id)
        ORDER BY p.id DESC
      ) pr
    WHERE e.codigo_barras = ${limpio} OR e.id = ${id}
    ORDER BY CASE WHEN e.codigo_barras = ${limpio} THEN 0 ELSE 1 END`;
  if (!e) throw new ErrorApp(404, 'NO_ENCONTRADO', `No existe un ejemplar con el código ${limpio}.`);
  return {
    ejemplar_id: e.ejemplar_id,
    codigo_barras: e.codigo_barras,
    libro_id: e.libro_id,
    titulo: e.titulo,
    estado: e.estado,
    prestamo:
      e.prestamo_id === null || e.estado !== 'Prestado'
        ? null
        : { prestamo_id: e.prestamo_id, cliente: e.cliente ?? '', fecha_vencimiento: dia(e.fecha_vencimiento)! },
  };
}

// ============================================================
// Pantalla 15 · Caja
// ============================================================
export async function opcionesCaja(empleadoId: number): Promise<OpcionesCaja> {
  const e = await empleadoSesion(empleadoId);
  const [sucursal] = await prisma.$queryRaw<{ sucursal_id: number; nombre: string }[]>`
    SELECT TOP (1) s.id AS sucursal_id, s.nombre
    FROM dbo.sucursal s
    WHERE ${e.sucursal_id} IS NULL OR s.id = ${e.sucursal_id}
    ORDER BY s.id`;
  if (!sucursal) throw new ErrorApp(409, 'SIN_SUCURSAL', 'No hay sucursales registradas');

  const formas = await prisma.$queryRaw<{ forma_pago_id: number; nombre: string }[]>`
    SELECT f.id AS forma_pago_id, f.nombre
    FROM dbo.formapago f
    WHERE f.id NOT IN (${PAGO_EN_LINEA}, ${PAGO_MIXTO}, ${PAGO_CONTRA_ENTREGA})
    ORDER BY f.id`;

  const impuestos = await prisma.$queryRaw<{ impuesto_id: number; nombre: string; porcentaje: unknown }[]>`
    SELECT i.id AS impuesto_id, i.nombre, i.porcentaje
    FROM dbo.impuesto i
    WHERE i.estado = 1
      AND i.fecha_inicio <= CAST(GETDATE() AS DATE)
      AND (i.fecha_fin IS NULL OR i.fecha_fin >= CAST(GETDATE() AS DATE))
    ORDER BY i.id`;

  const descuentos = await prisma.$queryRaw<
    { descuento_id: number; nombre: string; tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO'; valor: unknown; tipo_cliente_id: number | null; categoria_id: number | null }[]
  >`
    SELECT d.id AS descuento_id, d.nombre, d.tipo_descuento, d.valor, d.tipo_cliente_id, d.categoria_id
    FROM dbo.descuento d
    WHERE d.estado = 1
      AND d.fecha_inicio <= CAST(GETDATE() AS DATE)
      AND (d.fecha_fin IS NULL OR d.fecha_fin >= CAST(GETDATE() AS DATE))
    ORDER BY d.nombre`;

  const lista = impuestos.map((i) => ({ ...i, porcentaje: num(i.porcentaje) }));
  return {
    sucursal,
    formas_pago: formas,
    impuestos: lista,
    impuesto_predeterminado_id: lista.some((i) => i.impuesto_id === IMPUESTO_PREDETERMINADO)
      ? IMPUESTO_PREDETERMINADO
      : (lista[0]?.impuesto_id ?? IMPUESTO_PREDETERMINADO),
    descuentos: descuentos.map((d) => ({ ...d, valor: num(d.valor) })),
  };
}

// Busca por título, ISBN o número de libro en la sucursal del empleado
export async function librosCaja(empleadoId: number, buscar: string): Promise<LibroCaja[]> {
  const { sucursal } = await opcionesCaja(empleadoId);
  const texto = buscar.trim();
  if (texto.length < 2) return [];
  const patron = `%${texto}%`;
  const sinGuiones = texto.replace(/-/g, '');
  const isbn = sinGuiones.length >= 4 ? `%${sinGuiones}%` : null;
  const numero = /^\d{1,9}$/.test(texto) ? Number(texto) : null;

  const filas = await prisma.$queryRaw<
    { libro_id: number; titulo: string; isbn: string | null; categoria_id: number | null; categoria: string | null; precio_venta: unknown; existencias: number }[]
  >`
    SELECT TOP (8) l.id AS libro_id, l.titulo, ed.isbn, ca.categoria_id, ca.categoria, l.precio_venta,
           ISNULL(i.cantidad_disponible, 0) AS existencias
    FROM dbo.libro l
      INNER JOIN dbo.edicion ed ON ed.id = l.edicion_id
      LEFT JOIN dbo.inventariosucursal i ON i.libro_id = l.id AND i.sucursal_id = ${sucursal.sucursal_id}
      OUTER APPLY (SELECT TOP (1) c.id AS categoria_id, c.nombre AS categoria
                   FROM dbo.librocategoria lc
                     INNER JOIN dbo.categoria c ON c.id = lc.categoria_id
                   WHERE lc.libro_id = l.id
                   ORDER BY c.id) ca
    WHERE l.titulo LIKE ${patron}
       OR l.id = ${numero}
       OR REPLACE(ed.isbn, N'-', N'') LIKE ${isbn}
    ORDER BY CASE WHEN l.id = ${numero} THEN 0 ELSE 1 END, ISNULL(i.cantidad_disponible, 0) DESC, l.titulo`;

  return filas.map((l) => ({ ...l, precio_venta: numONulo(l.precio_venta), existencias: num(l.existencias) }));
}

export async function clienteCaja(clienteId: number) {
  return aCaja(await unCliente({ clienteId }));
}

// RF-15.7 · Una factura ya emitida con su detalle y sus pagos
export async function consultarFactura(facturaId: number): Promise<FacturaConsulta> {
  const [f] = await prisma.$queryRaw<
    { factura_id: number; fecha: Date; canal: string; cliente_id: number | null; cliente: string; empleado: string; subtotal: unknown; descuento_total: unknown; impuesto_total: unknown; total: unknown; total_pagado: unknown; saldo_pendiente: unknown; estado_pago: string }[]
  >`
    SELECT f.factura_id, f.fecha, f.canal, f.cliente_id, f.cliente, f.empleado, f.subtotal, f.descuento_total, f.impuesto_total, f.total, f.total_pagado, f.saldo_pendiente, f.estado_pago FROM dbo.vw_facturas f
    WHERE f.factura_id = ${facturaId}`;
  if (!f) throw new ErrorApp(404, 'NO_ENCONTRADO', `No existe la factura N.º ${facturaId}.`);

  const lineas = await prisma.$queryRaw<{ libro: string; cantidad: number; precio: unknown; descuento: unknown; impuesto: unknown }[]>`
    SELECT l.titulo AS libro, d.cantidad, d.precio_unitario AS precio, d.descuento, d.monto_impuesto AS impuesto FROM dbo.detallefactura d
      INNER JOIN dbo.libro l ON l.id = d.libro_id
    WHERE d.factura_id = ${facturaId}
    ORDER BY d.id`;

  const pagos = await prisma.$queryRaw<{ forma: string; monto: unknown; referencia: string | null }[]>`
    SELECT fp.nombre AS forma, p.monto, p.referencia FROM dbo.facturaformapago p
      INNER JOIN dbo.formapago fp ON fp.id = p.forma_pago_id
    WHERE p.factura_id = ${facturaId}`;

  return {
    factura_id: Number(f.factura_id),
    fecha: new Date(f.fecha).toISOString(),
    canal: f.canal,
    cliente_id: numONulo(f.cliente_id),
    cliente: f.cliente,
    empleado: f.empleado,
    subtotal: num(f.subtotal),
    descuento_total: num(f.descuento_total),
    impuesto_total: num(f.impuesto_total),
    total: num(f.total),
    total_pagado: num(f.total_pagado),
    saldo_pendiente: num(f.saldo_pendiente),
    estado_pago: f.estado_pago,
    lineas: lineas.map((l) => {
      const precio = num(l.precio);
      const descuento = num(l.descuento);
      const impuesto = num(l.impuesto);
      const cantidad = Number(l.cantidad);
      return { libro: l.libro, cantidad, precio, descuento, impuesto, importe: Math.round((precio * cantidad - descuento + impuesto) * 100) / 100 };
    }),
    pagos: pagos.map((p) => ({ forma: p.forma, monto: num(p.monto), referencia: p.referencia })),
  };
}

// Una fila por multa PENDIENTE del cliente
export async function multasCliente(clienteId: number): Promise<MultaPendiente[]> {
  await unCliente({ clienteId });
  const filas = await prisma.$queryRaw<
    { multa_id: number; libro: string; fecha_generacion: Date; dias_atraso: number; monto: unknown; abonado: unknown }[]
  >`
    SELECT m.id AS multa_id, l.titulo AS libro, m.fecha_generacion,
           CASE WHEN m.fecha_generacion > p.fecha_vencimiento
                THEN DATEDIFF(DAY, p.fecha_vencimiento, m.fecha_generacion) ELSE 0 END AS dias_atraso,
           m.monto, ISNULL(pg.abonado, 0) AS abonado
    FROM dbo.multa m
      INNER JOIN dbo.detalleprestamo dp ON dp.id = m.detalle_prestamo_id
      INNER JOIN dbo.prestamo p ON p.id = dp.prestamo_id
      INNER JOIN dbo.ejemplar e ON e.id = dp.ejemplar_id
      INNER JOIN dbo.libro l ON l.id = e.libro_id
      LEFT JOIN (SELECT pm.multa_id, SUM(pm.monto) AS abonado FROM dbo.pagomulta pm GROUP BY pm.multa_id) pg ON pg.multa_id = m.id
    WHERE p.cliente_id = ${clienteId} AND m.estado = N'PENDIENTE'
    ORDER BY m.fecha_generacion, m.id`;

  return filas.map((m) => {
    const monto = num(m.monto);
    const abonado = num(m.abonado);
    return {
      multa_id: m.multa_id,
      libro: m.libro,
      fecha_generacion: dia(m.fecha_generacion)!,
      dias_atraso: num(m.dias_atraso),
      monto,
      abonado,
      saldo: Math.round((monto - abonado) * 100) / 100,
    };
  });
}

export async function pagarMulta(multaId: number, monto: number, formaPagoId: number) {
  const [f] = await prisma.$queryRaw<{ pago_multa_id: number; saldo_pendiente: unknown; estado_multa: 'PAGADA' | 'PENDIENTE' }[]>`
    EXEC dbo.sp_registrar_pago_multa @multa_id = ${multaId}, @monto = ${monto}, @forma_pago_id = ${formaPagoId}`;
  if (!f) throw new ErrorApp(500, 'PAGO_MULTA_SIN_RESULTADO', 'El procedimiento no devolvió los datos del pago');
  return { pago_multa_id: f.pago_multa_id, saldo_pendiente: num(f.saldo_pendiente), estado_multa: f.estado_multa };
}

// ============================================================
// Pantalla 16 · Clientes y credenciales
// ============================================================
export async function tiposCliente(): Promise<TipoCliente[]> {
  const filas = await prisma.$queryRaw<TipoCliente[]>`
    SELECT tc.id AS tipo_cliente_id, tc.nombre, tc.limite_prestamos FROM dbo.tipocliente tc ORDER BY tc.nombre`;
  return filas.map((t) => ({ ...t, limite_prestamos: num(t.limite_prestamos) }));
}

export async function listarClientes(f: { texto?: string; tipo?: number; credencial?: string }) {
  const filas = await buscarClientes({ texto: f.texto, tipoClienteId: f.tipo, credencial: f.credencial });
  return filas.map(aFila);
}

export async function detalleCliente(clienteId: number) {
  return aDetalle(await unCliente({ clienteId }));
}

export async function historialCliente(clienteId: number): Promise<MovimientoCliente[]> {
  await unCliente({ clienteId });
  const filas = await prisma.$queryRaw<
    (Omit<MovimientoCliente, 'fecha_movimiento' | 'fecha_limite_devolucion' | 'fecha_devolucion' | 'monto_total'> & {
      fecha_movimiento: Date; fecha_limite_devolucion: Date | null; fecha_devolucion: Date | null; monto_total: unknown;
    })[]
  >`
    SELECT h.tipo_movimiento, h.fecha_movimiento, h.numero_documento, h.libro_id, h.titulo, h.cantidad,
           h.monto_total, h.fecha_limite_devolucion, h.fecha_devolucion, h.situacion
    FROM dbo.fn_historial_cliente(${clienteId}) h
    ORDER BY h.fecha_movimiento DESC, h.numero_documento DESC`;
  return filas.map((h) => ({
    ...h,
    cantidad: num(h.cantidad),
    monto_total: numONulo(h.monto_total),
    fecha_movimiento: fechaHora(h.fecha_movimiento)!,
    fecha_limite_devolucion: dia(h.fecha_limite_devolucion),
    fecha_devolucion: fechaHora(h.fecha_devolucion),
  }));
}

// RF-16.1 · sp_registrar_cliente y su acceso a la app (Better Auth)
export async function registrarCliente(datos: RegistrarCliente, empleadoId: number): Promise<ClienteRegistrado> {
  const correo = datos.correo.trim().toLowerCase();
  const existente = await prisma.auth_user.findUnique({ where: { email: correo } });
  if (existente) throw new ErrorApp(400, 'SQL_50001', 'El correo ya está registrado.');

  const contrasenaHash = await hashPassword(datos.contrasena);
  const [r] = await prisma.$queryRaw<{ cliente_id: number; persona_id: number; credencial_id: number; usuario_id: number; fecha_vencimiento: Date }[]>`
    EXEC dbo.sp_registrar_cliente
      @nombre = ${datos.nombre}, @segundo_nombre = ${datos.segundo_nombre || null},
      @apellido = ${datos.apellido}, @segundo_apellido = ${datos.segundo_apellido || null},
      @correo = ${correo}, @genero = ${datos.genero ?? null}, @fecha_nacimiento = ${datos.fecha_nacimiento ?? null},
      @telefono = ${datos.telefono}, @tipo_telefono = ${datos.tipo_telefono}, @tipo_cliente_id = ${datos.tipo_cliente_id},
      @nombre_usuario = ${datos.nombre_usuario}, @contrasena_hash = ${contrasenaHash}, @empleado_id = ${empleadoId}`;
  if (!r) throw new ErrorApp(500, 'REGISTRO_SIN_RESULTADO', 'El procedimiento no devolvió los datos del cliente');

  // Cuenta para iniciar sesión con el correo y la contraseña que eligió
  const cuenta = await auth.api.signUpEmail({ body: { name: datos.nombre, email: correo, password: datos.contrasena } });
  await prisma.auth_user.update({ where: { id: cuenta.user.id }, data: { usuarioId: r.usuario_id } });

  return { ...r, fecha_vencimiento: dia(r.fecha_vencimiento)! };
}

const regla = (mensaje: string) => new ErrorApp(400, 'REGLA_NEGOCIO', mensaje);

// RF-16.3 · Edita persona, teléfono principal, tipo de cliente y el correo de
// inicio de sesión en una transacción; cada cambio queda en historialcliente.
export async function editarCliente(clienteId: number, datos: DatosCliente, empleadoId: number) {
  const actual = await unCliente({ clienteId });
  const correo = datos.correo.trim().toLowerCase();
  const nombre = [datos.nombre, datos.segundo_nombre, datos.apellido, datos.segundo_apellido].filter(Boolean).join(' ');

  const [ocupado] = await prisma.$queryRaw<{ id: number }[]>`
    SELECT p.id
    FROM dbo.persona p
      INNER JOIN dbo.cliente c ON c.id = ${clienteId}
    WHERE p.correo = ${correo} AND p.id <> c.persona_id`;
  if (ocupado) throw regla('El correo ya lo usa otra persona.');

  const tipos = await tiposCliente();
  const tipo = tipos.find((t) => t.tipo_cliente_id === datos.tipo_cliente_id);
  if (!tipo) throw regla('El tipo de cliente no existe.');

  // Qué cambió, para el historial
  const cambios: { tipo: string; descripcion: string }[] = [];
  const genero = datos.genero ?? null;
  const nacimiento = datos.fecha_nacimiento ?? null;
  if (actual.nombre_completo !== nombre || (actual.genero ?? null) !== genero || dia(actual.fecha_nacimiento) !== nacimiento) {
    cambios.push({ tipo: 'Actualización de datos personales', descripcion: `Nombre: ${actual.nombre_completo} → ${nombre}` });
  }
  if ((actual.correo ?? '') !== correo) {
    cambios.push({ tipo: 'Actualización de correo', descripcion: `Correo: ${actual.correo ?? 'sin correo'} → ${correo}` });
  }
  if (actual.telefono !== datos.telefono || actual.tipo_telefono !== datos.tipo_telefono) {
    cambios.push({ tipo: 'Actualización de teléfono', descripcion: `Teléfono: ${actual.telefono ?? 'ninguno'} → ${datos.telefono} (${datos.tipo_telefono})` });
  }
  if (actual.tipo_cliente_id !== datos.tipo_cliente_id) {
    cambios.push({ tipo: 'Cambio de tipo de cliente', descripcion: `Tipo de cliente: ${actual.tipo_cliente} → ${tipo.nombre}` });
  }

  await prisma.$transaction(async (tx) => {
    const [cli] = await tx.$queryRaw<{ persona_id: number }[]>`SELECT c.persona_id FROM dbo.cliente c WHERE c.id = ${clienteId}`;
    const persona_id = cli!.persona_id;
    await tx.$executeRaw`
      UPDATE dbo.persona
      SET nombre = ${datos.nombre}, segundo_nombre = ${datos.segundo_nombre || null},
          apellido = ${datos.apellido}, segundo_apellido = ${datos.segundo_apellido || null},
          correo = ${correo}, genero = ${genero}, fecha_nacimiento = ${nacimiento}
      WHERE id = ${persona_id}`;

    // El correo también es el de inicio de sesión
    await tx.$executeRaw`
      UPDATE au
      SET email = ${correo}
      FROM dbo.auth_user au
        INNER JOIN dbo.usuario u ON u.id = au.usuarioId
      WHERE u.persona_id = ${persona_id} AND au.email <> ${correo}`;

    const telefono = await tx.$executeRaw`
      UPDATE dbo.telefono
      SET numero = ${datos.telefono}, tipo = ${datos.tipo_telefono}
      WHERE id = (SELECT TOP (1) t.id FROM dbo.telefono t WHERE t.persona_id = ${persona_id} ORDER BY t.id)`;
    if (telefono === 0) {
      await tx.$executeRaw`INSERT INTO dbo.telefono (numero, persona_id, tipo) VALUES (${datos.telefono}, ${persona_id}, ${datos.tipo_telefono})`;
    }

    await tx.$executeRaw`UPDATE dbo.cliente SET tipo_cliente_id = ${datos.tipo_cliente_id} WHERE id = ${clienteId}`;

    for (const c of cambios) {
      await tx.$executeRaw`
        INSERT INTO dbo.historialcliente (cliente_id, empleado_id, tipo_cambio, descripcion)
        VALUES (${clienteId}, ${empleadoId}, ${c.tipo}, ${c.descripcion.slice(0, 250)})`;
    }
  });
  return detalleCliente(clienteId);
}

// RF-16.4 · Baja del cliente: no se borran filas (su historial se conserva).
// Desactiva su usuario, suspende sus credenciales y cierra sus sesiones.
export async function eliminarCliente(clienteId: number, empleadoId: number) {
  const c = await unCliente({ clienteId });
  if (c.prestamos_activos > 0) throw regla('El cliente tiene préstamos abiertos; debe devolverlos antes de la baja.');
  if (c.multas_pendientes > 0) throw regla('El cliente tiene multas pendientes; debe pagarlas antes de la baja.');
  const [reserva] = await prisma.$queryRaw<{ id: number }[]>`
    SELECT TOP (1) r.id FROM dbo.reserva r WHERE r.cliente_id = ${clienteId} AND r.estado = N'PENDIENTE'`;
  if (reserva) throw regla('El cliente tiene reservas pendientes; cancélelas antes de la baja.');

  await prisma.$transaction(async (tx) => {
    const [cli] = await tx.$queryRaw<{ persona_id: number }[]>`SELECT c.persona_id FROM dbo.cliente c WHERE c.id = ${clienteId}`;
    const persona_id = cli!.persona_id;
    await tx.$executeRaw`UPDATE dbo.usuario SET estado = 0 WHERE persona_id = ${persona_id}`;
    await tx.$executeRaw`UPDATE dbo.credencial SET estado = N'SUSPENDIDA' WHERE cliente_id = ${clienteId} AND estado = N'ACTIVA'`;
    await tx.$executeRaw`
      DELETE s
      FROM dbo.auth_session s
        INNER JOIN dbo.auth_user au ON au.id = s.userId
        INNER JOIN dbo.usuario u ON u.id = au.usuarioId
      WHERE u.persona_id = ${persona_id}`;
    await tx.$executeRaw`
      INSERT INTO dbo.historialcliente (cliente_id, empleado_id, tipo_cambio, descripcion)
      VALUES (${clienteId}, ${empleadoId}, N'Baja del cliente', N'Usuario desactivado y credenciales suspendidas.')`;
  });
  return null;
}

// RF-16.5 · sp_renovar_credencial
export async function cambiarCredencial(clienteId: number, { accion }: CambiarCredencial, empleadoId: number): Promise<CredencialActualizada> {
  await unCliente({ clienteId });
  const [r] = await prisma.$queryRaw<{ credencial_id: number; estado: EstadoCredencial; fecha_vencimiento: Date }[]>`
    EXEC dbo.sp_renovar_credencial @cliente_id = ${clienteId}, @accion = ${accion}, @empleado_id = ${empleadoId}`;
  if (!r) throw new ErrorApp(500, 'CREDENCIAL_SIN_RESULTADO', 'El procedimiento no devolvió la credencial');
  const vence = dia(r.fecha_vencimiento)!;
  const hoy = new Date().toISOString().slice(0, 10);
  return { credencial_id: r.credencial_id, estado: r.estado === 'ACTIVA' && vence < hoy ? 'VENCIDA' : r.estado, fecha_vencimiento: vence };
}
