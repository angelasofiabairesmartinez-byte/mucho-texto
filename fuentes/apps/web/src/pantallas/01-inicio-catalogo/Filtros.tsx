import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useFiltrosCatalogo, type FiltrosBusqueda } from '../../api/catalogo';

type Props = { filtros: FiltrosBusqueda; cambiar: (f: FiltrosBusqueda) => void };

const selector = 'h-10 w-full rounded-xl border border-borde bg-campo px-3 text-sm';

// RF-01.2 · Botones rápidos por categoría + panel de autor, idioma y formato. Se combinan.
export function Filtros({ filtros, cambiar }: Props) {
  const opciones = useFiltrosCatalogo();
  const hayFiltros = Boolean(filtros.categoria || filtros.autor || filtros.idioma || filtros.formato);
  const poner = (clave: keyof FiltrosBusqueda, valor: string) => cambiar({ ...filtros, [clave]: valor || undefined });

  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {opciones.data?.categorias.map((c) => {
          const activa = filtros.categoria === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => poner('categoria', activa ? '' : c)}
              aria-pressed={activa}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${activa ? 'border-boton bg-boton font-semibold text-boton-texto' : 'border-borde bg-tarjeta hover:bg-stone-50'}`}
            >
              {c}
            </button>
          );
        })}
      </div>

      <details className="group rounded-2xl border border-borde bg-tarjeta px-4 py-3" open={hayFiltros}>
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-sub [&::-webkit-details-marker]:hidden">
          <SlidersHorizontal size={15} /> Más filtros: autor, idioma y formato <ChevronDown size={15} className="transition group-open:rotate-180" />
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-semibold text-etiqueta">Autor</span>
            <input className={selector} value={filtros.autor ?? ''} onChange={(e) => poner('autor', e.target.value)} placeholder="Nombre del autor" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold text-etiqueta">Idioma</span>
            <select className={selector} value={filtros.idioma ?? ''} onChange={(e) => poner('idioma', e.target.value)}>
              <option value="">Todos</option>
              {opciones.data?.idiomas.map((i) => <option key={i}>{i}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-semibold text-etiqueta">Formato</span>
            <select className={selector} value={filtros.formato ?? ''} onChange={(e) => poner('formato', e.target.value)}>
              <option value="">Todos</option>
              {opciones.data?.formatos.map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
        </div>
      </details>

      {hayFiltros && (
        <button type="button" className="text-sm font-semibold text-dorado underline" onClick={() => cambiar({ buscar: filtros.buscar })}>
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
