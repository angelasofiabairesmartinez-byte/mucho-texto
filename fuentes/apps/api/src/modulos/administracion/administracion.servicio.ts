// Pantallas 21 · Usuarios y bitácora y 22 · Ajustes (solo Administrador).
import type {
  Ajustes,
  Catalogo,
  CrearEmpleado,
  EmpleadoCreado,
  EntradaBitacora,
  FiltrosUsuarios,
  GuardarCatalogo,
  GuardarSucursal,
  GuardarTipoCliente,
  OpcionesUsuarios,
  PaginaBitacora,
  UsuarioFila,
} from '@muchotexto/shared';
import type { GuardarDescuento, GuardarImpuesto } from '@muchotexto/shared';
import { hashPassword } from 'better-auth/crypto';
import { auth } from '../../compartido/auth.js';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';

const POR_PAGINA = 50;
const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const dia = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString().slice(0, 10) : String(f).slice(0, 10));
const fechaHora = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString() : String(f));

// ============================================================
// Pantalla 21 · Usuarios
// ============================================================
export async function listarUsuarios(f: FiltrosUsuarios): Promise<UsuarioFila[]> {
  const texto = f.texto?.trim() ? `%${f.texto.trim()}%` : null;
  const filas = await prisma.$queryRaw<
    (Omit<UsuarioFila, 'fecha_creacion' | 'ultimo_acceso' | 'tiene_acceso' | 'estado'> & {
      estado: number; fecha_creacion: Date; ultimo_acceso: Date | null; tiene_acceso: number;
    })[]
  >`
    SELECT TOP (300) v.usuario_id, v.nombre_usuario, v.nombre_completo, v.correo, v.rol_id, v.rol, v.tipo,
           v.codigo_empleado, v.cargo, v.sucursal, v.estado, v.fecha_creacion, v.ultimo_acceso, v.tiene_acceso
    FROM dbo.vw_usuarios v
    WHERE (${texto} IS NULL
           OR v.nombre_completo LIKE ${texto} OR v.nombre_usuario LIKE ${texto}
           OR v.correo LIKE ${texto} OR v.codigo_empleado LIKE ${texto})
      AND (${f.rol_id ?? null} IS NULL OR v.rol_id = ${f.rol_id ?? null})
      AND (${f.tipo ?? null} IS NULL OR v.tipo = ${f.tipo ?? null})
      AND (${f.estado ?? null} IS NULL OR v.estado = ${f.estado ?? null})
    ORDER BY CASE v.tipo WHEN N'EMPLEADO' THEN 0 ELSE 1 END, v.nombre_completo`;
  return filas.map((u) => ({
    ...u,
    estado: num(u.estado) === 1 ? 1 : 0,
    fecha_creacion: fechaHora(u.fecha_creacion)!,
    ultimo_acceso: fechaHora(u.ultimo_acceso),
    tiene_acceso: num(u.tiene_acceso) === 1,
  }));
}

