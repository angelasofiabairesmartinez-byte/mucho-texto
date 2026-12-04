// Pantalla 17 · Catálogo e inventario (Bloque 4)
// RF-17.1 Registro de libros · RF-17.2 Edición y eliminación de libros · RF-17.3 Stock por sucursal
// RF-17.4 Ejemplares · RF-17.5 Incidencias · RF-17.6 Movimientos de inventario
// MOCK por ahora: ver src/api/inventario.ts (cada hook dice cómo conectarlo).
import { useEffect, useRef, useState } from 'react';
import { STOCK_MINIMO, type FiltrosInventario } from '@muchotexto/shared';
import { useLibrosInventario, useOpcionesInventario } from '../../api/inventario';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { DetalleLibro } from './DetalleLibro';
import { FormularioLibro } from './FormularioLibro';

const sinFiltros: FiltrosInventario = { texto: '', categoria_id: null, solo: null };
const selector = 'rounded-md border border-stone-300 bg-white px-2 py-2 text-sm';

export function CatalogoInventario() {
  const [filtros, setFiltros] = useState(sinFiltros);
  const [elegido, setElegido] = useState<number | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [exito, setExito] = useState<string | null>(null);

  // En el teléfono el panel queda abajo de la lista: se baja hasta él al abrir algo
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if ((elegido !== null || nuevo) && window.innerWidth < 1024) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [elegido, nuevo]);

  const opciones = useOpcionesInventario();
  const libros = useLibrosInventario(filtros);
  const hayFiltros = JSON.stringify(filtros) !== JSON.stringify(sinFiltros);
  const cambiar = (parte: Partial<FiltrosInventario>) => setFiltros((f) => ({ ...f, ...parte }));

  function abrir(id: number) {
    setNuevo(false);
    setExito(null);
    setElegido(id);
  }

  return (
    <div className="max-w-5xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Catálogo e inventario</h1>
          {opciones.data && <p className="text-sm text-stone-600">{opciones.data.sucursal.nombre}</p>}
        </div>
        <Boton type="button" onClick={() => { setNuevo(true); setElegido(null); setExito(null); }}>+ Nuevo libro</Boton>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
        <div className="space-y-4">
          <Tarjeta titulo="Buscar libro">
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-sm font-medium">Título, autor, ISBN o número</span>
                <input
                  type="search"
                  value={filtros.texto}
                  onChange={(e) => cambiar({ texto: e.target.value })}
                  placeholder="Ej. Honduras, 978-4 o 2"
                  className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Categoría" className={selector} value={filtros.categoria_id ?? ''} onChange={(e) => cambiar({ categoria_id: Number(e.target.value) || null })}>
                  <option value="">Todas las categorías</option>
                  {opciones.data?.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
                <select aria-label="Mostrar" className={selector} value={filtros.solo ?? ''} onChange={(e) => cambiar({ solo: (e.target.value || null) as FiltrosInventario['solo'] })}>
                  <option value="">Todos los libros</option>
                  <option value="POCO_STOCK">Poco stock (menos de {STOCK_MINIMO})</option>
                  <option value="INCIDENCIAS">Con incidencias abiertas</option>
                </select>
              </div>
            </div>
          </Tarjeta>

          <Tarjeta
            titulo={libros.data ? `${libros.data.length} ${libros.data.length === 1 ? 'libro' : 'libros'}` : 'Libros'}
            accion={hayFiltros && <button type="button" className="text-sm underline" onClick={() => setFiltros(sinFiltros)}>Quitar filtros</button>}
          >
            {libros.isPending && <p className="text-sm text-stone-500">Cargando…</p>}
            {libros.isError && <Mensaje tipo="error">{libros.error.message}</Mensaje>}
            {libros.data?.length === 0 && <p className="text-sm text-stone-500">Ningún libro coincide con la búsqueda.</p>}
            {!!libros.data?.length && (
              <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
                {libros.data.map((l) => {
                  const poco = l.disponible_sucursal < STOCK_MINIMO;
                  return (
                    <li key={l.libro_id}>
                      <button
                        type="button"
                        onClick={() => abrir(l.libro_id)}
                        aria-current={elegido === l.libro_id}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${elegido === l.libro_id ? 'bg-stone-100' : 'hover:bg-stone-50'}`}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{l.titulo}</p>
                          <p className="truncate text-xs text-stone-500">#{l.libro_id} · {l.autores} · {l.categoria}</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className={`text-sm font-semibold ${poco ? 'text-red-700' : ''}`}>{l.disponible_sucursal} aquí</span>
                          {l.incidencias_abiertas > 0 && <Etiqueta tono="aviso">{l.incidencias_abiertas} incidencia{l.incidencias_abiertas > 1 ? 's' : ''}</Etiqueta>}
                          {poco && <Etiqueta tono="aviso">Poco stock</Etiqueta>}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Tarjeta>
        </div>

        {/* Panel de la derecha (abajo en el teléfono) */}
        <div ref={panel} className="scroll-mt-4 space-y-4">
          {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
          {nuevo ? (
            <FormularioLibro
              alTerminar={(r) => {
                setNuevo(false);
                if (!r) return;
                setElegido(r.id);
                setExito(r.mensaje);
              }}
            />
          ) : elegido !== null ? (
            <DetalleLibro key={elegido} id={elegido} alEliminar={(mensaje) => { setElegido(null); setExito(mensaje); }} />
          ) : (
            <Mensaje>Elige un libro de la lista para ver su stock, ejemplares, incidencias y movimientos, o registra uno nuevo.</Mensaje>
          )}
        </div>
      </div>
    </div>
  );
}
