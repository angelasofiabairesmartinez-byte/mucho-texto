// Pantalla 18 · Panel de reportes del gerente. Todo sale de las vistas que
// usan los 5 reportes de la entrega (documentacion/reportes/*.rdl).
import type { ColumnaReporte, IdReporte, IndicadoresPanel, ReporteTabla } from '@muchotexto/shared';
import { prisma } from '../../compartido/db.js';

export type FiltroVentas = { desde: string; hasta: string; canal: 'TODOS' | 'TIENDA' | 'EN LÍNEA' };

const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const MULTA_POR_DIA = 5; // dbo.fn_calcular_multa
const col = (clave: string, titulo: string, tipo: ColumnaReporte['tipo'] = 'texto'): ColumnaReporte => ({ clave, titulo, tipo });

// vw_ventas_por_canal filtrada por meses (AAAA-MM) y canal
async function ventas(f: FiltroVentas) {
  const canal = f.canal === 'TODOS' ? null : f.canal;
  const filas = await prisma.$queryRaw<
    { periodo: string; canal: string; facturas: number; unidades_vendidas: number; subtotal: unknown; descuentos: unknown; impuestos: unknown; total_vendido: unknown; ticket_promedio: unknown }[]
  >`
    SELECT v.periodo, v.canal, v.facturas, v.unidades_vendidas, v.subtotal, v.descuentos, v.impuestos, v.total_vendido, v.ticket_promedio
    FROM dbo.vw_ventas_por_canal v
    WHERE v.periodo BETWEEN ${f.desde} AND ${f.hasta}
      AND (${canal} IS NULL OR v.canal = ${canal})
    ORDER BY v.periodo, v.canal`;
  return filas.map((v) => ({
    ...v,
    facturas: num(v.facturas),
    unidades_vendidas: num(v.unidades_vendidas),
    subtotal: num(v.subtotal),
    descuentos: num(v.descuentos),
    impuestos: num(v.impuestos),
    total_vendido: num(v.total_vendido),
    ticket_promedio: num(v.ticket_promedio),
  }));
}

// RF-18.1 · Las ventas respetan el filtro; lo demás es la situación de hoy
export async function indicadores(f: FiltroVentas): Promise<IndicadoresPanel> {
  const v = await ventas(f);
  const total = Math.round(v.reduce((s, x) => s + x.total_vendido, 0) * 100) / 100;
  const facturas = v.reduce((s, x) => s + x.facturas, 0);
  const [hoy] = await prisma.$queryRaw<{ retrasados: number; multas: unknown; digitales: number; lectores: number }[]>`
    SELECT (SELECT COUNT(DISTINCT r.prestamo_id) FROM dbo.vw_clientes_prestamos_retrasados r WHERE r.dias_retraso > 0) AS retrasados,
           (SELECT ISNULL(SUM(m.saldo_pendiente), 0) FROM dbo.vw_multas_pendientes_cliente m) AS multas,
           (SELECT COUNT(*) FROM dbo.vw_catalogo_digital d WHERE d.tiene_texto = N'SI' OR d.tiene_audio = N'SI') AS digitales,
           (SELECT ISNULL(SUM(d.lectores), 0) FROM dbo.vw_catalogo_digital d) AS lectores`;
  return {
    total_vendido: total,
    facturas,
    ticket_promedio: facturas ? Math.round((total / facturas) * 100) / 100 : 0,
    unidades_vendidas: v.reduce((s, x) => s + x.unidades_vendidas, 0),
    prestamos_retrasados: num(hoy?.retrasados),
    saldo_multas_pendientes: num(hoy?.multas),
    libros_digitales: num(hoy?.digitales),
    lectores_digitales: num(hoy?.lectores),
  };
}

