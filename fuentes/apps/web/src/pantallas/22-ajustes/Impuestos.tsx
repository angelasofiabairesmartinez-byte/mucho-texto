// RF-22.3 Impuestos (dbo.impuesto): agregar, editar, activar o desactivar.
// El ISV 15% lo usan las ventas, así que no se puede desactivar.
import { FilaImpuesto, IMPUESTO_VENTA } from '@muchotexto/shared';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Tarjeta } from '../../ui/Tarjeta';
import { EtiquetaMarca, ErrorCampo, bordeMarca, entrada, erroresDe, marcaDe, numero } from './comun';

type Props = { filas: FilaImpuesto[]; original: FilaImpuesto[]; cambiar: (filas: FilaImpuesto[]) => void };

export function Impuestos({ filas, original, cambiar }: Props) {
  const poner = (id: number | null, parte: Partial<FilaImpuesto>) => cambiar(filas.map((f) => (f.id === id ? { ...f, ...parte } : f)));

  function nuevo() {
    const id = Math.min(0, ...filas.map((f) => f.id ?? 0)) - 1; // id negativo = nuevo, sin guardar
    cambiar([...filas, { id, nombre: '', porcentaje: 0, fecha_inicio: new Date().toLocaleDateString('en-CA'), fecha_fin: null, estado: 1 }]);
  }

  return (
    <Tarjeta titulo={`Impuestos (${filas.length})`} accion={<Boton type="button" onClick={nuevo}>+ Nuevo impuesto</Boton>}>
      <p className="mb-3 text-sm text-stone-600">Para cambiar una tasa conviene desactivar la vieja y agregar una nueva, así las facturas pasadas conservan la suya.</p>
      <div className="hidden grid-cols-[minmax(0,1fr)_6rem_9.5rem_9.5rem_5rem] gap-2 border-b border-stone-200 px-3 pb-2 text-xs font-medium uppercase text-stone-500 md:grid">
        <span>Nombre</span>
        <span>%</span>
        <span>Empieza</span>
        <span>Termina</span>
        <span>Activo</span>
      </div>
      <ul className="divide-y divide-stone-100">
        {filas.map((f) => {
          const marca = marcaDe(f, original);
          const e = marca ? erroresDe(FilaImpuesto, f) : {};
          const deVentas = f.id === IMPUESTO_VENTA;
          return (
            <li key={f.id} className={`grid grid-cols-2 items-start gap-2 px-3 py-2 md:grid-cols-[minmax(0,1fr)_6rem_9.5rem_9.5rem_5rem] ${bordeMarca(marca)}`}>
              <div className="col-span-2 space-y-1 md:col-span-1">
                <input className={entrada} aria-label="Nombre" placeholder="Ej. ISV 15%" value={f.nombre} maxLength={80} aria-invalid={!!e.nombre} onChange={(ev) => poner(f.id, { nombre: ev.target.value })} />
                <ErrorCampo>{e.nombre}</ErrorCampo>
                <div className="flex flex-wrap gap-1">
                  {deVentas && <Etiqueta tono="info">Lo usan las ventas</Etiqueta>}
                  <EtiquetaMarca marca={marca} />
                </div>
              </div>
              <label className="block">
                <span className="text-xs text-stone-500 md:hidden">Porcentaje</span>
                <input type="number" min={0} max={100} step="0.01" className={entrada} aria-label="Porcentaje" aria-invalid={!!e.porcentaje}
                  value={Number.isNaN(f.porcentaje) ? '' : f.porcentaje} onChange={(ev) => poner(f.id, { porcentaje: numero(ev.target.value) })} />
                <ErrorCampo>{e.porcentaje}</ErrorCampo>
              </label>
              <label className="block md:hidden">
                <span className="text-xs text-stone-500">Activo</span>
                <span className="flex h-[34px] items-center gap-2">
                  <input type="checkbox" disabled={deVentas} checked={f.estado === 1} onChange={(ev) => poner(f.id, { estado: ev.target.checked ? 1 : 0 })} />
                  <span className="text-sm">{f.estado ? 'Sí' : 'No'}</span>
                </span>
              </label>
              <label className="block">
                <span className="text-xs text-stone-500 md:hidden">Empieza</span>
                <input type="date" className={entrada} aria-label="Empieza" aria-invalid={!!e.fecha_inicio} value={f.fecha_inicio} onChange={(ev) => poner(f.id, { fecha_inicio: ev.target.value })} />
                <ErrorCampo>{e.fecha_inicio}</ErrorCampo>
              </label>
              <label className="block">
                <span className="text-xs text-stone-500 md:hidden">Termina</span>
                <input type="date" className={entrada} aria-label="Termina" aria-invalid={!!e.fecha_fin} value={f.fecha_fin ?? ''} onChange={(ev) => poner(f.id, { fecha_fin: ev.target.value || null })} />
                <ErrorCampo>{e.fecha_fin}</ErrorCampo>
              </label>
              <div className="hidden h-[34px] items-center gap-2 md:flex">
                <input type="checkbox" aria-label="Activo" disabled={deVentas} title={deVentas ? 'Lo usan las ventas: no se puede desactivar' : undefined}
                  checked={f.estado === 1} onChange={(ev) => poner(f.id, { estado: ev.target.checked ? 1 : 0 })} />
                {marca === 'nueva' && <button type="button" className="text-xs text-red-700 underline" onClick={() => cambiar(filas.filter((x) => x.id !== f.id))}>Quitar</button>}
              </div>
              {marca === 'nueva' && (
                <button type="button" className="col-span-2 justify-self-start text-xs text-red-700 underline md:hidden" onClick={() => cambiar(filas.filter((x) => x.id !== f.id))}>Quitar</button>
              )}
              <ErrorCampo>{e.estado}</ErrorCampo>
            </li>
          );
        })}
      </ul>
    </Tarjeta>
  );
}
