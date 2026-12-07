// RF-15.7 · Consultar una factura ya emitida: el cajero o el administrador
// escribe el número y ve el detalle de la venta, sus descuentos, impuestos y pagos.
import { useState } from 'react';
import { Search } from 'lucide-react';
import { useFacturaConsulta } from '../../api/caja';
import { Boton } from '../../ui/Boton';
import { Cargando } from '../../ui/Cargando';
import { Mensaje } from '../../ui/Mensaje';
import { dinero } from '../../ui/formato';

// Al imprimir solo sale la factura consultada
const estiloImpresion = `@media print {
  body * { visibility: hidden; }
  #factura-consulta, #factura-consulta * { visibility: visible; }
  #factura-consulta { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0; }
}`;

export function ConsultarFactura() {
  const [texto, setTexto] = useState('');
  const [numero, setNumero] = useState<number | null>(null);
  const factura = useFacturaConsulta(numero);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(texto.trim().replace(/^#/, ''));
    setNumero(Number.isInteger(n) && n > 0 ? n : null);
  }

  return (
    <div className="max-w-2xl space-y-4">
      <form onSubmit={buscar} className="flex flex-wrap items-end gap-2">
        <label className="block flex-1 text-sm">
          <span className="mb-1.5 block font-semibold text-etiqueta">Número de factura</span>
          <input
            inputMode="numeric"
            className="h-11 w-full rounded-xl border border-borde bg-campo px-3"
            placeholder="Ejemplo: 125"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>
        <Boton type="submit" disabled={!texto.trim()}>
          <Search size={16} /> Buscar
        </Boton>
      </form>

      {numero === null && texto.trim() !== '' && factura.fetchStatus === 'idle' && !factura.data && (
        <p className="text-sm text-sub">Escribe solo el número de la factura.</p>
      )}
      {factura.isFetching && <Cargando />}
      {factura.isError && <Mensaje tipo="error">{factura.error.message}</Mensaje>}

      {factura.data && !factura.isFetching && (() => {
        const f = factura.data;
        const cuando = new Date(f.fecha);
        return (
          <>
            <style>{estiloImpresion}</style>
            <article id="factura-consulta" className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 text-sm">
              <header className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold">Mucho Texto</p>
                  <p className="text-stone-500">Venta {f.canal === 'EN LÍNEA' ? 'en línea' : 'en tienda'}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">Factura N.º {f.factura_id}</p>
                  <p className="text-stone-500">
                    {cuando.toLocaleDateString('es-HN')} {cuando.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </header>

              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                <p><span className="text-stone-500">Cliente: </span>{f.cliente_id ? `${f.cliente} (#${f.cliente_id})` : f.cliente}</p>
                <p className="sm:text-right"><span className="text-stone-500">Atendió: </span>{f.empleado}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[28rem] text-left">
                  <thead className="border-b border-stone-200 text-xs text-stone-500">
                    <tr>
                      <th className="py-1 font-medium">Libro</th>
                      <th className="py-1 text-right font-medium">Cant.</th>
                      <th className="py-1 text-right font-medium">Precio</th>
                      <th className="py-1 text-right font-medium">Desc.</th>
                      <th className="py-1 text-right font-medium">Imp.</th>
                      <th className="py-1 text-right font-medium">Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {f.lineas.map((l, i) => (
                      <tr key={i}>
                        <td className="py-1 pr-2">{l.libro}</td>
                        <td className="py-1 text-right">{l.cantidad}</td>
                        <td className="py-1 text-right">{dinero(l.precio)}</td>
                        <td className="py-1 text-right">{l.descuento > 0 ? `− ${dinero(l.descuento)}` : '—'}</td>
                        <td className="py-1 text-right">{dinero(l.impuesto)}</td>
                        <td className="py-1 text-right">{dinero(l.importe)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <dl className="ml-auto max-w-xs space-y-1">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{dinero(f.subtotal)}</dd></div>
                {f.descuento_total > 0 && <div className="flex justify-between"><dt>Descuentos</dt><dd>− {dinero(f.descuento_total)}</dd></div>}
                <div className="flex justify-between"><dt>Impuestos</dt><dd>{dinero(f.impuesto_total)}</dd></div>
                <div className="flex justify-between border-t border-stone-200 pt-1 text-base font-semibold"><dt>Total</dt><dd>{dinero(f.total)}</dd></div>
              </dl>

              <div className="border-t border-stone-200 pt-2">
                <p className="mb-1 text-xs text-stone-500">Pagos · {f.estado_pago.toLowerCase()}</p>
                {f.pagos.length === 0 ? (
                  <p className="text-stone-500">Sin pagos registrados.</p>
                ) : (
                  <ul className="space-y-0.5">
                    {f.pagos.map((p, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{p.forma}{p.referencia ? ` · Ref. ${p.referencia}` : ''}</span>
                        <span>{dinero(p.monto)}</span>
                      </li>
                    ))}
                    {f.saldo_pendiente > 0 && (
                      <li className="flex justify-between text-red-700"><span>Saldo pendiente</span><span>{dinero(f.saldo_pendiente)}</span></li>
                    )}
                  </ul>
                )}
              </div>
            </article>

            <Boton type="button" onClick={() => window.print()}>Imprimir factura</Boton>
          </>
        );
      })()}
    </div>
  );
}
