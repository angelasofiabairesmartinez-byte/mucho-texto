// Pantalla 04 · Carrito y pago (Bloque 3)
// RF-04.1 Ver y editar · RF-04.2 Descuento · RF-04.3 Totales · RF-04.4 Forma de pago
// RF-04.5 Retiro en sucursal · RF-04.6 Pagar · RF-04.7 Validaciones
// MOCK: opciones y pago con datos de prueba hasta que Bloque 2 publique
// /api/mi-cuenta/compra/opciones y POST /api/mi-cuenta/compras (contrato en packages/shared/src/cuenta.ts).
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { calcularTotales, useComprar, useOpcionesCompra } from '../../api/cuenta';
import { useCarrito } from '../../carrito/carrito';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero } from '../../ui/formato';

export function Carrito() {
  const carrito = useCarrito();
  const opciones = useOpcionesCompra(carrito.items.map((i) => i.libro_id));
  const comprar = useComprar();
  const [descuentoId, setDescuentoId] = useState<number | null>(null);
  const [formaPagoId, setFormaPagoId] = useState<number | null>(null);
  const [sucursalId, setSucursalId] = useState<number | null>(null);

  const datos = opciones.data;
  // Valores iniciales cuando llegan las opciones: primera sucursal y forma de pago.
  useEffect(() => {
    if (!datos) return;
    setSucursalId((s) => s ?? datos.sucursales[0]?.sucursal_id ?? null);
    setFormaPagoId((f) => f ?? datos.formas_pago[0]?.forma_pago_id ?? null);
    setDescuentoId((d) => (d !== null && !datos.descuentos.some((x) => x.descuento_id === d) ? null : d));
  }, [datos]);

  if (comprar.isSuccess) {
    const f = comprar.data;
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Mensaje tipo="exito">
          ¡Compra realizada! Factura N.º {f.factura_id} por {dinero(f.total)}.
        </Mensaje>
        <Tarjeta titulo="Retiro en sucursal">
          <p className="text-sm text-stone-700">
            Presenta tu credencial QR en {datos?.sucursales.find((s) => s.sucursal_id === sucursalId)?.nombre ?? 'la sucursal'} para retirar tus libros.
          </p>
        </Tarjeta>
        <div className="flex gap-2">
          <Link to="/" className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">Seguir comprando</Link>
          <Link to="/perfil" className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium">Ver mis compras</Link>
        </div>
      </div>
    );
  }

  // RF-04.7 No se permite pagar con el carrito vacío.
  if (carrito.items.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Carrito</h1>
        <Mensaje>Tu carrito está vacío. Agrega libros desde el catálogo.</Mensaje>
        <Link to="/" className="inline-block rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white">Ir al catálogo</Link>
      </div>
    );
  }

  const sucursal = datos?.sucursales.find((s) => s.sucursal_id === sucursalId) ?? null;
  const descuento = datos?.descuentos.find((d) => d.descuento_id === descuentoId) ?? null;
  const totales = calcularTotales(carrito.items, descuento, datos?.impuesto.porcentaje ?? 15);
  const stock = (libroId: number) => sucursal?.existencias.find((e) => e.libro_id === libroId)?.unidades ?? 0;
  const sinStock = carrito.items.filter((i) => i.cantidad > stock(i.libro_id));
  const puedePagar = !!datos && !!sucursal && formaPagoId !== null && sinStock.length === 0 && !comprar.isPending;

  function pagar() {
    if (!puedePagar || !sucursal || formaPagoId === null) return;
    comprar.mutate(
      {
        sucursalId: sucursal.sucursal_id,
        formaPagoId,
        descuentoId,
        items: carrito.items.map((i) => ({ libroId: i.libro_id, cantidad: i.cantidad })),
        totales,
      },
      { onSuccess: () => carrito.vaciar() },
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Carrito</h1>
          <p className="text-sm text-stone-600">
            {carrito.cantidad} {carrito.cantidad === 1 ? 'libro' : 'libros'}
            {sucursal && ` · retiro en ${sucursal.nombre}`}
          </p>
        </div>
        <Link to="/" className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm">Seguir comprando</Link>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          {/* RF-04.1 Ver y editar el carrito */}
          <Tarjeta>
            <ul className="divide-y divide-stone-100">
              {carrito.items.map((i) => {
                const max = stock(i.libro_id);
                return (
                  <li key={i.libro_id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Portada titulo={i.titulo} className="h-16 w-11 shrink-0 text-xs" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/libros/${i.libro_id}`} className="font-medium hover:underline">{i.titulo}</Link>
                      <p className="text-sm text-stone-600">{dinero(i.precio)}</p>
                      {sucursal && i.cantidad > max && (
                        <p className="text-xs text-red-700">
                          {max === 0 ? 'Sin existencias en esta sucursal' : `Solo hay ${max} en esta sucursal`}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center rounded-md border border-stone-300">
                      <button type="button" aria-label={`Quitar uno de ${i.titulo}`} className="px-2.5 py-1 disabled:opacity-40" disabled={i.cantidad <= 1} onClick={() => carrito.cambiarCantidad(i.libro_id, i.cantidad - 1)}>−</button>
                      <span className="w-6 text-center text-sm" aria-label="Cantidad">{i.cantidad}</span>
                      <button type="button" aria-label={`Agregar uno de ${i.titulo}`} className="px-2.5 py-1 disabled:opacity-40" disabled={!!sucursal && i.cantidad >= max} onClick={() => carrito.cambiarCantidad(i.libro_id, i.cantidad + 1)}>+</button>
                    </div>
                    <p className="hidden w-24 text-right text-sm font-medium sm:block">{dinero(i.precio * i.cantidad)}</p>
                    <button type="button" aria-label={`Quitar ${i.titulo} del carrito`} className="text-stone-400 hover:text-red-700" onClick={() => carrito.quitar(i.libro_id)}>✕</button>
                  </li>
                );
              })}
            </ul>
          </Tarjeta>

          {/* RF-04.5 Retiro en sucursal */}
          <Tarjeta titulo="Entrega">
            {opciones.isPending ? (
              <p className="text-sm text-stone-500">Cargando sucursales…</p>
            ) : opciones.isError || !datos ? (
              <Mensaje tipo="error">{opciones.error?.message ?? 'No se pudieron cargar las sucursales'}</Mensaje>
            ) : (
              <div className="space-y-2">
                <label className="block text-sm">
                  <span className="mb-1 block text-stone-600">Sucursal de retiro</span>
                  <select className="w-full rounded-md border border-stone-300 bg-white px-3 py-2" value={sucursalId ?? ''} onChange={(e) => setSucursalId(Number(e.target.value))}>
                    {datos.sucursales.map((s) => <option key={s.sucursal_id} value={s.sucursal_id}>{s.nombre}</option>)}
                  </select>
                </label>
                {sucursal && (
                  <p className="text-sm text-stone-600">
                    📍 {sucursal.direccion} · listo en {sucursal.horas_para_retiro} horas
                  </p>
                )}
              </div>
            )}
          </Tarjeta>
        </div>

        <Tarjeta titulo="Resumen" className="h-fit lg:sticky lg:top-4">
          {datos && (
            <div className="space-y-4">
              {/* RF-04.2 Aplicar descuento */}
              <label className="block text-sm">
                <span className="mb-1 block text-stone-600">Descuento</span>
                <select className="w-full rounded-md border border-stone-300 bg-white px-3 py-2" value={descuentoId ?? ''} onChange={(e) => setDescuentoId(e.target.value ? Number(e.target.value) : null)}>
                  <option value="">Sin descuento</option>
                  {datos.descuentos.map((d) => (
                    <option key={d.descuento_id} value={d.descuento_id}>
                      {d.nombre} ({d.tipo_descuento === 'PORCENTAJE' ? `${d.valor}%` : dinero(d.valor)})
                    </option>
                  ))}
                </select>
              </label>

              {/* RF-04.4 Forma de pago */}
              <fieldset className="space-y-1.5 text-sm">
                <legend className="mb-1 text-stone-600">Forma de pago</legend>
                {datos.formas_pago.map((f) => (
                  <label key={f.forma_pago_id} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 ${formaPagoId === f.forma_pago_id ? 'border-stone-900 bg-stone-50' : 'border-stone-200'}`}>
                    <input type="radio" name="forma-pago" checked={formaPagoId === f.forma_pago_id} onChange={() => setFormaPagoId(f.forma_pago_id)} />
                    {f.nombre}
                  </label>
                ))}
              </fieldset>

              {/* RF-04.3 Calcular totales */}
              <dl className="space-y-1 border-t border-stone-100 pt-3 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{dinero(totales.subtotal)}</dd></div>
                {totales.descuento > 0 && (
                  <div className="flex justify-between text-green-700"><dt>{descuento?.nombre}</dt><dd>− {dinero(totales.descuento)}</dd></div>
                )}
                <div className="flex justify-between"><dt>{datos.impuesto.nombre}</dt><dd>{dinero(totales.impuesto)}</dd></div>
                <div className="flex justify-between pt-1 text-base font-semibold"><dt>Total</dt><dd>{dinero(totales.total)}</dd></div>
              </dl>

              {/* RF-04.6 Pagar · RF-04.7 Validaciones */}
              {sinStock.length > 0 && <Mensaje tipo="error">Ajusta las cantidades: no hay existencias suficientes en la sucursal elegida.</Mensaje>}
              {comprar.isError && <Mensaje tipo="error">{comprar.error.message}</Mensaje>}
              <Boton className="w-full" disabled={!puedePagar} onClick={pagar}>
                {comprar.isPending ? 'Procesando pago…' : `Pagar ${dinero(totales.total)}`}
              </Boton>
            </div>
          )}
        </Tarjeta>
      </div>
    </div>
  );
}
