// Pantalla 21 · Usuarios y bitácora (solo Administrador).
// Contratos: packages/shared/src/usuarios-bitacora.ts
import { randomInt } from 'node:crypto';
import type {
  Cuenta,
  CuentaCreada,
  ContrasenaRestablecida,
  CrearCuenta,
  Empleado,
  FilaBitacora,
  OpcionesUsuarios,
  PaginaBitacora,
  RegistrarEmpleado,
} from '@muchotexto/shared';
import { hashPassword } from 'better-auth/crypto';
import { auth } from '../../compartido/auth.js';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type { Prisma } from '../../generated/prisma/client.js';

const ROL_ADMIN = 1;
const ROL_CLIENTE = 16;
export const POR_PAGINA_BITACORA = 15;

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const regla = (codigo: string, mensaje: string) => new ErrorApp(400, codigo, mensaje);

// Contraseña temporal fácil de dictar: sin 0/O ni 1/l (ej. Kp7mQ-x3RtZ)
function contrasenaTemporal() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const texto = Array.from({ length: 10 }, () => letras[randomInt(letras.length)]).join('');
  return `${texto.slice(0, 5)}-${texto.slice(5)}`;
}

// Deja la acción en la bitácora (dbo.sp_registrar_auditoria), dentro de la transacción si hay una
async function auditar(
  db: Prisma.TransactionClient | typeof prisma,
  usuarioId: number,
  accion: 'INSERT' | 'UPDATE',
  tabla: string,
  registro: number,
  detalle: string,
) {
  await db.$queryRaw`
    EXEC dbo.sp_registrar_auditoria
      @usuario_id = ${usuarioId}, @accion = ${accion}, @tabla_afectada = ${tabla},
      @registro_id = ${String(registro)}, @detalle = ${detalle.slice(0, 500)}`;
}

// ---------- Opciones ----------
export async function opcionesUsuarios(): Promise<OpcionesUsuarios> {
  const [roles, cargos] = await Promise.all([
    prisma.$queryRaw<{ id: number; nombre: string; descripcion: string | null }[]>`SELECT r.id, r.nombre, r.descripcion FROM dbo.rol r ORDER BY r.id`,
    prisma.$queryRaw<{ id: number; nombre: string }[]>`SELECT c.id, c.nombre FROM dbo.cargo c ORDER BY c.nombre`,
  ]);
  return { roles, cargos };
}

// ---------- RF-21.1 Cuentas ----------
type FiltroCuentas = { texto?: string; rol_id?: number; estado?: 0 | 1; tipo?: 'EMPLEADO' | 'CLIENTE'; usuario_id?: number };

async function buscarCuentas(f: FiltroCuentas): Promise<Cuenta[]> {
  const texto = f.texto?.trim() ? `%${f.texto.trim()}%` : null;
  const filas = await prisma.$queryRaw<(Omit<Cuenta, 'estado'> & { estado: number })[]>`
    SELECT TOP (300) u.id AS usuario_id, u.nombre_usuario,
           CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) AS nombre_completo,
           p.correo,
           CASE WHEN e.id IS NOT NULL THEN N'EMPLEADO' ELSE N'CLIENTE' END AS tipo,
           u.rol_id, r.nombre AS rol, u.estado,
           CONVERT(VARCHAR(19), u.fecha_creacion, 120) AS fecha_creacion,
           CONVERT(VARCHAR(19), ac.ultimo, 120) AS ultimo_acceso,
           e.id AS empleado_id, e.codigo_empleado, ca.nombre AS cargo
    FROM dbo.usuario u
      INNER JOIN dbo.persona p ON p.id = u.persona_id
      INNER JOIN dbo.rol r ON r.id = u.rol_id
      LEFT JOIN dbo.empleado e ON e.persona_id = p.id
      LEFT JOIN dbo.cargo ca ON ca.id = e.cargo_id
      OUTER APPLY (SELECT MAX(a.fecha_hora) AS ultimo FROM dbo.auditoria a WHERE a.usuario_id = u.id AND a.accion = N'LOGIN') ac
    WHERE (${f.usuario_id ?? null} IS NULL OR u.id = ${f.usuario_id ?? null})
      AND (${texto} IS NULL
           OR u.nombre_usuario LIKE ${texto} OR p.correo LIKE ${texto} OR e.codigo_empleado LIKE ${texto}
           OR CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) LIKE ${texto})
      AND (${f.rol_id ?? null} IS NULL OR u.rol_id = ${f.rol_id ?? null})
      AND (${f.estado ?? null} IS NULL OR u.estado = ${f.estado ?? null})
      AND (${f.tipo ?? null} IS NULL OR CASE WHEN e.id IS NOT NULL THEN N'EMPLEADO' ELSE N'CLIENTE' END = ${f.tipo ?? null})
    ORDER BY tipo DESC, u.nombre_usuario`;
  return filas.map((c) => ({ ...c, estado: num(c.estado) === 1 ? 1 : 0 }));
}

