// RF-22.1 Límites por tipo de cliente: cuántos libros puede tener prestados a la vez
// y cuántas veces puede renovar cada préstamo (dbo.tipocliente).
import { FilaTipoCliente, type Ajustes } from '@muchotexto/shared';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero } from '../../ui/formato';
import { EtiquetaMarca, ErrorCampo, bordeMarca, entrada, erroresDe, marcaDe, numero } from './comun';

type Props = {
  filas: FilaTipoCliente[];
  original: FilaTipoCliente[];
  reglas: Ajustes['reglas'];
  cambiar: (filas: FilaTipoCliente[]) => void;
};

export function Limites({ filas, original, reglas, cambiar }: Props) {
  const poner = (id: number, parte: Partial<FilaTipoCliente>) => cambiar(filas.map((f) => (f.id === id ? { ...f, ...parte } : f)));

  return (
    <div className="space-y-4">
      <Tarjeta titulo="Reglas de préstamo">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          <li className="rounded-md bg-stone-50 px-3 py-2">
            <span className="text-stone-500">Plazo de cada préstamo</span>
            <p className="font-medium">{reglas.plazo_prestamo_dias} días</p>
          </li>
          <li className="rounded-md bg-stone-50 px-3 py-2">
            <span className="text-stone-500">Multa por día de atraso, por ejemplar</span>
            <p className="font-medium">{dinero(reglas.multa_por_dia)}</p>
          </li>
        </ul>
        <p className="mt-2 text-xs text-stone-500">Estas dos están fijas en la base de datos (sp_registrar_prestamo y fn_calcular_multa); aquí solo se muestran.</p>
      </Tarjeta>

      <Tarjeta titulo="Límites por tipo de cliente">
        <p className="mb-3 text-sm text-stone-600">
          <strong>Préstamos</strong>: cuántos libros puede tener a la vez (0 a 20; 0 = no puede llevarse libros).{' '}
          <strong>Renovaciones</strong>: cuántas veces puede alargar cada préstamo (0 a 5).
        </p>
        <div className="hidden grid-cols-[minmax(0,1fr)_6rem_6rem] gap-3 border-b border-stone-200 px-3 pb-2 text-xs font-medium uppercase text-stone-500 sm:grid">
          <span>Tipo de cliente</span>
          <span>Préstamos</span>
          <span>Renovaciones</span>
        </div>
        <ul className="divide-y divide-stone-100">
          {filas.map((f) => {
            const marca = marcaDe(f, original);
            const e = marca ? erroresDe(FilaTipoCliente, f) : {};
            const antes = original.find((o) => o.id === f.id);
            return (
              <li key={f.id} className={`grid grid-cols-2 items-start gap-x-3 gap-y-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_6rem_6rem] ${bordeMarca(marca)}`}>
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{f.nombre}</p>
                    <EtiquetaMarca marca={marca} />
                  </div>
                  <p className="text-xs text-stone-500">{f.descripcion}</p>
                  {marca && antes && <p className="text-xs text-amber-700">Antes: {antes.limite_prestamos} préstamos · {antes.limite_renovaciones} renovaciones</p>}
                </div>
                <label className="block">
                  <span className="text-xs text-stone-500 sm:hidden">Préstamos</span>
                  <input type="number" min={0} max={20} step={1} className={entrada} aria-label={`Préstamos de ${f.nombre}`} aria-invalid={!!e.limite_prestamos}
                    value={Number.isNaN(f.limite_prestamos) ? '' : f.limite_prestamos} onChange={(ev) => poner(f.id, { limite_prestamos: numero(ev.target.value) })} />
                  <ErrorCampo>{e.limite_prestamos}</ErrorCampo>
                </label>
                <label className="block">
                  <span className="text-xs text-stone-500 sm:hidden">Renovaciones</span>
                  <input type="number" min={0} max={5} step={1} className={entrada} aria-label={`Renovaciones de ${f.nombre}`} aria-invalid={!!e.limite_renovaciones}
                    value={Number.isNaN(f.limite_renovaciones) ? '' : f.limite_renovaciones} onChange={(ev) => poner(f.id, { limite_renovaciones: numero(ev.target.value) })} />
                  <ErrorCampo>{e.limite_renovaciones}</ErrorCampo>
                </label>
              </li>
            );
          })}
        </ul>
      </Tarjeta>
    </div>
  );
}