export async function opcionesUsuarios(): Promise<OpcionesUsuarios> {
  const [roles, cargos, sucursales] = await Promise.all([
    prisma.$queryRaw<{ id: number; nombre: string; descripcion: string | null; usuarios: number }[]>`
      SELECT r.id, r.nombre, r.descripcion, (SELECT COUNT(*) FROM dbo.usuario u WHERE u.rol_id = r.id) AS usuarios
      FROM dbo.rol r
      ORDER BY r.id`,
    prisma.$queryRaw<{ id: number; nombre: string }[]>`SELECT c.id, c.nombre FROM dbo.cargo c ORDER BY c.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string }[]>`SELECT s.id, s.nombre FROM dbo.sucursal s ORDER BY s.nombre`,
  ]);
  return { roles: roles.map((r) => ({ ...r, usuarios: num(r.usuarios) })), cargos, sucursales };
}

// sp_crear_usuario_empleado y su cuenta para iniciar sesión
export async function crearEmpleado(d: CrearEmpleado, adminId: number): Promise<EmpleadoCreado> {
  const correo = d.correo.trim().toLowerCase();
  if (await prisma.auth_user.findUnique({ where: { email: correo } })) {
    throw new ErrorApp(400, 'SQL_50001', 'El correo ya está registrado.');
  }
  const contrasenaHash = await hashPassword(d.contrasena);
  const [r] = await prisma.$queryRaw<EmpleadoCreado[]>`
    EXEC dbo.sp_crear_usuario_empleado
      @nombre = ${d.nombre}, @segundo_nombre = ${d.segundo_nombre || null},
      @apellido = ${d.apellido}, @segundo_apellido = ${d.segundo_apellido || null},
      @correo = ${correo}, @telefono = ${d.telefono}, @tipo_telefono = ${d.tipo_telefono},
      @cargo_id = ${d.cargo_id}, @sucursal_id = ${d.sucursal_id}, @rol_id = ${d.rol_id},
      @nombre_usuario = ${d.nombre_usuario}, @contrasena_hash = ${contrasenaHash},
      @fecha_contratacion = ${d.fecha_contratacion ?? null}`;
  if (!r) throw new ErrorApp(500, 'EMPLEADO_SIN_RESULTADO', 'El procedimiento no devolvió el empleado');

  const cuenta = await auth.api.signUpEmail({ body: { name: d.nombre, email: correo, password: d.contrasena } });
  await prisma.auth_user.update({ where: { id: cuenta.user.id }, data: { usuarioId: r.usuario_id } });
  await bitacora(adminId, 'INSERT', 'empleado', r.empleado_id, `Empleado ${r.codigo_empleado} y usuario ${d.nombre_usuario}`);
  return r;
}

export async function cambiarRol(usuarioId: number, rolId: number, adminId: number) {
  const [r] = await prisma.$queryRaw<{ usuario_id: number; rol_id: number; rol: string }[]>`
    EXEC dbo.sp_cambiar_rol_usuario @usuario_id = ${usuarioId}, @rol_id = ${rolId}, @usuario_admin_id = ${adminId}`;
  return r;
}

export async function cambiarEstado(usuarioId: number, estado: 0 | 1, adminId: number) {
  const [r] = await prisma.$queryRaw<{ usuario_id: number; estado: number; sesiones_cerradas: number }[]>`
    EXEC dbo.sp_cambiar_estado_usuario @usuario_id = ${usuarioId}, @estado = ${estado}, @usuario_admin_id = ${adminId}`;
  if (!r) throw new ErrorApp(500, 'ESTADO_SIN_RESULTADO', 'El procedimiento no devolvió el usuario');
  return { usuario_id: r.usuario_id, estado: num(r.estado), sesiones_cerradas: num(r.sesiones_cerradas) };
}

// Cambia la contraseña de la cuenta (Better Auth) y la de usuario, y cierra sus sesiones
export async function restablecerContrasena(usuarioId: number, contrasena: string, adminId: number) {
  const cuenta = await prisma.auth_user.findFirst({ where: { usuarioId } });
  if (!cuenta) throw new ErrorApp(404, 'SIN_CUENTA', 'El usuario no tiene una cuenta para iniciar sesión.');
  const hash = await hashPassword(contrasena);
  const credencial = await prisma.auth_account.findFirst({ where: { userId: cuenta.id, providerId: 'credential' } });
  if (credencial) {
    await prisma.auth_account.update({ where: { id: credencial.id }, data: { password: hash, updatedAt: new Date() } });
  } else {
    await prisma.auth_account.create({
      data: { id: crypto.randomUUID(), accountId: cuenta.id, providerId: 'credential', userId: cuenta.id, password: hash },
    });
  }
  await prisma.usuario.update({ where: { id: usuarioId }, data: { contrasena_hash: hash } });
  const sesiones = await prisma.auth_session.deleteMany({ where: { userId: cuenta.id } });
  await bitacora(adminId, 'UPDATE', 'usuario', usuarioId, 'Contraseña restablecida por el administrador');
  return { usuario_id: usuarioId, sesiones_cerradas: sesiones.count };
}

async function bitacora(usuarioId: number, accion: 'INSERT' | 'UPDATE', tabla: string, registro: number, detalle: string) {
  await prisma.$queryRaw`
    EXEC dbo.sp_registrar_auditoria
      @usuario_id = ${usuarioId}, @accion = ${accion}, @tabla_afectada = ${tabla},
      @registro_id = ${String(registro)}, @detalle = ${detalle}`;
}

// ============================================================
// Pantalla 21 · Bitácora (vw_bitacora)
// ============================================================
export async function consultarBitacora(f: {
  desde?: string; hasta?: string; usuario_id?: number; accion?: string; tabla?: string; pagina: number;
}): Promise<PaginaBitacora> {
  const desde = f.desde ?? null;
  const hasta = f.hasta ?? null;
  const usuario = f.usuario_id ?? null;
  const accion = f.accion ?? null;
  const tabla = f.tabla?.trim() || null;
  const saltar = (f.pagina - 1) * POR_PAGINA;

  const [conteo] = await prisma.$queryRaw<{ total: number }[]>`
    SELECT COUNT(*) AS total
    FROM dbo.vw_bitacora b
    WHERE (${desde} IS NULL OR b.fecha_hora >= ${desde})
      AND (${hasta} IS NULL OR b.fecha_hora < DATEADD(DAY, 1, CAST(${hasta} AS DATE)))
      AND (${usuario} IS NULL OR b.usuario_id = ${usuario})
      AND (${accion} IS NULL OR b.accion = ${accion})
      AND (${tabla} IS NULL OR b.tabla_afectada = ${tabla})`;

  const filas = await prisma.$queryRaw<(Omit<EntradaBitacora, 'fecha_hora'> & { fecha_hora: Date })[]>`
    SELECT b.auditoria_id, b.fecha_hora, b.usuario_id, b.nombre_usuario, b.usuario, b.rol, b.accion,
           b.tabla_afectada, b.registro_id, b.detalle
    FROM dbo.vw_bitacora b
    WHERE (${desde} IS NULL OR b.fecha_hora >= ${desde})
      AND (${hasta} IS NULL OR b.fecha_hora < DATEADD(DAY, 1, CAST(${hasta} AS DATE)))
      AND (${usuario} IS NULL OR b.usuario_id = ${usuario})
      AND (${accion} IS NULL OR b.accion = ${accion})
      AND (${tabla} IS NULL OR b.tabla_afectada = ${tabla})
    ORDER BY b.fecha_hora DESC, b.auditoria_id DESC
    OFFSET ${saltar} ROWS FETCH NEXT ${POR_PAGINA} ROWS ONLY`;

  const tablas = await prisma.$queryRaw<{ tabla_afectada: string }[]>`
    SELECT DISTINCT a.tabla_afectada FROM dbo.auditoria a ORDER BY a.tabla_afectada`;

  return {
    total: num(conteo?.total),
    pagina: f.pagina,
    por_pagina: POR_PAGINA,
    filas: filas.map((b) => ({ ...b, fecha_hora: fechaHora(b.fecha_hora)! })),
    tablas: tablas.map((t) => t.tabla_afectada),
  };
}

// ============================================================
// Pantalla 22 · Ajustes
// ============================================================
export async function obtenerAjustes(): Promise<Ajustes> {
  const [tipos, descuentos, impuestos, sucursales, categorias, editoriales, idiomas, formatos, formas, cargos] = await Promise.all([
    prisma.$queryRaw<{ tipo_cliente_id: number; nombre: string; descripcion: string | null; limite_prestamos: number; limite_renovaciones: number; clientes: number }[]>`
      SELECT tc.id AS tipo_cliente_id, tc.nombre, tc.descripcion, tc.limite_prestamos, tc.limite_renovaciones,
             (SELECT COUNT(*) FROM dbo.cliente c WHERE c.tipo_cliente_id = tc.id) AS clientes
      FROM dbo.tipocliente tc
      ORDER BY tc.nombre`,
    prisma.$queryRaw<
      { descuento_id: number; nombre: string; descripcion: string | null; tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO'; valor: unknown;
        fecha_inicio: Date; fecha_fin: Date | null; estado: number; vigente: number; tipo_cliente_id: number | null; tipo_cliente: string | null;
        categoria_id: number | null; categoria: string | null }[]
    >`
      SELECT d.id AS descuento_id, d.nombre, d.descripcion, d.tipo_descuento, d.valor, d.fecha_inicio, d.fecha_fin, d.estado,
             CASE WHEN d.estado = 1 AND d.fecha_inicio <= CAST(GETDATE() AS DATE)
                       AND (d.fecha_fin IS NULL OR d.fecha_fin >= CAST(GETDATE() AS DATE)) THEN 1 ELSE 0 END AS vigente,
             d.tipo_cliente_id, tc.nombre AS tipo_cliente, d.categoria_id, c.nombre AS categoria
      FROM dbo.descuento d
        LEFT JOIN dbo.tipocliente tc ON tc.id = d.tipo_cliente_id
        LEFT JOIN dbo.categoria c ON c.id = d.categoria_id
      ORDER BY d.estado DESC, d.nombre`,
    prisma.$queryRaw<{ impuesto_id: number; nombre: string; porcentaje: unknown; fecha_inicio: Date; fecha_fin: Date | null; estado: number; vigente: number }[]>`
      SELECT i.id AS impuesto_id, i.nombre, i.porcentaje, i.fecha_inicio, i.fecha_fin, i.estado,
             CASE WHEN i.estado = 1 AND i.fecha_inicio <= CAST(GETDATE() AS DATE)
                       AND (i.fecha_fin IS NULL OR i.fecha_fin >= CAST(GETDATE() AS DATE)) THEN 1 ELSE 0 END AS vigente
      FROM dbo.impuesto i
      ORDER BY i.estado DESC, i.nombre`,
    prisma.$queryRaw<{ sucursal_id: number; nombre: string; direccion: string; telefono: string | null; empleados: number }[]>`
      SELECT s.id AS sucursal_id, s.nombre, s.direccion, s.telefono,
             (SELECT COUNT(*) FROM dbo.empleado e WHERE e.sucursal_id = s.id) AS empleados
      FROM dbo.sucursal s
      ORDER BY s.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; descripcion: string | null; usos: number }[]>`
      SELECT c.id, c.nombre, c.descripcion, (SELECT COUNT(*) FROM dbo.librocategoria lc WHERE lc.categoria_id = c.id) AS usos
      FROM dbo.categoria c ORDER BY c.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; usos: number }[]>`
      SELECT e.id, e.nombre, (SELECT COUNT(*) FROM dbo.edicion ed WHERE ed.editorial_id = e.id) AS usos
      FROM dbo.editorial e ORDER BY e.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; usos: number }[]>`
      SELECT i.id, i.nombre, (SELECT COUNT(*) FROM dbo.edicion ed WHERE ed.idioma_id = i.id) AS usos
      FROM dbo.idioma i ORDER BY i.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; usos: number }[]>`
      SELECT f.id, f.nombre, (SELECT COUNT(*) FROM dbo.edicion ed WHERE ed.formato_libro_id = f.id) AS usos
      FROM dbo.formatolibro f ORDER BY f.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; usos: number }[]>`
      SELECT f.id, f.nombre, (SELECT COUNT(*) FROM dbo.facturaformapago ff WHERE ff.forma_pago_id = f.id) AS usos
      FROM dbo.formapago f ORDER BY f.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; descripcion: string | null; usos: number }[]>`
      SELECT c.id, c.nombre, c.descripcion, (SELECT COUNT(*) FROM dbo.empleado e WHERE e.cargo_id = c.id) AS usos
      FROM dbo.cargo c ORDER BY c.nombre`,
  ]);

  const usos = <T extends { usos: number }>(l: T[]) => l.map((x) => ({ ...x, usos: num(x.usos) }));
  return {
    tipos_cliente: tipos.map((t) => ({ ...t, limite_prestamos: num(t.limite_prestamos), limite_renovaciones: num(t.limite_renovaciones), clientes: num(t.clientes) })),
    descuentos: descuentos.map((d) => ({
      ...d,
      valor: num(d.valor),
      fecha_inicio: dia(d.fecha_inicio)!,
      fecha_fin: dia(d.fecha_fin),
      estado: num(d.estado) === 1 ? 1 : 0,
      vigente: num(d.vigente) === 1,
    })),
    impuestos: impuestos.map((i) => ({
      ...i,
      porcentaje: num(i.porcentaje),
      fecha_inicio: dia(i.fecha_inicio)!,
      fecha_fin: dia(i.fecha_fin),
      estado: num(i.estado) === 1 ? 1 : 0,
      vigente: num(i.vigente) === 1,
    })),
    sucursales: sucursales.map((s) => ({ ...s, empleados: num(s.empleados) })),
    catalogos: {
      categoria: usos(categorias),
      editorial: usos(editoriales),
      idioma: usos(idiomas),
      formatolibro: usos(formatos),
      formapago: usos(formas),
      cargo: usos(cargos),
    },
  };
}

export async function guardarTipoCliente(id: number | null, d: GuardarTipoCliente) {
  const [r] = await prisma.$queryRaw<{ tipo_cliente_id: number }[]>`
    EXEC dbo.sp_guardar_tipo_cliente
      @tipo_cliente_id = ${id}, @nombre = ${d.nombre}, @descripcion = ${d.descripcion || null},
      @limite_prestamos = ${d.limite_prestamos}, @limite_renovaciones = ${d.limite_renovaciones}`;
  return r;
}

export async function guardarDescuento(id: number | null, d: GuardarDescuento) {
  const [r] = await prisma.$queryRaw<{ descuento_id: number }[]>`
    EXEC dbo.sp_guardar_descuento
      @descuento_id = ${id}, @nombre = ${d.nombre}, @descripcion = ${d.descripcion || null},
      @tipo_descuento = ${d.tipo_descuento}, @valor = ${d.valor}, @fecha_inicio = ${d.fecha_inicio},
      @fecha_fin = ${d.fecha_fin ?? null}, @estado = ${d.estado ?? 1},
      @tipo_cliente_id = ${d.tipo_cliente_id ?? null}, @categoria_id = ${d.categoria_id ?? null}`;
  return r;
}

export async function guardarImpuesto(id: number | null, d: GuardarImpuesto) {
  const [r] = await prisma.$queryRaw<{ impuesto_id: number }[]>`
    EXEC dbo.sp_guardar_impuesto
      @impuesto_id = ${id}, @nombre = ${d.nombre}, @porcentaje = ${d.porcentaje},
      @fecha_inicio = ${d.fecha_inicio}, @fecha_fin = ${d.fecha_fin ?? null}, @estado = ${d.estado ?? 1}`;
  return r;
}

export async function guardarSucursal(id: number | null, d: GuardarSucursal) {
  const [r] = await prisma.$queryRaw<{ sucursal_id: number }[]>`
    EXEC dbo.sp_guardar_sucursal
      @sucursal_id = ${id}, @nombre = ${d.nombre}, @direccion = ${d.direccion}, @telefono = ${d.telefono || null}`;
  return r;
}

// Largo máximo del nombre en cada tabla
const LARGO: Record<Catalogo, number> = { categoria: 80, editorial: 100, idioma: 50, formatolibro: 40, formapago: 40, cargo: 50 };

export async function guardarCatalogo(catalogo: Catalogo, id: number | null, d: GuardarCatalogo) {
  if (d.nombre.length > LARGO[catalogo]) {
    throw new ErrorApp(400, 'DATOS_INVALIDOS', `El nombre admite máximo ${LARGO[catalogo]} caracteres.`);
  }
  const [r] = await prisma.$queryRaw<{ catalogo: Catalogo; id: number }[]>`
    EXEC dbo.sp_guardar_catalogo @catalogo = ${catalogo}, @id = ${id}, @nombre = ${d.nombre}, @descripcion = ${d.descripcion || null}`;
  return r;
}
