// RF-18.5 Reportes: los 5 de la tercera entrega. Cada uno se abre aquí como tabla
// y se puede descargar en CSV. Las definiciones para Power BI Report Builder
// están en documentacion/reportes/*.rdl (sobre las mismas vistas).
import { useState } from 'react';
import type { ColumnaReporte, FiltroPanel, ReporteTabla } from '@muchotexto/shared';
import { REPORTES, useReporte } from '../../api/panelReportes';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';

type Valor = string | number | null | undefined;

function texto(c: ColumnaReporte, v: Valor) {
  if (v === null || v === undefined || v === '') return '—';
  if (c.tipo === 'dinero') return dinero(v);
  if (c.tipo === 'fecha') return fecha(String(v));
  if (c.tipo === 'numero' && typeof v === 'number') return v.toLocaleString('es-HN');
  return String(v);
}

// Excel abre bien el CSV con acentos gracias a la marca BOM del inicio.
function descargarCsv(nombre: string, t: ReporteTabla) {
  const esc = (v: Valor) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const filas = [t.columnas.map((c) => esc(c.titulo)).join(','), ...t.filas.map((f) => t.columnas.map((c) => esc(f[c.clave])).join(','))];
  const url = URL.createObjectURL(new Blob([`\ufeff${filas.join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nombre}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Reporte({ def, filtro }: { def: (typeof REPORTES)[number]; filtro: FiltroPanel }) {
  const [abierto, setAbierto] = useState(false);
  const q = useReporte(def.id, filtro, abierto);
  const t = q.data;

  return (
    <li className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="font-semibold">{def.titulo}</h3>
          <p className="text-sm text-stone-600">{def.descripcion}</p>
          <p className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span>Vista: {def.vista}</span>
            {def.usaFiltro && <Etiqueta tono="info">Usa el filtro</Etiqueta>}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)} className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50">
            {abierto ? 'Ocultar' : 'Ver reporte'}
          </button>
          {t && (
            <button type="button" onClick={() => descargarCsv(def.id, t)} className="rounded-xl bg-boton px-3 py-1.5 text-sm text-boton-texto">
              Descargar CSV
            </button>
          )}
        </div>
      </div>

      {abierto && (
        <div className="mt-3">
          {q.isPending && <Cargando tipo="indicadores" />}
          {q.isError && <Mensaje tipo="error">{q.error.message}</Mensaje>}
          {t && t.filas.length === 0 && <p className="text-sm text-stone-500">No hay datos con ese filtro.</p>}
          {t && t.filas.length > 0 && (
            <div className="max-h-96 overflow-auto rounded-xl border border-stone-200">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-stone-50">
                  <tr className="text-left text-xs text-stone-600">
                    {t.columnas.map((c) => (
                      <th key={c.clave} className={`whitespace-nowrap px-2 py-1.5 font-medium ${c.tipo === 'numero' || c.tipo === 'dinero' ? 'text-right' : ''}`}>{c.titulo}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {t.filas.map((f, i) => (
                    <tr key={i}>
                      {t.columnas.map((c) => (
                        <td key={c.clave} className={`whitespace-nowrap px-2 py-1.5 ${c.tipo === 'numero' || c.tipo === 'dinero' ? 'text-right tabular-nums' : ''}`}>{texto(c, f[c.clave])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export function Reportes({ filtro }: { filtro: FiltroPanel }) {
  return (
    <Tarjeta titulo="Reportes">
      <ul className="space-y-3">
        {REPORTES.map((r) => <Reporte key={r.id} def={r} filtro={filtro} />)}
      </ul>
    </Tarjeta>
  );
}
