// Pantalla 04 · Carrito y pago (Bloque 3)
// RF-04.1 Ver y editar · RF-04.2 Descuento · RF-04.3 Totales · RF-04.4 Forma de pago
// RF-04.5 Retiro en sucursal · RF-04.6 Pagar · RF-04.7 Validaciones
// Datos reales: GET /api/mi-cuenta/compra/opciones y POST /api/mi-cuenta/compras
// (dbo.sp_registrar_venta con canal L).
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { calcularTotales, useComprar, useOpcionesCompra } from '../../api/cuenta';
import { useCarrito } from '../../carrito/carrito';
import { MapPin, X } from 'lucide-react';
import { Boton } from '../../ui/Boton';
import { Cargando } from '../../ui/Cargando';
import { Vacio } from '../../ui/Vacio';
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
          <Link to="/" className="rounded-xl bg-boton px-4 py-2.5 text-sm font-semibold text-boton-texto">Seguir comprando</Link>
          <Link to="/perfil" className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium">Ver mis compras</Link>
        </div>
      </div>
    );
  }

  // RF-04.7 No se permite pagar con el carrito vacío.
  if (carrito.items.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Carrito</h1>
        <Vacio emoji="🛒">Tu carrito tiene eco. Llénalo desde el catálogo.</Vacio>
        <Link to="/" className="mx-auto block w-fit rounded-xl bg-boton px-4 py-2.5 text-sm font-semibold text-boton-texto">Ir al catálogo</Link>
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
          <p className="mt-1 text-sub">
            {carrito.cantidad} {carrito.cantidad === 1 ? 'libro esperando irse contigo' : 'libros esperando irse contigo'}
            {sucursal && ` · retiro en ${sucursal.nombre}`}
          </p>
        </div>
        <Link to="/" className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm">Seguir comprando</Link>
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
                      <Link to={`/libros/${i.libro_id}`} className="font-serif font-semibold hover:underline">{i.titulo}</Link>
                      <p className="text-sm text-stone-600">{dinero(i.precio)}</p>
                      {sucursal && i.cantidad > max && (
                        <p className="text-xs text-red-700">
                          {max === 0 ? 'Sin existencias en esta sucursal' : `Solo hay ${max} en esta sucursal`}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center rounded-xl border border-stone-300">
                      <button type="button" aria-label={`Quitar uno de ${i.titulo}`} className="px-2.5 py-1 disabled:opacity-40" disabled={i.cantidad <= 1} onClick={() => carrito.cambiarCantidad(i.libro_id, i.cantidad - 1)}>−</button>
                      <span className="w-6 text-center text-sm" aria-label="Cantidad">{i.cantidad}</span>
                      <button type="button" aria-label={`Agregar uno de ${i.titulo}`} className="px-2.5 py-1 disabled:opacity-40" disabled={!!sucursal && i.cantidad >= max} onClick={() => carrito.cambiarCantidad(i.libro_id, i.cantidad + 1)}>+</button>
                    </div>
                    <p className="hidden w-24 text-right text-sm font-medium sm:block">{dinero(i.precio * i.cantidad)}</p>
                    <button type="button" aria-label={`Quitar ${i.titulo} del carrito`} className="text-stone-400 hover:text-red-700" onClick={() => carrito.quitar(i.libro_id)}><X size={17} /></button>
                  </li>
                );
              })}
            </ul>
          </Tarjeta>

          {/* RF-04.5 Retiro en sucursal */}
          <Tarjeta titulo="Entrega">
            {opciones.isPending ? (
              <Cargando />
            ) : opciones.isError || !datos ? (
              <Mensaje tipo="error">{opciones.error?.message ?? 'No se pudieron cargar las sucursales'}</Mensaje>
            ) : (
              <div className="space-y-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-semibold text-etiqueta">Sucursal de retiro</span>
                  <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2" value={sucursalId ?? ''} onChange={(e) => setSucursalId(Number(e.target.value))}>
                    {datos.sucursales.map((s) => <option key={s.sucursal_id} value={s.sucursal_id}>{s.nombre}</option>)}
                  </select>
                </label>
                {sucursal && (
                  <p className="text-sm text-stone-600">
                    <MapPin size={14} className="mr-1 inline" />{sucursal.direccion} · listo en {sucursal.horas_para_retiro} horas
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
                <span className="mb-1.5 block font-semibold text-etiqueta">Descuento</span>
                <select className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2" value={descuentoId ?? ''} onChange={(e) => setDescuentoId(e.target.value ? Number(e.target.value) : null)}>
                  <option value="">Sin descuento</option>
                  {datos.descuentos.map((d) => (
                    <option key={d.descuento_id} value={d.descuento_id}>
                      {d.nombre} ({d.tipo_descuento === 'PORCENTAJE' ? `${d.valor}%` : dinero(d.valor)})
                    </option>
                  ))}
                </select>
                <span className="mt-1.5 block text-xs text-sub">Aquí salen los descuentos de tu tipo de cliente y de la categoría de tus libros. Cupones y promociones generales se aplican en caja.</span>
              </label>

              {/* RF-04.4 Forma de pago */}
              <fieldset className="space-y-1.5 text-sm">
                <legend className="mb-1.5 font-semibold text-etiqueta">Forma de pago</legend>
                {datos.formas_pago.map((f) => (
                  <label key={f.forma_pago_id} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 ${formaPagoId === f.forma_pago_id ? 'border-stone-900 bg-stone-50' : 'border-stone-200'}`}>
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
                <div className="flex items-baseline justify-between border-t border-borde pt-2"><dt className="font-semibold">Total</dt><dd className="font-serif text-2xl font-semibold text-titulo">{dinero(totales.total)}</dd></div>
              </dl>

              {/* RF-04.6 Pagar · RF-04.7 Validaciones */}
              {sinStock.length > 0 && <Mensaje tipo="error">Ajusta las cantidades: no hay existencias suficientes en la sucursal elegida.</Mensaje>}
              {comprar.isError && <Mensaje tipo="error">{comprar.error.message}</Mensaje>}
              <Boton className="h-12 w-full" disabled={!puedePagar} onClick={pagar}>
                {comprar.isPending ? 'Procesando pago…' : `Pagar ${dinero(totales.total)}`}
              </Boton>
            </div>
          )}
        </Tarjeta>
      </div>
    </div>
  );
}
