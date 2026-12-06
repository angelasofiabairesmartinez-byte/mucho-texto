// RF-22.4 Catálogos: listas de nombres que usan las otras pantallas
// (categorías, editoriales, idiomas, formatos, formas de pago).
// No se borran porque libros, ejemplares y facturas las usan; solo se corrigen o se agregan.
import { useState } from 'react';
import { CATALOGOS, FilaCatalogo, type Ajustes, type Catalogo } from '@muchotexto/shared';
import { Boton } from '../../ui/Boton';
import { Tarjeta } from '../../ui/Tarjeta';
import { EtiquetaMarca, ErrorCampo, bordeMarca, entrada, erroresDe, marcaDe, nulo } from './comun';

type Props = {
  catalogos: Ajustes['catalogos'];
  original: Ajustes['catalogos'];
  cambiar: (catalogo: Catalogo, filas: FilaCatalogo[]) => void;
};

const clave = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

export function Catalogos({ catalogos, original, cambiar }: Props) {
  const [elegido, setElegido] = useState<Catalogo>('categoria');
  const def = CATALOGOS[elegido];
  const filas = catalogos[elegido];
  const poner = (id: number | null, parte: Partial<FilaCatalogo>) => cambiar(elegido, filas.map((f) => (f.id === id ? { ...f, ...parte } : f)));
  const cambiosEn = (c: Catalogo) => catalogos[c].filter((f) => marcaDe(f, original[c]) !== null).length;

  function agregar() {
    const id = Math.min(0, ...filas.map((f) => f.id ?? 0)) - 1; // id negativo = nuevo, sin guardar
    cambiar(elegido, [...filas, { id, nombre: '', descripcion: null }]);
  }

  // Nombres repetidos dentro del mismo catálogo (igual que el UNIQUE de la tabla)
  const repetidos = new Set(filas.map((f) => clave(f.nombre)).filter((n, i, todos) => n && todos.indexOf(n) !== i));

  return (
    <div className="grid gap-4 md:grid-cols-[13rem_minmax(0,1fr)] md:items-start">
      <nav aria-label="Catálogo" className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
        {(Object.keys(CATALOGOS) as Catalogo[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setElegido(c)}
            aria-current={elegido === c}
            className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-xl border px-3 py-2 text-left text-sm ${elegido === c ? 'border-boton bg-boton font-semibold text-boton-texto' : 'border-stone-200 bg-white hover:bg-stone-50'}`}
          >
            <span>{CATALOGOS[c].nombre}</span>
            {cambiosEn(c) > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-stone-900">{cambiosEn(c)}</span>}
            {!CATALOGOS[c].editable && <span className={`text-xs ${elegido === c ? 'text-stone-300' : 'text-stone-400'}`}>solo ver</span>}
          </button>
        ))}
      </nav>

      <Tarjeta titulo={`${def.nombre} (${filas.length})`} accion={def.editable && <Boton type="button" onClick={agregar}>+ Agregar</Boton>}>
        {!def.editable ? (
          <>
            <p className="mb-3 text-sm text-stone-600">Solo se pueden ver: los procedimientos de la base de datos los buscan por su nombre (por ejemplo "Disponible" o "Activo"), así que cambiarlos rompería préstamos y devoluciones.</p>
            <ul className="divide-y divide-stone-100">
              {filas.map((f) => (
                <li key={f.id} className="px-3 py-2">
                  <p className="font-medium">{f.nombre}</p>
                  {f.descripcion && <p className="text-xs text-stone-500">{f.descripcion}</p>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <ul className="divide-y divide-stone-100">
            {filas.map((f) => {
              const marca = marcaDe(f, original[elegido]);
              const e = marca ? erroresDe(FilaCatalogo, f) : {};
              const largo = f.nombre.trim().length > def.max ? `Máximo ${def.max} caracteres` : undefined;
              const repetido = marca && repetidos.has(clave(f.nombre)) ? 'Ya existe con ese nombre' : undefined;
              const errorNombre = e.nombre ?? largo ?? repetido;
              return (
                <li key={f.id} className={`grid gap-2 px-3 py-2 ${def.conDescripcion ? 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]' : ''} ${bordeMarca(marca)}`}>
                  <div className="space-y-1">
                    <input className={entrada} aria-label="Nombre" placeholder="Nombre" value={f.nombre} maxLength={def.max} aria-invalid={!!errorNombre} onChange={(ev) => poner(f.id, { nombre: ev.target.value })} />
                    <ErrorCampo>{errorNombre}</ErrorCampo>
                    <div className="flex items-center gap-2">
                      <EtiquetaMarca marca={marca} />
                      {marca === 'nueva' && <button type="button" className="text-xs text-red-700 underline" onClick={() => cambiar(elegido, filas.filter((x) => x.id !== f.id))}>Quitar</button>}
                    </div>
                  </div>
                  {def.conDescripcion && (
                    <div>
                      <input className={entrada} aria-label="Descripción" placeholder="Descripción (opcional)" value={f.descripcion ?? ''} maxLength={200} onChange={(ev) => poner(f.id, { descripcion: nulo(ev.target.value) })} />
                      <ErrorCampo>{e.descripcion}</ErrorCampo>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Tarjeta>
    </div>
  );
}
