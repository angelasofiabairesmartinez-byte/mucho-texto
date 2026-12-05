// RF-22.5 Sucursales (dbo.sucursal): corregir datos o agregar una nueva.
// No se borran: el inventario, los estantes y los préstamos dependen de ellas.
import { FilaSucursal } from '@muchotexto/shared';
import { Boton } from '../../ui/Boton';
import { Tarjeta } from '../../ui/Tarjeta';
import { EtiquetaMarca, ErrorCampo, bordeMarca, entrada, erroresDe, marcaDe, nulo } from './comun';

type Props = { filas: FilaSucursal[]; original: FilaSucursal[]; cambiar: (filas: FilaSucursal[]) => void };

const clave = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

export function Sucursales({ filas, original, cambiar }: Props) {
  const poner = (id: number | null, parte: Partial<FilaSucursal>) => cambiar(filas.map((f) => (f.id === id ? { ...f, ...parte } : f)));
  const repetidos = new Set(filas.map((f) => clave(f.nombre)).filter((n, i, todos) => n && todos.indexOf(n) !== i));

  function nueva() {
    const id = Math.min(0, ...filas.map((f) => f.id ?? 0)) - 1; // id negativo = nueva, sin guardar
    cambiar([...filas, { id, nombre: 'Sucursal ', direccion: '', telefono: null }]);
  }

  return (
    <Tarjeta titulo={`Sucursales (${filas.length})`} accion={<Boton type="button" onClick={nueva}>+ Nueva sucursal</Boton>}>
      <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_11rem] gap-2 border-b border-stone-200 px-3 pb-2 text-xs font-medium uppercase text-stone-500 md:grid">
        <span>Nombre</span>
        <span>Dirección</span>
        <span>Teléfono</span>
      </div>
      <ul className="divide-y divide-stone-100">
        {filas.map((f) => {
          const marca = marcaDe(f, original);
          const e = marca ? erroresDe(FilaSucursal, f) : {};
          const errorNombre = e.nombre ?? (marca && repetidos.has(clave(f.nombre)) ? 'Ya hay una sucursal con ese nombre' : undefined);
          return (
            <li key={f.id} className={`grid gap-2 px-3 py-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_11rem] ${bordeMarca(marca)}`}>
              <div className="space-y-1">
                <input className={entrada} aria-label="Nombre" value={f.nombre} maxLength={80} aria-invalid={!!errorNombre} onChange={(ev) => poner(f.id, { nombre: ev.target.value })} />
                <ErrorCampo>{errorNombre}</ErrorCampo>
                <div className="flex items-center gap-2">
                  <EtiquetaMarca marca={marca} />
                  {marca === 'nueva' && <button type="button" className="text-xs text-red-700 underline" onClick={() => cambiar(filas.filter((x) => x.id !== f.id))}>Quitar</button>}
                </div>
              </div>
              <div>
                <input className={entrada} aria-label="Dirección" placeholder="Dirección" value={f.direccion} maxLength={180} aria-invalid={!!e.direccion} onChange={(ev) => poner(f.id, { direccion: ev.target.value })} />
                <ErrorCampo>{e.direccion}</ErrorCampo>
              </div>
              <div>
                <input type="tel" className={entrada} aria-label="Teléfono" placeholder="+504 2222-3333" value={f.telefono ?? ''} maxLength={25} aria-invalid={!!e.telefono} onChange={(ev) => poner(f.id, { telefono: nulo(ev.target.value) })} />
                <ErrorCampo>{e.telefono}</ErrorCampo>
              </div>
            </li>
          );
        })}
      </ul>
    </Tarjeta>
  );
}
