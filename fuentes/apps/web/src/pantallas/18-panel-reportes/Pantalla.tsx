// Pantalla 18 · Panel de reportes del gerente (Bloque 4)
// RF-18.1 Indicadores · RF-18.2 Filtro · RF-18.3 Unidades por sucursal
// RF-18.4 Ranking de libros · RF-18.5 Reportes (los 5 de la entrega) · RF-18.6 Ir a mostrador
// MOCK por ahora: ver src/api/panelReportes.ts (cada hook dice cómo conectarlo).
import { useState } from 'react';
import { Link } from 'react-router';
import type { CanalFiltro, FiltroPanel } from '@muchotexto/shared';
import { Indicadores } from './Indicadores';
import { RankingLibros } from './RankingLibros';
import { Reportes } from './Reportes';
import { UnidadesSucursal } from './UnidadesSucursal';
import { Tarjeta } from '../../ui/Tarjeta';

const filtroInicial: FiltroPanel = { desde: '2026-07', hasta: '2026-12', canal: 'TODOS' };
const campo = 'rounded-md border border-stone-300 bg-white px-2 py-2 text-sm';

export function PanelReportes() {
  const [filtro, setFiltro] = useState(filtroInicial);
  const hayFiltros = JSON.stringify(filtro) !== JSON.stringify(filtroInicial);

  // El mes "desde" nunca queda después de "hasta": se mueve el otro extremo.
  const cambiarDesde = (v: string) => v && setFiltro((f) => ({ ...f, desde: v, hasta: v > f.hasta ? v : f.hasta }));
  const cambiarHasta = (v: string) => v && setFiltro((f) => ({ ...f, hasta: v, desde: v < f.desde ? v : f.desde }));

  return (
    <div className="max-w-6xl space-y-6">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-xl font-semibold">Panel de reportes</h1>
        {/* RF-18.6 */}
        <Link to="/empleado" className="rounded-md bg-stone-900 px-4 py-2 text-sm text-white">
          Ir al mostrador
        </Link>
      </header>

      {/* RF-18.2 Filtro */}
      <Tarjeta
        titulo="Filtro"
        accion={hayFiltros && <button type="button" className="text-sm underline" onClick={() => setFiltro(filtroInicial)}>Quitar filtros</button>}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="text-stone-600">Desde</span>
            <input type="month" className={`${campo} w-full`} min="2026-01" max="2026-12" value={filtro.desde} onChange={(e) => cambiarDesde(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-stone-600">Hasta</span>
            <input type="month" className={`${campo} w-full`} min="2026-01" max="2026-12" value={filtro.hasta} onChange={(e) => cambiarHasta(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-stone-600">Canal de venta</span>
            <select className={`${campo} w-full`} value={filtro.canal} onChange={(e) => setFiltro((f) => ({ ...f, canal: e.target.value as CanalFiltro }))}>
              <option value="TODOS">Tienda y en línea</option>
              <option value="TIENDA">Solo tienda</option>
              <option value="EN LÍNEA">Solo en línea</option>
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-stone-500">El filtro se aplica a las ventas. Préstamos, multas, inventario, ranking y biblioteca digital muestran la situación de hoy.</p>
      </Tarjeta>

      {/* RF-18.1 */}
      <Indicadores filtro={filtro} />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        {/* RF-18.3 */}
        <UnidadesSucursal />
        {/* RF-18.4 */}
        <RankingLibros />
      </div>

      {/* RF-18.5 */}
      <Reportes filtro={filtro} />
    </div>
  );
}
