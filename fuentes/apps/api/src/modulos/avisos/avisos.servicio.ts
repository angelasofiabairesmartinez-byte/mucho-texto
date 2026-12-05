// Notificaciones (pantalla 07) y lista de deseos (pantalla 12) del cliente.
// Los avisos automáticos los crea dbo.sp_generar_notificaciones (RF-07.5).
import type { ContadorNotificaciones, LibroDeseado, MisNotificaciones, Notificacion, TipoNotificacion } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';
import { ErrorApp } from '../../compartido/errores.js';

const texto = (f: Date | string | null) => (f === null ? null : f instanceof Date ? f.toISOString() : f);

// RF-07.5 Crea los avisos que falten (de un cliente o de todos).
export async function generarNotificaciones(clienteId: number | null): Promise<number> {
  const [r] = await prisma.$queryRaw<{ notificaciones_creadas: number }[]>`
    EXEC dbo.sp_generar_notificaciones @cliente_id = ${clienteId}`;
  return Number(r?.notificaciones_creadas ?? 0);
}

async function contarNoLeidas(clienteId: number): Promise<number> {
  const [r] = await prisma.$queryRaw<{ total: number }[]>`
    SELECT COUNT(*) AS total FROM dbo.notificacion n WHERE n.cliente_id = ${clienteId} AND n.leida = 0`;
  return Number(r?.total ?? 0);
}

// RF-07.1 Lista de avisos (los 100 más recientes).
export async function misNotificaciones(clienteId: number): Promise<MisNotificaciones> {
  await generarNotificaciones(clienteId);
  const filas = await prisma.$queryRaw<
    { id: number; tipo: string; titulo: string; mensaje: string; referencia_id: number | null; fecha_envio: Date; leida: number; fecha_lectura: Date | null }[]
  >`
    SELECT TOP (100) n.id, n.tipo, n.titulo, n.mensaje, n.referencia_id, n.fecha_envio, n.leida, n.fecha_lectura
    FROM dbo.notificacion n
    WHERE n.cliente_id = ${clienteId}
    ORDER BY n.fecha_envio DESC, n.id DESC`;

  const lista: Notificacion[] = filas.map((f) => ({
    notificacion_id: f.id,
    tipo: f.tipo as TipoNotificacion,
    titulo: f.titulo,
    mensaje: f.mensaje,
    referencia_id: f.referencia_id,
    fecha_envio: texto(f.fecha_envio) ?? '',
    leida: Number(f.leida) === 1,
    fecha_lectura: texto(f.fecha_lectura),
  }));
  return { no_leidas: await contarNoLeidas(clienteId), lista };
}

// Contador del menú: también genera los avisos pendientes.
export async function contadorNotificaciones(clienteId: number): Promise<ContadorNotificaciones> {
  await generarNotificaciones(clienteId);
  return { no_leidas: await contarNoLeidas(clienteId) };
}

// RF-07.2 Abrir un aviso: queda como leído.
export async function marcarLeida(clienteId: number, notificacionId: number): Promise<void> {
  const filas = await prisma.$executeRaw`
    UPDATE dbo.notificacion
    SET leida = 1, fecha_lectura = COALESCE(fecha_lectura, GETDATE())
    WHERE id = ${notificacionId} AND cliente_id = ${clienteId}`;
  if (filas === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'La notificación no existe.');
}

// RF-07.3 Marcar todo como leído.
export async function marcarTodas(clienteId: number): Promise<number> {
  return prisma.$executeRaw`
    UPDATE dbo.notificacion
    SET leida = 1, fecha_lectura = GETDATE()
    WHERE cliente_id = ${clienteId} AND leida = 0`;
}

