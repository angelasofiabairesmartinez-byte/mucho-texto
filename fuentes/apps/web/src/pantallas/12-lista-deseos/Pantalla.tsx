// Pantalla 12 · Lista de deseos (Bloque 3)
// RF-12.1 Ver lista · RF-12.2 Avisarme si baja de precio
// RF-12.3 Agregar al carrito · RF-12.4 Quitar de la lista
import { useState } from 'react';
import { Link } from 'react-router';
import type { LibroDeseado } from '@muchotexto/shared';
import { useCambiarAviso, useDeseos, useQuitarDeseo } from '../../api/avisos';
import { useCarrito } from '../../carrito/carrito';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';
import { dia, dinero } from '../../ui/formato';

export function ListaDeseos() {
  const deseos = useDeseos();
  const quitar = useQuitarDeseo();
  const aviso = useCambiarAviso();
  const carrito = useCarrito();
  const [agregado, setAgregado] = useState<string | null>(null);

  if (deseos.isPending) return <Cargando tipo="libro" />;
  if (deseos.isError) return <Mensaje tipo="error">{deseos.error.message}</Mensaje>;
  const libros = deseos.data;
  const conDescuento = libros.filter((l) => l.precio_con_descuento !== null).length;

  // RF-12.3 Agregar al carrito (el descuento se elige al pagar, en la pantalla 04).
  function alCarrito(l: LibroDeseado) {
    if (l.precio_venta === null) return;
    carrito.agregar({ libro_id: l.libro_id, titulo: l.titulo, precio: l.precio_venta });
    setAgregado(l.titulo);
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Lista de deseos</h1>
          <p className="text-sm text-stone-600">
            {libros.length === 1 ? '1 libro guardado' : `${libros.length} libros guardados`}
            {conDescuento > 0 && ` · ${conDescuento} con descuento hoy`}
          </p>
        </div>
        {carrito.cantidad > 0 && (
          <Link to="/carrito" className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm hover:bg-stone-100">
            🛒 Ir al carrito ({carrito.cantidad})
          </Link>
        )}
      </header>

      {agregado && <Mensaje tipo="exito">Agregaste "{agregado}" al carrito.</Mensaje>}
      {quitar.isError && <Mensaje tipo="error">{quitar.error.message}</Mensaje>}
      {aviso.isError && <Mensaje tipo="error">{aviso.error.message}</Mensaje>}

      {libros.length === 0 ? (
        <Vacio emoji="♡" accion={<Link to="/" className="font-semibold text-dorado underline">Ver el catálogo</Link>}>
          Tu lista de deseos está más vacía que la biblioteca un viernes en la noche.
        </Vacio>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {libros.map((l) => {
            const agotado = l.unidades_disponibles === 0;
            return (
              <Tarjeta key={l.libro_id} className="flex flex-col">
                <div className="flex gap-3">
                  <Portada titulo={l.titulo} ruta={l.ruta_portada} className="h-24 w-16 shrink-0 text-sm" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <Link to={`/libros/${l.libro_id}`} className="line-clamp-2 font-medium leading-tight hover:underline">{l.titulo}</Link>
                    <p className="truncate text-sm text-stone-600">{l.autores ?? 'Autor desconocido'}</p>
                    {/* Precio y descuento vigente */}
                    {l.precio_con_descuento !== null ? (
                      <p className="text-sm">
                        <span className="font-semibold text-green-700">{dinero(l.precio_con_descuento)}</span>{' '}
                        <span className="text-stone-500 line-through">{dinero(l.precio_venta)}</span>
                      </p>
                    ) : (
                      <p className="text-sm font-semibold">{l.precio_venta === null ? 'Solo préstamo' : dinero(l.precio_venta)}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {l.descuento && <Etiqueta tono="exito">🏷️ {l.descuento}</Etiqueta>}
                      {agotado ? <Etiqueta tono="aviso">Agotado</Etiqueta> : <Etiqueta tono="neutro">{l.unidades_disponibles} disponibles</Etiqueta>}
                      {l.disponible_digital && <Etiqueta tono="info">Digital</Etiqueta>}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex-1 space-y-3 border-t border-stone-100 pt-3 text-sm">
                  {/* RF-12.2 Avisarme si baja de precio */}
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span>Avisarme si baja de precio</span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="h-4 w-4 accent-stone-900"
                      checked={l.avisar_descuento}
                      disabled={aviso.isPending}
                      onChange={(e) => aviso.mutate({ libroId: l.libro_id, avisar: e.target.checked })}
                    />
                  </label>
                  <p className="text-xs text-stone-500">Guardado el {dia(l.fecha_agregado)}</p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  {/* RF-12.3 Agregar al carrito */}
                  <Boton type="button" disabled={agotado || l.precio_venta === null} onClick={() => alCarrito(l)}>
                    Agregar al carrito
                  </Boton>
                  {/* RF-12.4 Quitar de la lista */}
                  <button
                    type="button"
                    className="text-sm text-red-700 underline disabled:opacity-50"
                    disabled={quitar.isPending}
                    onClick={() => quitar.mutate(l.libro_id)}
                  >
                    Quitar
                  </button>
                </div>
              </Tarjeta>
            );
          })}
        </div>
      )}
    </div>
  );
}
