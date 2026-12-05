// Pantalla 18 · Panel de reportes del gerente (Bloque 4)
// ============================================================
// MOCK: las rutas /api/reportes/ventas-por-canal, /api/reportes/inventario-sucursales
// y /api/libros/ranking YA EXISTEN (mismos campos que usan estos datos de prueba);
// los indicadores y los reportes 3 y 5 todavía no (Bloque 2). Cada hook dice qué
// cambiar para conectarlo. Todo sale de las mismas tablas de abajo, así que los
// indicadores coinciden con los reportes.
// ============================================================
import { useQuery } from '@tanstack/react-query';
import type {
  ColumnaReporte,
  FiltroPanel,
  IdReporte,
  IndicadoresPanel,
  LibroRanking,
  OrdenRanking,
  ReporteTabla,
  SucursalUnidades,
  VentaCanalReporte,
} from '@muchotexto/shared';
import { simular } from './simular';
// import { pedir } from './cliente';

const redondear = (n: number) => Math.round(n * 100) / 100;
const hoy = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD en la hora local
const haceDias = (dias: number) => {
  const f = new Date(`${hoy()}T12:00:00`);
  f.setDate(f.getDate() - dias);
  return f.toISOString().slice(0, 10);
};

// ---------- Ventas por canal (dbo.vw_ventas_por_canal) ----------
export const MESES_PRUEBA = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}`);

const ventas: VentaCanalReporte[] = MESES_PRUEBA.flatMap((periodo, i) =>
  (['TIENDA', 'EN LÍNEA'] as const).map((canal) => {
    const tienda = canal === 'TIENDA';
    const facturas = tienda ? 38 + ((i * 7) % 15) : 14 + ((i * 5) % 11) + i;
    const unidades_vendidas = Math.round(facturas * (tienda ? 1.9 : 1.5));
    const subtotal = redondear(unidades_vendidas * (tienda ? 402.5 : 388));
    const descuentos = redondear(subtotal * (tienda ? 0.03 : 0.06));
    const impuestos = redondear((subtotal - descuentos) * 0.15);
    const total_vendido = redondear(subtotal - descuentos + impuestos);
    return { periodo, canal, facturas, unidades_vendidas, subtotal, descuentos, impuestos, total_vendido, ticket_promedio: redondear(total_vendido / facturas) };
  }),
);

const ventasDe = (f: FiltroPanel) =>
  ventas.filter((v) => v.periodo >= f.desde && v.periodo <= f.hasta && (f.canal === 'TODOS' || v.canal === f.canal));

// ---------- Unidades por sucursal (dbo.vw_inventario_sucursal) ----------
const sucursales: SucursalUnidades[] = [
  [1, 'Sucursal Siguatepeque', 'Barrio El Centro, Siguatepeque', 118, 1520, 34, 41, 3],
  [2, 'Sucursal Tegucigalpa', 'Boulevard Morazán, Tegucigalpa', 164, 2860, 58, 96, 1],
  [3, 'Sucursal San Pedro Sula', 'Avenida Circunvalación, San Pedro Sula', 151, 2310, 47, 73, 2],
  [4, 'Sucursal Comayagua', 'Calle Real, Comayagua', 129, 1745, 29, 52, 1],
  [5, 'Sucursal La Ceiba', 'Avenida San Isidro, La Ceiba', 96, 980, 21, 18, 6],
  [6, 'Sucursal Choluteca', 'Barrio Los Mangos, Choluteca', 88, 640, 12, 9, 9],
].map(([sucursal_id, sucursal, direccion, titulos, disp, dan, res, dias]) => ({
  sucursal_id: sucursal_id as number,
  sucursal: sucursal as string,
  direccion: direccion as string,
  telefono: null,
  titulos_distintos: titulos as number,
  unidades_disponibles: disp as number,
  unidades_danadas: dan as number,
  unidades_reservadas: res as number,
  total_unidades: (disp as number) + (dan as number) + (res as number),
  ejemplares_ubicados: Math.round((disp as number) * 0.62),
  ultima_actualizacion: `${haceDias(dias as number)}T10:00:00`,
}));

// ---------- Ranking de libros (dbo.vw_ranking_libros) ----------
// [id, título, préstamos, ventas, calificación, reseñas]
const base: [number, string, number, number, number | null, number][] = [
  [1, 'La sombra del río', 64, 88, 4.6, 21],
  [2, 'Fundamentos de física moderna', 41, 35, 4.1, 12],
  [3, 'Programación en C# desde cero', 58, 74, 4.4, 17],
  [4, 'Historia de Honduras: de la colonia a hoy', 47, 52, 4.7, 19],
  [5, 'Memorias de un maestro rural', 22, 18, 4.2, 6],
  [6, 'El pequeño explorador', 71, 66, 4.8, 25],
  [7, 'Misión en la montaña', 33, 41, 3.9, 9],
  [8, 'Versos del amanecer', 19, 27, 4.5, 8],
  [9, 'Historia del arte centroamericano', 12, 9, null, 0],
  [10, 'Cocina tradicional hondureña', 36, 83, 4.3, 14],
  [11, 'Guía de nutrición familiar', 15, 0, 3.8, 4],
  [12, 'Pedagogía para el siglo XXI', 28, 31, 4.0, 7],
];

// RANK() de SQL Server: empates comparten posición y se salta la siguiente.
const rango = <T,>(filas: T[], clave: (f: T) => number[]) =>
  filas.map((f) => 1 + filas.filter((o) => {
    const a = clave(o);
    const b = clave(f);
    for (let i = 0; i < a.length; i++) {
      const x = a[i] ?? 0;
      const y = b[i] ?? 0;
      if (x !== y) return x > y;
    }
    return false;
  }).length);

const ranking: LibroRanking[] = (() => {
  const r = (k: (x: (typeof base)[number]) => number[]) => rango(base, k);
  const prestamos = r((x) => [x[2]]);
  const ventasR = r((x) => [x[3]]);
  const calif = r((x) => [x[4] ?? -1]);
  const general = r((x) => [x[2], x[3], x[4] ?? -1]);
  return base.map(([libro_id, titulo, p, v, c, n], i) => ({
    libro_id, titulo, cantidad_prestamos: p, cantidad_ventas: v, calificacion_promedio: c, total_resenas: n,
    ranking_prestamos: prestamos[i] ?? 0, ranking_ventas: ventasR[i] ?? 0, ranking_calificacion: calif[i] ?? 0, ranking_general: general[i] ?? 0,
  }));
})();

// ---------- Préstamos retrasados y multas (vw_clientes_prestamos_retrasados, vw_multas_pendientes_cliente) ----------
// [préstamo, cliente, correo, título, código de barras, días de retraso]
const retrasados: [number, string, string, string, string, number][] = [
  [501, 'José Alberto Martínez', 'jose.martinez@example.com', 'El pequeño explorador', 'EJ-000112', 8],
  [507, 'María López', 'maria.lopez@example.com', 'Programación en C# desde cero', 'EJ-000087', 14],
  [512, 'Carlos Andrés Mejía', 'carlos.mejia@example.com', 'La sombra del río', 'EJ-000034', 3],
  [512, 'Carlos Andrés Mejía', 'carlos.mejia@example.com', 'Versos del amanecer', 'EJ-000141', 3],
  [519, 'Ana Lucía Reyes', 'ana.reyes@example.com', 'Historia de Honduras: de la colonia a hoy', 'EJ-000095', 21],
  [523, 'Daniel Ortega Paz', 'daniel.ortega@example.com', 'Misión en la montaña', 'EJ-000076', 5],
];
const multas: [number, string, string, number, number, number, string][] = [
  // cliente_id, cliente, correo, cantidad, monto, abonado, más antigua (días atrás)
  [17, 'María López', 'maria.lopez@example.com', 2, 135, 45, haceDias(30)],
  [42, 'Ana Lucía Reyes', 'ana.reyes@example.com', 1, 105, 0, haceDias(21)],
  [9, 'José Alberto Martínez', 'jose.martinez@example.com', 1, 40, 0, haceDias(8)],
  [63, 'Luis Fernando Cruz', 'luis.cruz@example.com', 3, 90, 60, haceDias(45)],
];
const saldoMultas = multas.reduce((s, m) => s + (m[4] - m[5]), 0);

// ---------- Biblioteca digital (dbo.vw_catalogo_digital) ----------
// [id, título, páginas, audio, IA, voz, duración, lectores, avance]
const digitales: [number, string, number, boolean, boolean, string | null, string | null, number, number][] = [
  [1, 'La sombra del río', 312, true, true, 'Camila', '08:41:20', 38, 54.2],
  [2, 'Fundamentos de física moderna', 480, false, false, null, null, 14, 31.5],
  [3, 'Programación en C# desde cero', 396, false, false, null, null, 52, 62.8],
  [4, 'Historia de Honduras: de la colonia a hoy', 274, true, true, 'Mateo', '06:12:05', 27, 47.9],
  [6, 'El pequeño explorador', 128, true, false, 'Narración de estudio', '02:05:44', 61, 78.4],
];
const lectoresDigitales = digitales.reduce((s, d) => s + d[7], 0);

// ---------- Hooks que usa la pantalla ----------

// RF-18.1 · Para conectarlo:
//   queryFn: () => pedir<IndicadoresPanel>(`/reportes/panel/indicadores?${new URLSearchParams(f)}`)
export function useIndicadores(f: FiltroPanel) {
  return useQuery({
    queryKey: ['panel-reportes', 'indicadores', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const v = ventasDe(f);
      const total = redondear(v.reduce((s, x) => s + x.total_vendido, 0));
      const facturas = v.reduce((s, x) => s + x.facturas, 0);
      const datos: IndicadoresPanel = {
        total_vendido: total,
        facturas,
        ticket_promedio: facturas ? redondear(total / facturas) : 0,
        unidades_vendidas: v.reduce((s, x) => s + x.unidades_vendidas, 0),
        prestamos_retrasados: new Set(retrasados.map((r) => r[0])).size,
        saldo_multas_pendientes: saldoMultas,
        libros_digitales: digitales.length,
        lectores_digitales: lectoresDigitales,
      };
      return simular(datos, 200);
    },
  });
}

// RF-18.3 · Para conectarlo: queryFn: () => pedir<SucursalUnidades[]>('/reportes/inventario-sucursales')
export function useUnidadesSucursal() {
  return useQuery({
    queryKey: ['panel-reportes', 'sucursales'],
    queryFn: () => simular(sucursales, 250),
  });
}

// RF-18.4 · Para conectarlo: queryFn: () => pedir<LibroRanking[]>('/libros/ranking')
// y ordenar en la pantalla por el campo ranking_* que corresponda.
const campoRanking: Record<OrdenRanking, keyof LibroRanking> = {
  general: 'ranking_general',
  prestamos: 'ranking_prestamos',
  ventas: 'ranking_ventas',
  calificacion: 'ranking_calificacion',
};
export function useRankingLibros(orden: OrdenRanking) {
  return useQuery({
    queryKey: ['panel-reportes', 'ranking', orden],
    placeholderData: (anterior) => anterior,
    queryFn: () => {
      const campo = campoRanking[orden];
      const lista = [...ranking].sort((a, b) => (a[campo] as number) - (b[campo] as number) || a.titulo.localeCompare(b.titulo));
      return simular(lista, 200);
    },
  });
}

// ---------- Los 5 reportes de la entrega (documentacion/reportes/*.rdl) ----------
export const REPORTES: { id: IdReporte; titulo: string; descripcion: string; vista: string; archivo: string; usaFiltro: boolean }[] = [
  { id: 'ventas-por-canal', titulo: 'Ventas por canal', descripcion: 'Ventas de cada mes separadas en tienda y en línea.', vista: 'vw_ventas_por_canal', archivo: '01_ventas_por_canal.rdl', usaFiltro: true },
  { id: 'libros-mas-prestados-vendidos', titulo: 'Libros más prestados y vendidos', descripcion: 'Ranking de libros por préstamos, ventas y calificación.', vista: 'vw_ranking_libros', archivo: '02_libros_mas_prestados_vendidos.rdl', usaFiltro: false },
  { id: 'prestamos-retrasados-multas', titulo: 'Préstamos retrasados y multas', descripcion: 'Libros sin devolver con la multa estimada de hoy.', vista: 'vw_clientes_prestamos_retrasados · vw_multas_pendientes_cliente', archivo: '03_prestamos_retrasados_multas.rdl', usaFiltro: false },
  { id: 'inventario-sucursales', titulo: 'Inventario por sucursal', descripcion: 'Unidades disponibles, dañadas y reservadas de cada sucursal.', vista: 'vw_inventario_sucursal', archivo: '04_inventario_sucursales.rdl', usaFiltro: false },
  { id: 'biblioteca-digital', titulo: 'Biblioteca digital', descripcion: 'Libros con texto y audio, y cuántos clientes los leen.', vista: 'vw_catalogo_digital', archivo: '05_biblioteca_digital.rdl', usaFiltro: false },
];

const col = (clave: string, titulo: string, tipo: ColumnaReporte['tipo'] = 'texto'): ColumnaReporte => ({ clave, titulo, tipo });

function armarReporte(id: IdReporte, f: FiltroPanel): ReporteTabla {
  switch (id) {
    case 'ventas-por-canal':
      return {
        id,
        columnas: [col('periodo', 'Período'), col('canal', 'Canal'), col('facturas', 'Facturas', 'numero'), col('unidades_vendidas', 'Unidades', 'numero'), col('subtotal', 'Subtotal', 'dinero'), col('descuentos', 'Descuentos', 'dinero'), col('impuestos', 'Impuestos', 'dinero'), col('total_vendido', 'Total vendido', 'dinero'), col('ticket_promedio', 'Ticket promedio', 'dinero')],
        filas: ventasDe(f),
      };
    case 'libros-mas-prestados-vendidos':
      return {
        id,
        columnas: [col('ranking_general', 'Posición', 'numero'), col('titulo', 'Título'), col('cantidad_prestamos', 'Préstamos', 'numero'), col('cantidad_ventas', 'Ventas', 'numero'), col('calificacion_promedio', 'Calificación'), col('total_resenas', 'Reseñas', 'numero')],
        filas: [...ranking].sort((a, b) => a.ranking_general - b.ranking_general || a.titulo.localeCompare(b.titulo)),
      };
    case 'prestamos-retrasados-multas':
      return {
        id,
        // dbo.fn_calcular_multa: L 5.00 por día y por ejemplar
        columnas: [col('cliente', 'Cliente'), col('prestamo_id', 'Préstamo', 'numero'), col('titulo', 'Libro'), col('codigo_barras', 'Código'), col('fecha_limite_devolucion', 'Debía devolver', 'fecha'), col('dias_retraso', 'Días de retraso', 'numero'), col('multa_estimada', 'Multa estimada', 'dinero')],
        filas: retrasados.map(([prestamo_id, cliente, , titulo, codigo_barras, dias]) => ({
          cliente, prestamo_id, titulo, codigo_barras, fecha_limite_devolucion: haceDias(dias), dias_retraso: dias, multa_estimada: dias * 5,
        })),
      };
    case 'inventario-sucursales':
      return {
        id,
        columnas: [col('sucursal', 'Sucursal'), col('titulos_distintos', 'Títulos', 'numero'), col('unidades_disponibles', 'Disponibles', 'numero'), col('unidades_danadas', 'Dañadas', 'numero'), col('unidades_reservadas', 'Reservadas', 'numero'), col('total_unidades', 'Total', 'numero'), col('ejemplares_ubicados', 'Ejemplares ubicados', 'numero')],
        filas: sucursales,
      };
    case 'biblioteca-digital':
      return {
        id,
        columnas: [col('titulo', 'Título'), col('tiene_texto', 'Texto'), col('total_paginas', 'Páginas', 'numero'), col('tiene_audio', 'Audio'), col('audio_generado_ia', 'Con IA'), col('voz_narracion', 'Voz'), col('duracion_audio', 'Duración'), col('lectores', 'Lectores', 'numero'), col('avance_promedio', 'Avance promedio (%)', 'numero')],
        filas: digitales.map(([, titulo, paginas, audio, ia, voz, duracion, lectores, avance]) => ({
          titulo, tiene_texto: 'SI', total_paginas: paginas, tiene_audio: audio ? 'SI' : 'NO', audio_generado_ia: audio ? (ia ? 'SI' : 'NO') : null, voz_narracion: voz, duracion_audio: duracion, lectores, avance_promedio: avance,
        })),
      };
  }
}

// RF-18.5 · Para conectarlo (propuesta, una ruta por reporte; las 3 primeras ya existen con otro nombre):
//   queryFn: () => pedir<ReporteTabla>(`/reportes/panel/${id}?${new URLSearchParams(...)}`)
export function useReporte(id: IdReporte, f: FiltroPanel, activo: boolean) {
  return useQuery({
    queryKey: ['panel-reportes', 'reporte', id, id === 'ventas-por-canal' ? f : null],
    enabled: activo,
    queryFn: () => simular(armarReporte(id, f), 250),
  });
}