// RF-12.1 Lista de deseos con el mejor descuento vigente para el cliente
// (dbo.fn_precio_con_descuento revisa vigencia y categoría).
export async function misDeseos(clienteId: number): Promise<LibroDeseado[]> {
  const filas = await prisma.$queryRaw<
    {
      libro_id: number; titulo: string; autores: string | null; ruta_portada: string | null;
      precio_venta: number | string | null; precio_descuento: number | string | null; descuento: string | null;
      unidades_disponibles: number; permite_digital: number; notificar_descuento: number; fecha_agregado: Date;
    }[]
  >`
    SELECT v.libro_id, v.titulo, v.autores, l.ruta_portada, v.precio_venta,
           mejor.precio AS precio_descuento, mejor.nombre AS descuento,
           v.stock_disponible AS unidades_disponibles, v.permite_digital,
           ld.notificar_descuento, ld.fecha_agregado
    FROM dbo.listadeseo ld
      INNER JOIN dbo.cliente c ON c.id = ld.cliente_id
      INNER JOIN dbo.libro l ON l.id = ld.libro_id
      INNER JOIN dbo.vw_inventario_libros v ON v.libro_id = ld.libro_id
      OUTER APPLY (SELECT TOP (1) ds.nombre, dbo.fn_precio_con_descuento(l.id, ds.id) AS precio
                   FROM dbo.descuento ds
                   WHERE ds.estado = 1
                     AND ds.fecha_inicio <= CAST(GETDATE() AS DATE)
                     AND (ds.fecha_fin IS NULL OR ds.fecha_fin >= CAST(GETDATE() AS DATE))
                     AND (ds.tipo_cliente_id IS NULL OR ds.tipo_cliente_id = c.tipo_cliente_id)
                   ORDER BY dbo.fn_precio_con_descuento(l.id, ds.id)) mejor
    WHERE ld.cliente_id = ${clienteId}
    ORDER BY ld.fecha_agregado DESC`;

  return filas.map((f) => {
    const precio = f.precio_venta === null ? null : Number(f.precio_venta);
    const rebajado = f.precio_descuento === null ? null : Number(f.precio_descuento);
    const hayDescuento = precio !== null && rebajado !== null && rebajado < precio;
    return {
      libro_id: f.libro_id,
      titulo: f.titulo,
      autores: f.autores,
      ruta_portada: f.ruta_portada,
      precio_venta: precio,
      precio_con_descuento: hayDescuento ? rebajado : null,
      descuento: hayDescuento ? f.descuento : null,
      unidades_disponibles: Number(f.unidades_disponibles),
      disponible_digital: Number(f.permite_digital) === 1,
      avisar_descuento: Number(f.notificar_descuento) === 1,
      fecha_agregado: texto(f.fecha_agregado) ?? '',
    };
  });
}

// RF-03.8 Agregar a la lista (si ya estaba, no hace nada).
export async function agregarDeseo(clienteId: number, libroId: number): Promise<void> {
  const libro = await prisma.$queryRaw<{ id: number }[]>`SELECT l.id FROM dbo.libro l WHERE l.id = ${libroId}`;
  if (libro.length === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'El libro no existe.');
  await prisma.$executeRaw`
    INSERT INTO dbo.listadeseo (cliente_id, libro_id)
    SELECT ${clienteId}, ${libroId}
    WHERE NOT EXISTS (SELECT 1 FROM dbo.listadeseo ld WHERE ld.cliente_id = ${clienteId} AND ld.libro_id = ${libroId})`;
}

// RF-12.4 Quitar de la lista.
export async function quitarDeseo(clienteId: number, libroId: number): Promise<void> {
  await prisma.$executeRaw`DELETE FROM dbo.listadeseo WHERE cliente_id = ${clienteId} AND libro_id = ${libroId}`;
}

// RF-12.2 Avisarme si baja de precio.
export async function cambiarAviso(clienteId: number, libroId: number, avisar: boolean): Promise<void> {
  const filas = await prisma.$executeRaw`
    UPDATE dbo.listadeseo SET notificar_descuento = ${avisar ? 1 : 0}
    WHERE cliente_id = ${clienteId} AND libro_id = ${libroId}`;
  if (filas === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'Ese libro no está en tu lista de deseos.');
}

// RF-07.5 Generación automática: revisa a todos los clientes cada hora.
export function iniciarAvisosAutomaticos(cadaMinutos = 60): void {
  const revisar = () =>
    generarNotificaciones(null).catch((e: unknown) => console.error('No se pudieron generar los avisos:', e instanceof Error ? e.message : e));
  setTimeout(revisar, 10_000).unref();
  setInterval(revisar, cadaMinutos * 60_000).unref();
}
