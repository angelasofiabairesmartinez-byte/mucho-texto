// RF-21.7 Bitácora (dbo.auditoria): quién hizo qué y cuándo, con filtros y páginas.
import { useState } from 'react';
import { ACCIONES_BITACORA, type AccionBitacora, type FiltrosBitacora } from '@muchotexto/shared';
import { useBitacora } from '../../api/usuariosBitacora';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';

// DATETIME2 sin zona ("2026-10-25 16:13:07"): se muestra tal cual, en hora local
export const fechaHora = (valor: string) =>
  new Date(valor.replace(' ', 'T')).toLocaleString('es-HN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

const nombresAccion: Record<AccionBitacora, string> = {
  INSERT: 'Creó',
  UPDATE: 'Modificó',
  DELETE: 'Eliminó',
  LOGIN: 'Entró',
  LOGOUT: 'Salió',
};
const tonoAccion = (a: AccionBitacora) => (a === 'DELETE' ? 'aviso' : a === 'INSERT' ? 'exito' : a === 'UPDATE' ? 'info' : 'neutro');
const selector = 'rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm';

export function Bitacora({ usuarioInicial }: { usuarioInicial?: string }) {
  const sinFiltros: FiltrosBitacora = { usuario: '', accion: null, tabla: null, desde: null, hasta: null, pagina: 1 };
  const [filtros, setFiltros] = useState<FiltrosBitacora>({ ...sinFiltros, usuario: usuarioInicial ?? '' });
  const bitacora = useBitacora(filtros);
  // Cualquier filtro nuevo vuelve a la primera página
  const cambiar = (parte: Partial<FiltrosBitacora>) => setFiltros((f) => ({ ...f, ...parte, pagina: 1 }));
  const hayFiltros = JSON.stringify({ ...filtros, pagina: 1 }) !== JSON.stringify(sinFiltros);

  const d = bitacora.data;
  const paginas = d ? Math.max(1, Math.ceil(d.total / d.por_pagina)) : 1;
  const desde = d && d.total ? (d.pagina - 1) * d.por_pagina + 1 : 0;
  const hasta = d ? Math.min(d.total, d.pagina * d.por_pagina) : 0;

  return (
    <div className="space-y-4">
      <Tarjeta titulo="Filtros" accion={hayFiltros && <button type="button" className="text-sm underline" onClick={() => setFiltros(sinFiltros)}>Quitar filtros</button>}>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <input
            type="search"
            aria-label="Usuario"
            value={filtros.usuario}
            onChange={(e) => cambiar({ usuario: e.target.value })}
            placeholder="Usuario (ej. gpineda)"
            className={`${selector} col-span-2 md:col-span-1`}
          />
          <select aria-label="Acción" className={selector} value={filtros.accion ?? ''} onChange={(e) => cambiar({ accion: (e.target.value || null) as AccionBitacora | null })}>
            <option value="">Toda acción</option>
            {ACCIONES_BITACORA.map((a) => <option key={a} value={a}>{a} · {nombresAccion[a]}</option>)}
          </select>
          <select aria-label="Tabla" className={selector} value={filtros.tabla ?? ''} onChange={(e) => cambiar({ tabla: e.target.value || null })}>
            <option value="">Toda tabla</option>
            {d?.tablas.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <span className="shrink-0 text-stone-500">Desde</span>
            <input type="date" className={`${selector} min-w-0 flex-1`} value={filtros.desde ?? ''} max={filtros.hasta ?? undefined} onChange={(e) => cambiar({ desde: e.target.value || null })} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="shrink-0 text-stone-500">Hasta</span>
            <input type="date" className={`${selector} min-w-0 flex-1`} value={filtros.hasta ?? ''} min={filtros.desde ?? undefined} onChange={(e) => cambiar({ hasta: e.target.value || null })} />
          </label>
        </div>
      </Tarjeta>

      <Tarjeta titulo={d ? `${d.total} ${d.total === 1 ? 'registro' : 'registros'}` : 'Registros'}>
        {bitacora.isPending && <Cargando />}
        {bitacora.isError && <Mensaje tipo="error">{bitacora.error.message}</Mensaje>}
        {d?.total === 0 && <p className="text-sm text-stone-500">No hay registros con esos filtros.</p>}
        {!!d?.filas.length && (
          <>
            {/* Escritorio: tabla */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Fecha y hora</th>
                    <th className="py-2 pr-3 font-medium">Usuario</th>
                    <th className="py-2 pr-3 font-medium">Acción</th>
                    <th className="py-2 pr-3 font-medium">Tabla · registro</th>
                    <th className="py-2 font-medium">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {d.filas.map((f) => (
                    <tr key={f.auditoria_id} className="align-top">
                      <td className="whitespace-nowrap py-2 pr-3">{fechaHora(f.fecha_hora)}</td>
                      <td className="py-2 pr-3">{f.nombre_usuario ?? <span className="text-stone-500">Sistema</span>}</td>
                      <td className="py-2 pr-3"><Etiqueta tono={tonoAccion(f.accion)}>{f.accion}</Etiqueta></td>
                      <td className="whitespace-nowrap py-2 pr-3">{f.tabla_afectada}{f.registro_id ? ` #${f.registro_id}` : ''}</td>
                      <td className="py-2 text-stone-600">{f.detalle ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Teléfono: tarjetas */}
            <ul className="divide-y divide-stone-100 md:hidden">
              {d.filas.map((f) => (
                <li key={f.auditoria_id} className="space-y-1 py-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{f.nombre_usuario ?? 'Sistema'}</span>
                    <Etiqueta tono={tonoAccion(f.accion)}>{f.accion}</Etiqueta>
                  </div>
                  <p className="text-xs text-stone-500">{fechaHora(f.fecha_hora)} · {f.tabla_afectada}{f.registro_id ? ` #${f.registro_id}` : ''}</p>
                  {f.detalle && <p className="text-stone-600">{f.detalle}</p>}
                </li>
              ))}
            </ul>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3 text-sm">
              <span className="text-stone-500">Mostrando {desde}–{hasta} de {d.total}</span>
              <div className="flex items-center gap-2">
                <button type="button" className="rounded-xl border border-stone-300 px-3 py-1 disabled:opacity-40" disabled={d.pagina <= 1} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina - 1 }))}>
                  ← Anterior
                </button>
                <span>Página {d.pagina} de {paginas}</span>
                <button type="button" className="rounded-xl border border-stone-300 px-3 py-1 disabled:opacity-40" disabled={d.pagina >= paginas} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina + 1 }))}>
                  Siguiente →
                </button>
              </div>
            </div>
          </>
        )}
      </Tarjeta>
    </div>
  );
}
