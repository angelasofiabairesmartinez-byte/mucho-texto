// RF-15.5 · Factura que se muestra después de cobrar (se puede imprimir).
import type { ClienteCaja, VentaCobrada } from '@muchotexto/shared';
import { useSesion } from '../../auth/sesion';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { dinero } from '../../ui/formato';

export type DatosFactura = {
  resultado: VentaCobrada;
  fecha: string;
  sucursal: string;
  cliente: ClienteCaja | null;
  lineas: { titulo: string; cantidad: number; precio: number; descuento: number; impuesto: number; importe: number }[];
  pagos: { forma: string; monto: number; referencia: string | null }[];
  cambio: number | null;
};

// Al imprimir solo sale la factura (sin el menú ni los botones), sin tocar el Layout
const estiloImpresion = `@media print {
  body * { visibility: hidden; }
  #factura-caja, #factura-caja * { visibility: visible; }
  #factura-caja { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0; }
}`;

export function Factura({ datos, onNuevaVenta }: { datos: DatosFactura; onNuevaVenta: () => void }) {
  const sesion = useSesion();
  const { resultado, cliente } = datos;
  const cuando = new Date(datos.fecha);

  return (
    <div className="max-w-2xl space-y-4">
      <style>{estiloImpresion}</style>
      <Mensaje tipo="exito">Venta cobrada. Factura N.º {resultado.factura_id}.</Mensaje>

      <article id="factura-caja" className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 text-sm">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-lg font-semibold">Mucho Texto</p>
            <p className="text-stone-500">{datos.sucursal}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold">Factura N.º {resultado.factura_id}</p>
            <p className="text-stone-500">
              {cuando.toLocaleDateString('es-HN')} {cuando.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          <p><span className="text-stone-500">Cliente: </span>{cliente ? `${cliente.nombre} (#${cliente.cliente_id})` : 'Consumidor final'}</p>
          <p className="sm:text-right"><span className="text-stone-500">Atendió: </span>{sesion.nombre || 'Cajero'}</p>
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
              {datos.lineas.map((l) => (
                <tr key={l.titulo}>
                  <td className="py-1 pr-2">{l.titulo}</td>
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

        {/* Los totales que devolvió el SP (mandan sobre lo calculado en pantalla) */}
        <dl className="ml-auto max-w-xs space-y-1">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{dinero(resultado.subtotal)}</dd></div>
          {resultado.descuento_total > 0 && <div className="flex justify-between"><dt>Descuentos</dt><dd>− {dinero(resultado.descuento_total)}</dd></div>}
          <div className="flex justify-between"><dt>Impuestos</dt><dd>{dinero(resultado.impuesto_total)}</dd></div>
          <div className="flex justify-between border-t border-stone-200 pt-1 text-base font-semibold"><dt>Total</dt><dd>{dinero(resultado.total)}</dd></div>
        </dl>

        <div className="border-t border-stone-200 pt-2">
          <p className="mb-1 text-xs text-stone-500">Pagos</p>
          <ul className="space-y-0.5">
            {datos.pagos.map((p) => (
              <li key={p.forma} className="flex justify-between">
                <span>{p.forma}{p.referencia ? ` · Ref. ${p.referencia}` : ''}</span>
                <span>{dinero(p.monto)}</span>
              </li>
            ))}
            {datos.cambio !== null && (
              <li className="flex justify-between text-stone-500"><span>Cambio</span><span>{dinero(datos.cambio)}</span></li>
            )}
          </ul>
        </div>

        <p className="text-center text-xs text-stone-400">¡Gracias por su compra!</p>
      </article>

      <div className="flex flex-wrap gap-2">
        <Boton type="button" onClick={() => window.print()}>Imprimir factura</Boton>
        <Boton type="button" onClick={onNuevaVenta} className="border border-stone-300 bg-white !text-stone-900 hover:bg-stone-100">
          Nueva venta
        </Boton>
      </div>
    </div>
  );
}
