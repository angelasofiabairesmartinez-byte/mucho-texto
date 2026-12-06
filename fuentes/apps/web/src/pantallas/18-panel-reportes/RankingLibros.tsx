// RF-18.4 Ranking de libros: los más prestados, vendidos o mejor calificados.
import { useState } from 'react';
import type { LibroRanking, OrdenRanking } from '@muchotexto/shared';
import { useRankingLibros } from '../../api/panelReportes';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';

const ordenes: { id: OrdenRanking; texto: string }[] = [
  { id: 'general', texto: 'General' },
  { id: 'prestamos', texto: 'Préstamos' },
  { id: 'ventas', texto: 'Ventas' },
  { id: 'calificacion', texto: 'Calificación' },
];
const posicion = (l: LibroRanking, o: OrdenRanking) =>
  ({ general: l.ranking_general, prestamos: l.ranking_prestamos, ventas: l.ranking_ventas, calificacion: l.ranking_calificacion })[o];
const selector = 'rounded-xl border border-stone-300 bg-white px-2 py-1.5 text-sm';

export function RankingLibros() {
  const [orden, setOrden] = useState<OrdenRanking>('general');
  const [top, setTop] = useState(5);
  const q = useRankingLibros(orden);
  const lista = q.data?.slice(0, top) ?? [];

  const resaltar = (col: OrdenRanking) => (orden === col ? 'font-semibold text-stone-900' : 'text-stone-600');

  return (
    <Tarjeta
      titulo="Ranking de libros"
      accion={
        <div className="flex gap-2">
          <select aria-label="Ordenar por" className={selector} value={orden} onChange={(e) => setOrden(e.target.value as OrdenRanking)}>
            {ordenes.map((o) => <option key={o.id} value={o.id}>{o.texto}</option>)}
          </select>
          <select aria-label="Cuántos libros" className={selector} value={top} onChange={(e) => setTop(Number(e.target.value))}>
            <option value={5}>Top 5</option>
            <option value={10}>Top 10</option>
          </select>
        </div>
      }
    >
      {q.isPending && <Cargando tipo="indicadores" />}
      {q.isError && <Mensaje tipo="error">{q.error.message}</Mensaje>}
      {!!lista.length && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                <th className="py-1.5 pr-2 font-medium">N.º</th>
                <th className="py-1.5 pr-2 font-medium">Título</th>
                <th className="py-1.5 pr-2 text-right font-medium">Préstamos</th>
                <th className="py-1.5 pr-2 text-right font-medium">Ventas</th>
                <th className="py-1.5 text-right font-medium">Calif.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {lista.map((l) => (
                <tr key={l.libro_id}>
                  <td className="py-1.5 pr-2 tabular-nums">{posicion(l, orden)}</td>
                  <td className="py-1.5 pr-2">{l.titulo}</td>
                  <td className={`py-1.5 pr-2 text-right tabular-nums ${resaltar('prestamos')}`}>{l.cantidad_prestamos}</td>
                  <td className={`py-1.5 pr-2 text-right tabular-nums ${resaltar('ventas')}`}>{l.cantidad_ventas}</td>
                  <td className={`py-1.5 text-right tabular-nums ${resaltar('calificacion')}`}>{l.calificacion_promedio?.toFixed(1) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Tarjeta>
  );
}
