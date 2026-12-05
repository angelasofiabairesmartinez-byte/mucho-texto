import type { z } from 'zod';
import type { EsquemaInventarioSucursal, EsquemaVentaPorCanal } from './cliente.js';
import type { LibroRanking } from './catalogo.js';

// ============================================================
// Pantalla 18 · Panel de reportes del gerente (Bloque 4)
// Reutiliza los contratos que ya existen para las rutas de reportes
// (ventas por canal, inventario por sucursal y ranking de libros).
// Lo demás (indicadores y los reportes en forma de tabla) es una
// PROPUESTA para Bloque 2 sobre las mismas vistas; mientras no
// existan, la app usa datos de prueba (// MOCK en
// apps/web/src/api/panelReportes.ts).
// ============================================================

// RF-18.2 · Filtro. Los meses van como AAAA-MM, igual que vw_ventas_por_canal.periodo.
export type CanalFiltro = 'TODOS' | 'TIENDA' | 'EN LÍNEA';
export type FiltroPanel = { desde: string; hasta: string; canal: CanalFiltro };

// GET /api/reportes/ventas-por-canal  (ya existe: dbo.vw_ventas_por_canal)
export type VentaCanalReporte = z.infer<typeof EsquemaVentaPorCanal>;

// GET /api/reportes/inventario-sucursales  (ya existe: dbo.vw_inventario_sucursal)
export type SucursalUnidades = z.infer<typeof EsquemaInventarioSucursal>;

// GET /api/libros/ranking  (ya existe: dbo.vw_ranking_libros)
export type { LibroRanking };
export type OrdenRanking = 'general' | 'prestamos' | 'ventas' | 'calificacion';

// RF-18.1 · GET /api/reportes/panel/indicadores?desde=&hasta=&canal=  (propuesta)
// Las ventas respetan el filtro; lo demás es la situación de hoy.
export type IndicadoresPanel = {
  total_vendido: number; // suma de total_vendido de vw_ventas_por_canal
  facturas: number;
  ticket_promedio: number;
  unidades_vendidas: number;
  prestamos_retrasados: number; // vw_clientes_prestamos_retrasados (préstamos distintos)
  saldo_multas_pendientes: number; // vw_multas_pendientes_cliente.saldo_pendiente
  libros_digitales: number; // vw_catalogo_digital
  lectores_digitales: number;
};

// RF-18.5 · Los 5 reportes de la entrega (documentacion/reportes/*.rdl)
export type IdReporte =
  | 'ventas-por-canal'
  | 'libros-mas-prestados-vendidos'
  | 'prestamos-retrasados-multas'
  | 'inventario-sucursales'
  | 'biblioteca-digital';

export type ColumnaReporte = { clave: string; titulo: string; tipo: 'texto' | 'numero' | 'dinero' | 'fecha' };

// GET /api/reportes/panel/:id?desde=&hasta=&canal=  (propuesta)
export type ReporteTabla = {
  id: IdReporte;
  columnas: ColumnaReporte[];
  filas: Record<string, string | number | null>[];
};
