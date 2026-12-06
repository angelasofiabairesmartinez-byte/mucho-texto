// RF-19.4 Compras recientes: lista con filtros y el detalle de la compra elegida.
import { useEffect, useRef, useState } from 'react';
import type { FiltrosCompras } from '@muchotexto/shared';
import { useCompraDetalle, useCompras, useProveedores } from '../../api/comprasProveedores';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';

const selector = 'rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm';
const sinFiltros: FiltrosCompras = { proveedor_id: null, texto: '' };

export function ComprasRecientes({ abrirCompra }: { abrirCompra?: number }) {
  const [filtros, setFiltros] = useState(sinFiltros);
  const [elegida, setElegida] = useState<number | null>(abrirCompra ?? null);
  const proveedores = useProveedores();
  const compras = useCompras(filtros);
  const detalle = useCompraDetalle(elegida);
  const hayFiltros = JSON.stringify(filtros) !== JSON.stringify(sinFiltros);

  // En el teléfono el detalle queda abajo de la lista: se baja hasta él al elegir una compra
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (elegida !== null && window.innerWidth < 1024) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [elegida]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4">
        <Tarjeta titulo="Buscar compras">
          <div className="grid gap-2 sm:grid-cols-2">
            <select aria-label="Proveedor" className={selector} value={filtros.proveedor_id ?? ''} onChange={(e) => setFiltros((f) => ({ ...f, proveedor_id: Number(e.target.value) || null }))}>
              <option value="">Todos los proveedores</option>
              {proveedores.data?.map((p) => <option key={p.proveedor_id} value={p.proveedor_id}>{p.nombre}</option>)}
            </select>
            <input type="search" aria-label="Factura o número de compra" className={selector} value={filtros.texto} onChange={(e) => setFiltros((f) => ({ ...f, texto: e.target.value }))} placeholder="Factura o n.º de compra" />
          </div>
        </Tarjeta>

        <Tarjeta
          titulo={compras.data ? `${compras.data.length} ${compras.data.length === 1 ? 'compra' : 'compras'}` : 'Compras'}
          accion={hayFiltros && <button type="button" className="text-sm underline" onClick={() => setFiltros(sinFiltros)}>Quitar filtros</button>}
        >
          {compras.isPending && <Cargando />}
          {compras.isError && <Mensaje tipo="error">{compras.error.message}</Mensaje>}
          {compras.data?.length === 0 && <Vacio emoji="🧾">Con tantos filtros no sobrevivió ninguna compra.</Vacio>}
          {!!compras.data?.length && (
            <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
              {compras.data.map((c) => (
                <li key={c.compra_proveedor_id}>
                  <button
                    type="button"
                    onClick={() => setElegida(c.compra_proveedor_id)}
                    aria-current={elegida === c.compra_proveedor_id}
                    className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${elegida === c.compra_proveedor_id ? 'bg-stone-100' : 'hover:bg-stone-50'}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{c.proveedor}</p>
                      <p className="truncate text-xs text-stone-500">
                        #{c.compra_proveedor_id} · {fecha(c.fecha_compra)} · {c.numero_factura ?? 'Sin factura'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold">{dinero(c.total)}</p>
                      <p className="text-xs text-stone-500">{c.unidades} unid.</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      <div ref={panel} className="scroll-mt-4">
        {elegida === null ? (
          <Mensaje>Elige una compra de la lista para ver sus libros, cantidades y costos.</Mensaje>
        ) : detalle.isPending ? (
          <Cargando />
        ) : detalle.isError ? (
          <Mensaje tipo="error">{detalle.error.message}</Mensaje>
        ) : (
          <Tarjeta titulo={`Compra #${detalle.data.compra_proveedor_id}`} accion={<button type="button" className="text-sm underline" onClick={() => setElegida(null)}>Cerrar</button>}>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div><dt className="text-stone-500">Proveedor</dt><dd className="font-medium">{detalle.data.proveedor}</dd></div>
              <div><dt className="text-stone-500">Fecha</dt><dd>{fecha(detalle.data.fecha_compra)}</dd></div>
              <div><dt className="text-stone-500">Factura</dt><dd>{detalle.data.numero_factura ?? '—'}</dd></div>
              <div><dt className="text-stone-500">Registró</dt><dd>{detalle.data.empleado}</dd></div>
            </dl>
            <div className="mt-4">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-stone-500">
                  <tr>
                    <th className="pb-2 font-medium">Libro</th>
                    <th className="pb-2 text-right font-medium">Cant.</th>
                    <th className="pb-2 text-right font-medium">Costo</th>
                    <th className="pb-2 text-right font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {detalle.data.lineas.map((l) => (
                    <tr key={l.libro_id}>
                      <td className="py-2 pr-2">{l.titulo} <span className="text-xs text-stone-500">#{l.libro_id}</span></td>
                      <td className="py-2 text-right">{l.cantidad}</td>
                      <td className="py-2 text-right">{dinero(l.costo_unitario)}</td>
                      <td className="py-2 text-right">{dinero(l.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-stone-200 font-semibold">
                    <td className="pt-2">Total</td>
                    <td className="pt-2 text-right">{detalle.data.unidades}</td>
                    <td />
                    <td className="pt-2 text-right">{dinero(detalle.data.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Tarjeta>
        )}
      </div>
    </div>
  );
}