export const listarCuentas = (f: FiltroCuentas) => buscarCuentas(f);

export async function unaCuenta(usuarioId: number): Promise<Cuenta> {
  const [c] = await buscarCuentas({ usuario_id: usuarioId });
  if (!c) throw new ErrorApp(404, 'NO_ENCONTRADO', 'La cuenta no existe.');
  return c;
}

// ---------- RF-21.2 Crear la cuenta de un empleado ----------
// dbo.usuario y su cuenta para iniciar sesión (auth_user + auth_account) con una contraseña temporal
export async function crearCuenta(d: CrearCuenta, adminId: number): Promise<CuentaCreada> {
  const [e] = await prisma.$queryRaw<{ persona_id: number; codigo_empleado: string; correo: string | null; nombre: string; cuenta: number }[]>`
    SELECT e.persona_id, e.codigo_empleado, p.correo, p.nombre,
           (SELECT COUNT(*) FROM dbo.usuario u WHERE u.persona_id = e.persona_id) AS cuenta
    FROM dbo.empleado e
      INNER JOIN dbo.persona p ON p.id = e.persona_id
    WHERE e.id = ${d.empleado_id}`;
  if (!e) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El empleado no existe.');
  if (num(e.cuenta)) throw regla('YA_TIENE_CUENTA', 'Ese empleado ya tiene una cuenta.');
  if (!e.correo) throw regla('SIN_CORREO', 'El empleado no tiene correo; regístralo para que pueda iniciar sesión.');
  const [usado] = await prisma.$queryRaw<{ id: number }[]>`SELECT u.id FROM dbo.usuario u WHERE u.nombre_usuario = ${d.nombre_usuario}`;
  if (usado) throw regla('USUARIO_REPETIDO', `El usuario "${d.nombre_usuario}" ya existe.`);
  const [rol] = await prisma.$queryRaw<{ nombre: string }[]>`SELECT r.nombre FROM dbo.rol r WHERE r.id = ${d.rol_id}`;
  if (!rol || d.rol_id === ROL_CLIENTE) throw regla('ROL_NO_VALIDO', 'Elige un rol de empleado.');
  if (await prisma.auth_user.findUnique({ where: { email: e.correo } })) {
    throw regla('CORREO_REPETIDO', 'Ya hay una cuenta para iniciar sesión con ese correo.');
  }

  const temporal = contrasenaTemporal();
  const hash = await hashPassword(temporal);
  const usuarioId = await prisma.$transaction(async (tx) => {
    const [u] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO dbo.usuario (nombre_usuario, contrasena_hash, persona_id, rol_id)
      OUTPUT INSERTED.id
      VALUES (${d.nombre_usuario}, ${hash}, ${e.persona_id}, ${d.rol_id})`;
    await auditar(tx, adminId, 'INSERT', 'usuario', u!.id, `Cuenta "${d.nombre_usuario}" creada para ${e.codigo_empleado} con el rol ${rol.nombre}.`);
    return u!.id;
  });

  const cuenta = await auth.api.signUpEmail({ body: { name: e.nombre, email: e.correo, password: temporal } });
  await prisma.auth_user.update({ where: { id: cuenta.user.id }, data: { usuarioId } });
  return { cuenta: await unaCuenta(usuarioId), contrasena_temporal: temporal };
}

// Siempre debe quedar al menos un Administrador activo
async function quedaOtroAdmin(usuarioId: number) {
  const [r] = await prisma.$queryRaw<{ n: number }[]>`
    SELECT COUNT(*) AS n FROM dbo.usuario u WHERE u.rol_id = ${ROL_ADMIN} AND u.estado = 1 AND u.id <> ${usuarioId}`;
  return num(r?.n) > 0;
}

// ---------- RF-21.3 Cambiar rol ----------
export async function cambiarRol(usuarioId: number, rolId: number, adminId: number): Promise<Cuenta> {
  const c = await unaCuenta(usuarioId);
  const [nuevo] = await prisma.$queryRaw<{ nombre: string }[]>`SELECT r.nombre FROM dbo.rol r WHERE r.id = ${rolId}`;
  if (!nuevo) throw regla('ROL_NO_VALIDO', 'El rol no existe.');
  if (c.rol_id === rolId) return c;
  if (usuarioId === adminId) throw regla('PROPIA_CUENTA', 'No puedes cambiar tu propio rol.');
  if (c.tipo === 'CLIENTE' || rolId === ROL_CLIENTE) {
    throw regla('ROL_NO_VALIDO', 'Las cuentas de clientes siempre tienen el rol Cliente, y las de empleados nunca.');
  }
  if (c.rol_id === ROL_ADMIN && !(await quedaOtroAdmin(usuarioId))) {
    throw regla('ULTIMO_ADMIN', 'Es el último Administrador activo: primero da ese rol a otra cuenta.');
  }
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`UPDATE dbo.usuario SET rol_id = ${rolId} WHERE id = ${usuarioId}`;
    await auditar(tx, adminId, 'UPDATE', 'usuario', usuarioId, `Rol de "${c.nombre_usuario}" cambiado de ${c.rol} a ${nuevo.nombre}.`);
  });
  return unaCuenta(usuarioId);
}

// ---------- RF-21.4 Activar o desactivar ----------
// Al desactivar se cierran sus sesiones abiertas
export async function cambiarEstado(usuarioId: number, estado: 0 | 1, adminId: number): Promise<Cuenta> {
  const c = await unaCuenta(usuarioId);
  if (c.estado === estado) return c;
  if (estado === 0 && usuarioId === adminId) throw regla('PROPIA_CUENTA', 'No puedes desactivar tu propia cuenta.');
  if (estado === 0 && c.rol_id === ROL_ADMIN && !(await quedaOtroAdmin(usuarioId))) {
    throw regla('ULTIMO_ADMIN', 'Es el último Administrador activo: no se puede desactivar.');
  }
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`UPDATE dbo.usuario SET estado = ${estado} WHERE id = ${usuarioId}`;
    if (estado === 0) {
      await tx.$executeRaw`
        DELETE s
        FROM dbo.auth_session s
          INNER JOIN dbo.auth_user au ON au.id = s.userId
        WHERE au.usuarioId = ${usuarioId}`;
    }
    await auditar(tx, adminId, 'UPDATE', 'usuario', usuarioId,
      `Cuenta "${c.nombre_usuario}" ${estado ? 'activada' : 'desactivada (se cerraron sus sesiones)'}.`);
  });
  return unaCuenta(usuarioId);
}

// ---------- RF-21.5 Restablecer contraseña ----------
// Guarda el hash nuevo en auth_account.password y usuario.contrasena_hash, y cierra sus sesiones
export async function restablecerContrasena(usuarioId: number, adminId: number): Promise<ContrasenaRestablecida> {
  const c = await unaCuenta(usuarioId);
  if (c.estado === 0) throw regla('CUENTA_INACTIVA', 'Activa la cuenta antes de restablecer su contraseña.');
  const cuenta = await prisma.auth_user.findFirst({ where: { usuarioId } });
  if (!cuenta) throw regla('SIN_ACCESO', 'La cuenta no tiene acceso para iniciar sesión.');

  const temporal = contrasenaTemporal();
  const hash = await hashPassword(temporal);
  await prisma.$transaction(async (tx) => {
    const cambiada = await tx.auth_account.updateMany({
      where: { userId: cuenta.id, providerId: 'credential' },
      data: { password: hash, updatedAt: new Date() },
    });
    if (cambiada.count === 0) {
      await tx.auth_account.create({
        data: { id: crypto.randomUUID(), accountId: cuenta.id, providerId: 'credential', userId: cuenta.id, password: hash },
      });
    }
    await tx.$executeRaw`UPDATE dbo.usuario SET contrasena_hash = ${hash} WHERE id = ${usuarioId}`;
    await tx.auth_session.deleteMany({ where: { userId: cuenta.id } });
    await auditar(tx, adminId, 'UPDATE', 'usuario', usuarioId, `Contraseña de "${c.nombre_usuario}" restablecida (temporal).`);
  });
  return { usuario_id: usuarioId, contrasena_temporal: temporal };
}

// ---------- RF-21.6 Empleados ----------
type FiltroEmpleados = { texto?: string; cargo_id?: number; sin_cuenta?: boolean; empleado_id?: number };

export async function listarEmpleados(f: FiltroEmpleados): Promise<Empleado[]> {
  const texto = f.texto?.trim() ? `%${f.texto.trim()}%` : null;
  const filas = await prisma.$queryRaw<(Omit<Empleado, 'estado_cuenta' | 'fecha_contratacion'> & { estado_cuenta: number | null; fecha_contratacion: string })[]>`
    SELECT e.id AS empleado_id, e.codigo_empleado,
           CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) AS nombre_completo,
           p.correo, e.cargo_id, ca.nombre AS cargo,
           CONVERT(VARCHAR(10), e.fecha_contratacion, 23) AS fecha_contratacion,
           u.id AS usuario_id, u.nombre_usuario, r.nombre AS rol, u.estado AS estado_cuenta
    FROM dbo.empleado e
      INNER JOIN dbo.persona p ON p.id = e.persona_id
      INNER JOIN dbo.cargo ca ON ca.id = e.cargo_id
      LEFT JOIN dbo.usuario u ON u.persona_id = p.id
      LEFT JOIN dbo.rol r ON r.id = u.rol_id
    WHERE (${f.empleado_id ?? null} IS NULL OR e.id = ${f.empleado_id ?? null})
      AND (${texto} IS NULL
           OR e.codigo_empleado LIKE ${texto} OR p.correo LIKE ${texto} OR u.nombre_usuario LIKE ${texto}
           OR CONCAT_WS(N' ', p.nombre, p.segundo_nombre, p.apellido, p.segundo_apellido) LIKE ${texto})
      AND (${f.cargo_id ?? null} IS NULL OR e.cargo_id = ${f.cargo_id ?? null})
      AND (${f.sin_cuenta ? 1 : 0} = 0 OR u.id IS NULL)
    ORDER BY e.codigo_empleado`;
  return filas.map((e) => ({ ...e, estado_cuenta: e.estado_cuenta === null ? null : num(e.estado_cuenta) === 1 ? 1 : 0 }));
}

// Persona + empleado en una transacción; el código (EMP-031) es consecutivo
export async function registrarEmpleado(d: RegistrarEmpleado, adminId: number): Promise<Empleado> {
  const correo = d.correo.trim().toLowerCase();
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Tegucigalpa' });
  if (d.fecha_contratacion > hoy) throw regla('FECHA_NO_VALIDA', 'La fecha de contratación no puede ser futura.');
  const [r] = await prisma.$queryRaw<{ correo: number; cargo: string | null }[]>`
    SELECT (SELECT COUNT(*) FROM dbo.persona p WHERE p.correo = ${correo}) AS correo,
           (SELECT c.nombre FROM dbo.cargo c WHERE c.id = ${d.cargo_id}) AS cargo`;
  if (num(r?.correo)) throw regla('CORREO_REPETIDO', 'Ya hay una persona registrada con ese correo.');
  if (!r?.cargo) throw regla('CARGO_NO_VALIDO', 'El cargo no existe.');

  const empleadoId = await prisma.$transaction(async (tx) => {
    const [p] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO dbo.persona (nombre, segundo_nombre, apellido, segundo_apellido, correo, genero, fecha_nacimiento)
      OUTPUT INSERTED.id
      VALUES (${d.nombre}, ${d.segundo_nombre || null}, ${d.apellido}, ${d.segundo_apellido || null}, ${correo},
              ${d.genero ?? null}, ${d.fecha_nacimiento ?? null})`;
    // Bloquea la tabla para que dos registros a la vez no saquen el mismo código
    const [siguiente] = await tx.$queryRaw<{ n: number }[]>`
      SELECT ISNULL(MAX(e.id), 0) + 1 AS n FROM dbo.empleado e WITH (UPDLOCK, HOLDLOCK)`;
    const codigo = `EMP-${String(num(siguiente?.n)).padStart(3, '0')}`;
    const [e] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO dbo.empleado (codigo_empleado, fecha_contratacion, persona_id, cargo_id)
      OUTPUT INSERTED.id
      VALUES (${codigo}, ${d.fecha_contratacion}, ${p!.id}, ${d.cargo_id})`;
    await auditar(tx, adminId, 'INSERT', 'empleado', e!.id, `Empleado ${codigo} registrado como ${r.cargo}.`);
    return e!.id;
  });
  const [empleado] = await listarEmpleados({ empleado_id: empleadoId });
  return empleado!;
}

// ---------- RF-21.7 Bitácora (dbo.auditoria) ----------
export async function consultarBitacora(f: {
  usuario?: string; accion?: string; tabla?: string; desde?: string; hasta?: string; pagina: number;
}): Promise<PaginaBitacora> {
  const usuario = f.usuario?.trim().toLowerCase() || null;
  const patron = usuario ? `%${usuario}%` : null;
  // "sistema" encuentra las acciones sin usuario
  const sistema = usuario !== null && 'sistema'.includes(usuario) ? 1 : 0;
  const accion = f.accion ?? null;
  const tabla = f.tabla || null;
  const desde = f.desde ?? null;
  const hasta = f.hasta ?? null;
  const saltar = (f.pagina - 1) * POR_PAGINA_BITACORA;

  const [conteo] = await prisma.$queryRaw<{ total: number }[]>`
    SELECT COUNT(*) AS total
    FROM dbo.auditoria a
      LEFT JOIN dbo.usuario u ON u.id = a.usuario_id
    WHERE (${patron} IS NULL OR u.nombre_usuario LIKE ${patron} OR (${sistema} = 1 AND a.usuario_id IS NULL))
      AND (${accion} IS NULL OR a.accion = ${accion})
      AND (${tabla} IS NULL OR a.tabla_afectada = ${tabla})
      AND (${desde} IS NULL OR a.fecha_hora >= ${desde})
      AND (${hasta} IS NULL OR a.fecha_hora < DATEADD(DAY, 1, CAST(${hasta} AS DATE)))`;

  const filas = await prisma.$queryRaw<FilaBitacora[]>`
    SELECT a.id AS auditoria_id, CONVERT(VARCHAR(19), a.fecha_hora, 120) AS fecha_hora, a.usuario_id,
           u.nombre_usuario, a.accion, a.tabla_afectada, a.registro_id, a.detalle
    FROM dbo.auditoria a
      LEFT JOIN dbo.usuario u ON u.id = a.usuario_id
    WHERE (${patron} IS NULL OR u.nombre_usuario LIKE ${patron} OR (${sistema} = 1 AND a.usuario_id IS NULL))
      AND (${accion} IS NULL OR a.accion = ${accion})
      AND (${tabla} IS NULL OR a.tabla_afectada = ${tabla})
      AND (${desde} IS NULL OR a.fecha_hora >= ${desde})
      AND (${hasta} IS NULL OR a.fecha_hora < DATEADD(DAY, 1, CAST(${hasta} AS DATE)))
    ORDER BY a.fecha_hora DESC, a.id DESC
    OFFSET ${saltar} ROWS FETCH NEXT ${POR_PAGINA_BITACORA} ROWS ONLY`;

  const tablas = await prisma.$queryRaw<{ tabla_afectada: string }[]>`
    SELECT DISTINCT a.tabla_afectada FROM dbo.auditoria a ORDER BY a.tabla_afectada`;

  return {
    filas,
    total: num(conteo?.total),
    pagina: f.pagina,
    por_pagina: POR_PAGINA_BITACORA,
    tablas: tablas.map((t) => t.tabla_afectada),
  };
}
