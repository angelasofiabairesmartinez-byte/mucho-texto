// Pantalla 22 · Ajustes (solo Administrador). Contratos: packages/shared/src/ajustes.ts
// La pantalla manda solo las filas nuevas o cambiadas; se guardan todas en UNA
// transacción y cada cambio queda en la bitácora (dbo.sp_registrar_auditoria).
import { CATALOGOS, IMPUESTO_VENTA, type Ajustes, type AjustesGuardados, type Catalogo, type GuardarAjustes } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';
import type { Prisma } from '../../generated/prisma/client.js';

type Tx = Prisma.TransactionClient;
const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const dia = (f: Date | null) => (f === null ? null : f.toISOString().slice(0, 10));
const regla = (mensaje: string) => new ErrorApp(400, 'REGLA_NEGOCIO', mensaje);
const PLAZO_PRESTAMO_DIAS = 15; // sp_registrar_prestamo
const MULTA_POR_DIA = 5; // fn_calcular_multa

export async function obtenerAjustes(): Promise<Ajustes> {
  const [tipos, descuentos, impuestos, sucursales] = await Promise.all([
    prisma.$queryRaw<{ id: number; nombre: string; descripcion: string | null; limite_prestamos: number; limite_renovaciones: number }[]>`
      SELECT tc.id, tc.nombre, tc.descripcion, tc.limite_prestamos, tc.limite_renovaciones FROM dbo.tipocliente tc ORDER BY tc.nombre`,
    prisma.$queryRaw<
      { id: number; nombre: string; descripcion: string | null; tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO'; valor: unknown; fecha_inicio: Date; fecha_fin: Date | null; estado: number; tipo_cliente_id: number | null; categoria_id: number | null }[]
    >`
      SELECT d.id, d.nombre, d.descripcion, d.tipo_descuento, d.valor, d.fecha_inicio, d.fecha_fin, d.estado, d.tipo_cliente_id, d.categoria_id
      FROM dbo.descuento d
      ORDER BY d.estado DESC, d.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; porcentaje: unknown; fecha_inicio: Date; fecha_fin: Date | null; estado: number }[]>`
      SELECT i.id, i.nombre, i.porcentaje, i.fecha_inicio, i.fecha_fin, i.estado FROM dbo.impuesto i ORDER BY i.estado DESC, i.nombre`,
    prisma.$queryRaw<{ id: number; nombre: string; direccion: string; telefono: string | null }[]>`
      SELECT s.id, s.nombre, s.direccion, s.telefono FROM dbo.sucursal s ORDER BY s.nombre`,
  ]);

  const catalogos = {} as Ajustes['catalogos'];
  for (const clave of Object.keys(CATALOGOS) as Catalogo[]) catalogos[clave] = await leerCatalogo(clave);

  const estado = (v: number) => (num(v) === 1 ? 1 : 0) as 0 | 1;
  return {
    tipos_cliente: tipos.map((t) => ({ ...t, limite_prestamos: num(t.limite_prestamos), limite_renovaciones: num(t.limite_renovaciones) })),
    descuentos: descuentos.map((d) => ({ ...d, valor: num(d.valor), fecha_inicio: dia(d.fecha_inicio)!, fecha_fin: dia(d.fecha_fin), estado: estado(d.estado) })),
    impuestos: impuestos.map((i) => ({ ...i, porcentaje: num(i.porcentaje), fecha_inicio: dia(i.fecha_inicio)!, fecha_fin: dia(i.fecha_fin), estado: estado(i.estado) })),
    catalogos,
    sucursales,
    reglas: { plazo_prestamo_dias: PLAZO_PRESTAMO_DIAS, multa_por_dia: MULTA_POR_DIA },
  };
}

// Sin SQL dinámico: una consulta por catálogo
async function leerCatalogo(c: Catalogo): Promise<{ id: number; nombre: string; descripcion: string | null }[]> {
  switch (c) {
    case 'categoria': return prisma.$queryRaw`SELECT x.id, x.nombre, x.descripcion FROM dbo.categoria x ORDER BY x.nombre`;
    case 'editorial': return prisma.$queryRaw`SELECT x.id, x.nombre, NULL AS descripcion FROM dbo.editorial x ORDER BY x.nombre`;
    case 'idioma': return prisma.$queryRaw`SELECT x.id, x.nombre, NULL AS descripcion FROM dbo.idioma x ORDER BY x.nombre`;
    case 'formato': return prisma.$queryRaw`SELECT x.id, x.nombre, NULL AS descripcion FROM dbo.formatolibro x ORDER BY x.nombre`;
    case 'forma_pago': return prisma.$queryRaw`SELECT x.id, x.nombre, NULL AS descripcion FROM dbo.formapago x ORDER BY x.nombre`;
    case 'estado_ejemplar': return prisma.$queryRaw`SELECT x.id, x.nombre, x.descripcion FROM dbo.estadoejemplar x ORDER BY x.id`;
    case 'estado_prestamo': return prisma.$queryRaw`SELECT x.id, x.nombre, x.descripcion FROM dbo.estadoprestamo x ORDER BY x.id`;
  }
}

async function auditar(tx: Tx, usuarioId: number, nuevo: boolean, tabla: string, id: number, nombre: string) {
  await tx.$queryRaw`
    EXEC dbo.sp_registrar_auditoria
      @usuario_id = ${usuarioId}, @accion = ${nuevo ? 'INSERT' : 'UPDATE'}, @tabla_afectada = ${tabla},
      @registro_id = ${String(id)}, @detalle = ${`${nuevo ? 'Agregado' : 'Modificado'} en Ajustes: ${nombre}.`.slice(0, 500)}`;
}

// Un nombre repetido dentro de la misma tabla
async function nombreUsado(tx: Tx, tabla: 'descuento' | 'impuesto' | 'sucursal' | Catalogo, nombre: string, id: number | null) {
  const otro = id ?? 0;
  const filas = await (() => {
    switch (tabla) {
      case 'descuento': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.descuento t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'impuesto': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.impuesto t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'sucursal': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.sucursal t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'categoria': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.categoria t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'editorial': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.editorial t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'idioma': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.idioma t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'formato': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.formatolibro t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      case 'forma_pago': return tx.$queryRaw<unknown[]>`SELECT 1 AS x FROM dbo.formapago t WHERE t.nombre = ${nombre} AND t.id <> ${otro}`;
      default: return Promise.resolve([]);
    }
  })();
  return filas.length > 0;
}

// RF-22.6 · Todo o nada
export async function guardarAjustes(d: GuardarAjustes, usuarioId: number): Promise<AjustesGuardados> {
  let cambios = 0;
  await prisma.$transaction(async (tx) => {
    // RF-22.1 · Solo los límites de los tipos que ya existen
    for (const t of d.tipos_cliente) {
      const n = await tx.$executeRaw`
        UPDATE dbo.tipocliente SET limite_prestamos = ${t.limite_prestamos}, limite_renovaciones = ${t.limite_renovaciones}
        WHERE id = ${t.id}`;
      if (n === 0) throw regla(`El tipo de cliente "${t.nombre}" no existe.`);
      await auditar(tx, usuarioId, false, 'tipocliente', t.id, `límites de ${t.nombre}`);
      cambios++;
    }

    // RF-22.2 · Descuentos
    for (const x of d.descuentos) {
      if (await nombreUsado(tx, 'descuento', x.nombre, x.id)) throw regla(`Ya existe un descuento llamado "${x.nombre}".`);
      let id = x.id;
      if (id === null) {
        const [r] = await tx.$queryRaw<{ id: number }[]>`
          INSERT INTO dbo.descuento (nombre, descripcion, tipo_descuento, valor, fecha_inicio, fecha_fin, estado, tipo_cliente_id, categoria_id)
          OUTPUT INSERTED.id
          VALUES (${x.nombre}, ${x.descripcion}, ${x.tipo_descuento}, ${x.valor}, ${x.fecha_inicio}, ${x.fecha_fin}, ${x.estado}, ${x.tipo_cliente_id}, ${x.categoria_id})`;
        id = r!.id;
      } else {
        const n = await tx.$executeRaw`
          UPDATE dbo.descuento
          SET nombre = ${x.nombre}, descripcion = ${x.descripcion}, tipo_descuento = ${x.tipo_descuento}, valor = ${x.valor},
              fecha_inicio = ${x.fecha_inicio}, fecha_fin = ${x.fecha_fin}, estado = ${x.estado},
              tipo_cliente_id = ${x.tipo_cliente_id}, categoria_id = ${x.categoria_id}
          WHERE id = ${id}`;
        if (n === 0) throw regla(`El descuento "${x.nombre}" no existe.`);
      }
      await auditar(tx, usuarioId, x.id === null, 'descuento', id, x.nombre);
      cambios++;
    }

    // RF-22.3 · Impuestos (el ISV de las ventas no se desactiva)
    for (const x of d.impuestos) {
      if (x.id === IMPUESTO_VENTA && x.estado === 0) throw regla('El ISV lo usan las ventas: no se puede desactivar.');
      if (await nombreUsado(tx, 'impuesto', x.nombre, x.id)) throw regla(`Ya existe un impuesto llamado "${x.nombre}".`);
      let id = x.id;
      if (id === null) {
        const [r] = await tx.$queryRaw<{ id: number }[]>`
          INSERT INTO dbo.impuesto (nombre, porcentaje, fecha_inicio, fecha_fin, estado)
          OUTPUT INSERTED.id
          VALUES (${x.nombre}, ${x.porcentaje}, ${x.fecha_inicio}, ${x.fecha_fin}, ${x.estado})`;
        id = r!.id;
      } else {
        const n = await tx.$executeRaw`
          UPDATE dbo.impuesto
          SET nombre = ${x.nombre}, porcentaje = ${x.porcentaje}, fecha_inicio = ${x.fecha_inicio}, fecha_fin = ${x.fecha_fin}, estado = ${x.estado}
          WHERE id = ${id}`;
        if (n === 0) throw regla(`El impuesto "${x.nombre}" no existe.`);
      }
      await auditar(tx, usuarioId, x.id === null, 'impuesto', id, x.nombre);
      cambios++;
    }

    // RF-22.4 · Catálogos (los estados son de solo lectura)
    for (const x of d.catalogos) {
      const info = CATALOGOS[x.catalogo];
      if (!info.editable) throw regla(`${info.nombre} no se editan: los procedimientos los buscan por nombre.`);
      if (x.nombre.length > info.max) throw regla(`"${x.nombre}" es muy largo para ${info.nombre} (máximo ${info.max}).`);
      if (await nombreUsado(tx, x.catalogo, x.nombre, x.id)) throw regla(`Ya existe "${x.nombre}" en ${info.nombre}.`);
      const id = await guardarCatalogo(tx, x.catalogo, x.id, x.nombre, x.descripcion);
      if (id === null) throw regla(`"${x.nombre}" no existe en ${info.nombre}.`);
      await auditar(tx, usuarioId, x.id === null, info.tabla, id, x.nombre);
      cambios++;
    }

    // RF-22.5 · Sucursales. Una nueva recibe un estante (EST-01) con un cubículo (C-01)
    for (const x of d.sucursales) {
      if (await nombreUsado(tx, 'sucursal', x.nombre, x.id)) throw regla(`Ya existe una sucursal llamada "${x.nombre}".`);
      let id = x.id;
      if (id === null) {
        const [s] = await tx.$queryRaw<{ id: number }[]>`
          INSERT INTO dbo.sucursal (nombre, direccion, telefono) OUTPUT INSERTED.id VALUES (${x.nombre}, ${x.direccion}, ${x.telefono})`;
        id = s!.id;
        const [es] = await tx.$queryRaw<{ id: number }[]>`
          INSERT INTO dbo.estante (codigo, sucursal_id) OUTPUT INSERTED.id VALUES (N'EST-01', ${id})`;
        await tx.$executeRaw`INSERT INTO dbo.cubiculo (codigo, estante_id) VALUES (N'C-01', ${es!.id})`;
      } else {
        const n = await tx.$executeRaw`
          UPDATE dbo.sucursal SET nombre = ${x.nombre}, direccion = ${x.direccion}, telefono = ${x.telefono} WHERE id = ${id}`;
        if (n === 0) throw regla(`La sucursal "${x.nombre}" no existe.`);
      }
      await auditar(tx, usuarioId, x.id === null, 'sucursal', id, x.nombre);
      cambios++;
    }
  });
  return { cambios, ajustes: await obtenerAjustes() };
}

// Devuelve el id guardado, o null si se quiso editar uno que no existe
async function guardarCatalogo(tx: Tx, c: Catalogo, id: number | null, nombre: string, descripcion: string | null): Promise<number | null> {
  if (id === null) {
    const [r] = await (() => {
      switch (c) {
        case 'categoria': return tx.$queryRaw<{ id: number }[]>`INSERT INTO dbo.categoria (nombre, descripcion) OUTPUT INSERTED.id VALUES (${nombre}, ${descripcion})`;
        case 'editorial': return tx.$queryRaw<{ id: number }[]>`INSERT INTO dbo.editorial (nombre) OUTPUT INSERTED.id VALUES (${nombre})`;
        case 'idioma': return tx.$queryRaw<{ id: number }[]>`INSERT INTO dbo.idioma (nombre) OUTPUT INSERTED.id VALUES (${nombre})`;
        case 'formato': return tx.$queryRaw<{ id: number }[]>`INSERT INTO dbo.formatolibro (nombre) OUTPUT INSERTED.id VALUES (${nombre})`;
        default: return tx.$queryRaw<{ id: number }[]>`INSERT INTO dbo.formapago (nombre) OUTPUT INSERTED.id VALUES (${nombre})`;
      }
    })();
    return r!.id;
  }
  const n = await (() => {
    switch (c) {
      case 'categoria': return tx.$executeRaw`UPDATE dbo.categoria SET nombre = ${nombre}, descripcion = ${descripcion} WHERE id = ${id}`;
      case 'editorial': return tx.$executeRaw`UPDATE dbo.editorial SET nombre = ${nombre} WHERE id = ${id}`;
      case 'idioma': return tx.$executeRaw`UPDATE dbo.idioma SET nombre = ${nombre} WHERE id = ${id}`;
      case 'formato': return tx.$executeRaw`UPDATE dbo.formatolibro SET nombre = ${nombre} WHERE id = ${id}`;
      default: return tx.$executeRaw`UPDATE dbo.formapago SET nombre = ${nombre} WHERE id = ${id}`;
    }
  })();
  return n === 0 ? null : id;
}
