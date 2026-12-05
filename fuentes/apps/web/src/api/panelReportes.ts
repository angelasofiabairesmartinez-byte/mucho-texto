// Pantalla 18 · Panel de reportes del gerente (Bloque 4)
// Rutas: GET /reportes/panel/indicadores, GET /reportes/panel/:id,
// GET /reportes/inventario-sucursales y GET /libros/ranking.
// Todo sale de las vistas de los 5 reportes de la entrega.
import { useQuery } from '@tanstack/react-query';
import type { FiltroPanel, IdReporte, IndicadoresPanel, LibroRanking, OrdenRanking, ReporteTabla, SucursalUnidades } from '@muchotexto/shared';
import { pedir } from './cliente';

const consulta = (f: FiltroPanel) => new URLSearchParams(f).toString();

// RF-18.1 · Las ventas respetan el filtro; lo demás es la situación de hoy
export function useIndicadores(f: FiltroPanel) {
  return useQuery({
    queryKey: ['panel-reportes', 'indicadores', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<IndicadoresPanel>(`/reportes/panel/indicadores?${consulta(f)}`),
  });
}

// RF-18.3
export function useUnidadesSucursal() {
  return useQuery({
    queryKey: ['panel-reportes', 'sucursales'],
    queryFn: () => pedir<SucursalUnidades[]>('/reportes/inventario-sucursales'),
  });
}

// RF-18.4 · La API devuelve los cuatro rankings; se ordena por el que se eligió
const campoRanking: Record<OrdenRanking, keyof LibroRanking> = {
  general: 'ranking_general',
  prestamos: 'ranking_prestamos',
  ventas: 'ranking_ventas',
  calificacion: 'ranking_calificacion',
};
export function useRankingLibros(orden: OrdenRanking) {
  return useQuery({
    queryKey: ['panel-reportes', 'ranking'],
    queryFn: () => pedir<LibroRanking[]>('/libros/ranking'),
    select: (lista) => {
      const campo = campoRanking[orden];
      return [...lista].sort((a, b) => (a[campo] as number) - (b[campo] as number) || a.titulo.localeCompare(b.titulo));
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

// RF-18.5 · Solo el de ventas usa el filtro
export function useReporte(id: IdReporte, f: FiltroPanel, activo: boolean) {
  return useQuery({
    queryKey: ['panel-reportes', 'reporte', id, id === 'ventas-por-canal' ? f : null],
    enabled: activo,
    queryFn: () => pedir<ReporteTabla>(`/reportes/panel/${id}?${consulta(f)}`),
  });
}