// RF-18.5 · Los 5 reportes como tabla
export async function reporte(id: IdReporte, f: FiltroVentas): Promise<ReporteTabla> {
  switch (id) {
    case 'ventas-por-canal':
      return {
        id,
        columnas: [col('periodo', 'Período'), col('canal', 'Canal'), col('facturas', 'Facturas', 'numero'), col('unidades_vendidas', 'Unidades', 'numero'), col('subtotal', 'Subtotal', 'dinero'), col('descuentos', 'Descuentos', 'dinero'), col('impuestos', 'Impuestos', 'dinero'), col('total_vendido', 'Total vendido', 'dinero'), col('ticket_promedio', 'Ticket promedio', 'dinero')],
        filas: await ventas(f),
      };
    case 'libros-mas-prestados-vendidos': {
      const filas = await prisma.$queryRaw<Record<string, unknown>[]>`
        SELECT r.ranking_general, r.titulo, r.cantidad_prestamos, r.cantidad_ventas, r.calificacion_promedio, r.total_resenas
        FROM dbo.vw_ranking_libros r
        ORDER BY r.ranking_general, r.titulo`;
      return {
        id,
        columnas: [col('ranking_general', 'Posición', 'numero'), col('titulo', 'Título'), col('cantidad_prestamos', 'Préstamos', 'numero'), col('cantidad_ventas', 'Ventas', 'numero'), col('calificacion_promedio', 'Calificación'), col('total_resenas', 'Reseñas', 'numero')],
        filas: filas.map((r) => ({
          ranking_general: num(r.ranking_general),
          titulo: String(r.titulo),
          cantidad_prestamos: num(r.cantidad_prestamos),
          cantidad_ventas: num(r.cantidad_ventas),
          calificacion_promedio: r.calificacion_promedio === null ? null : num(r.calificacion_promedio),
          total_resenas: num(r.total_resenas),
        })),
      };
    }
    case 'prestamos-retrasados-multas': {
      const filas = await prisma.$queryRaw<{ cliente: string; prestamo_id: number; titulo: string; codigo_barras: string; fecha_limite_devolucion: Date; dias_retraso: number }[]>`
        SELECT r.cliente, r.prestamo_id, r.titulo, r.codigo_barras, r.fecha_limite_devolucion, r.dias_retraso
        FROM dbo.vw_clientes_prestamos_retrasados r
        WHERE r.dias_retraso > 0
        ORDER BY r.dias_retraso DESC, r.cliente`;
      return {
        id,
        columnas: [col('cliente', 'Cliente'), col('prestamo_id', 'Préstamo', 'numero'), col('titulo', 'Libro'), col('codigo_barras', 'Código'), col('fecha_limite_devolucion', 'Debía devolver', 'fecha'), col('dias_retraso', 'Días de retraso', 'numero'), col('multa_estimada', 'Multa estimada', 'dinero')],
        filas: filas.map((r) => ({
          ...r,
          fecha_limite_devolucion: r.fecha_limite_devolucion.toISOString().slice(0, 10),
          dias_retraso: num(r.dias_retraso),
          multa_estimada: num(r.dias_retraso) * MULTA_POR_DIA,
        })),
      };
    }
    case 'inventario-sucursales': {
      const filas = await prisma.$queryRaw<Record<string, unknown>[]>`
        SELECT s.sucursal, s.titulos_distintos, s.unidades_disponibles, s.unidades_danadas, s.unidades_reservadas, s.total_unidades, s.ejemplares_ubicados
        FROM dbo.vw_inventario_sucursal s
        ORDER BY s.sucursal`;
      return {
        id,
        columnas: [col('sucursal', 'Sucursal'), col('titulos_distintos', 'Títulos', 'numero'), col('unidades_disponibles', 'Disponibles', 'numero'), col('unidades_danadas', 'Dañadas', 'numero'), col('unidades_reservadas', 'Reservadas', 'numero'), col('total_unidades', 'Total', 'numero'), col('ejemplares_ubicados', 'Ejemplares ubicados', 'numero')],
        filas: filas.map((s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, k === 'sucursal' ? String(v) : num(v)]))),
      };
    }
    case 'biblioteca-digital': {
      const filas = await prisma.$queryRaw<Record<string, unknown>[]>`
        SELECT d.titulo, d.tiene_texto, d.total_paginas, d.tiene_audio, d.audio_generado_ia, d.voz_narracion, d.duracion_audio, d.lectores, d.avance_promedio
        FROM dbo.vw_catalogo_digital d
        WHERE d.tiene_texto = N'SI' OR d.tiene_audio = N'SI'
        ORDER BY d.lectores DESC, d.titulo`;
      return {
        id,
        columnas: [col('titulo', 'Título'), col('tiene_texto', 'Texto'), col('total_paginas', 'Páginas', 'numero'), col('tiene_audio', 'Audio'), col('audio_generado_ia', 'Con IA'), col('voz_narracion', 'Voz'), col('duracion_audio', 'Duración'), col('lectores', 'Lectores', 'numero'), col('avance_promedio', 'Avance promedio (%)', 'numero')],
        filas: filas.map((d) => ({
          titulo: String(d.titulo),
          tiene_texto: d.tiene_texto as string,
          total_paginas: d.total_paginas === null ? null : num(d.total_paginas),
          tiene_audio: d.tiene_audio as string,
          audio_generado_ia: (d.audio_generado_ia as string | null) ?? null,
          voz_narracion: (d.voz_narracion as string | null) ?? null,
          duracion_audio: (d.duracion_audio as string | null) ?? null,
          lectores: num(d.lectores),
          avance_promedio: d.avance_promedio === null ? null : num(d.avance_promedio),
        })),
      };
    }
  }
}
