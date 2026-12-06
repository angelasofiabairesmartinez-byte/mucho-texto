// RF-18.3 Unidades por sucursal: disponibles, reservadas y dañadas de cada sucursal.
import { useUnidadesSucursal } from '../../api/panelReportes';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';

const numero = (n: number) => n.toLocaleString('es-HN');

export function UnidadesSucursal() {
  const q = useUnidadesSucursal();
  const lista = q.data ? [...q.data].sort((a, b) => b.total_unidades - a.total_unidades) : [];
  const mayor = Math.max(1, ...lista.map((s) => s.total_unidades));

  return (
    <Tarjeta titulo="Unidades por sucursal">
      {q.isPending && <Cargando tipo="indicadores" />}
      {q.isError && <Mensaje tipo="error">{q.error.message}</Mensaje>}
      {!!lista.length && (
        <>
          <ul className="space-y-3">
            {lista.map((s) => (
              <li key={s.sucursal_id}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{s.sucursal}</span>
                  <span className="shrink-0 tabular-nums text-stone-600">{numero(s.total_unidades)} unidades</span>
                </div>
                {/* El largo de la barra es proporcional a la sucursal con más unidades */}
                <div className="mt-1 flex h-3 overflow-hidden rounded bg-stone-100" style={{ width: `${(s.total_unidades / mayor) * 100}%` }} role="img" aria-label={`${s.sucursal}: ${numero(s.unidades_disponibles)} disponibles, ${numero(s.unidades_reservadas)} reservadas, ${numero(s.unidades_danadas)} dañadas`}>
                  <span className="bg-stone-800" style={{ width: `${(s.unidades_disponibles / s.total_unidades) * 100}%` }} />
                  <span className="bg-sky-500" style={{ width: `${(s.unidades_reservadas / s.total_unidades) * 100}%` }} />
                  <span className="bg-amber-500" style={{ width: `${(s.unidades_danadas / s.total_unidades) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs tabular-nums text-stone-500">
                  {numero(s.unidades_disponibles)} disponibles · {numero(s.unidades_reservadas)} reservadas · {numero(s.unidades_danadas)} dañadas
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
            <span><span className="mr-1 inline-block size-2 rounded-sm bg-stone-800" />Disponibles</span>
            <span><span className="mr-1 inline-block size-2 rounded-sm bg-sky-500" />Reservadas</span>
            <span><span className="mr-1 inline-block size-2 rounded-sm bg-amber-500" />Dañadas</span>
          </p>
        </>
      )}
    </Tarjeta>
  );
}
