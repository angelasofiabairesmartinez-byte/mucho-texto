// Pestaña "Venta" · RF-15.1 Agregar libros · RF-15.2 Cliente de la venta
// RF-15.3 Descuentos e impuestos · RF-15.4 Formas de pago · RF-15.5 Cobrar y emitir factura
// Antes de cobrar, la venta se revisa con el MISMO esquema Zod que valida la API (packages/shared).
import { useCallback, useEffect, useState } from 'react';
import { CobrarVenta, type ClienteCaja, type LibroCaja, type OpcionesCaja } from '@muchotexto/shared';
import { calcularLinea, descuentosPara, useCobrarVenta, useLibrosCaja } from '../../api/caja';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero } from '../../ui/formato';
import { ElegirCliente } from './ElegirCliente';
import { Factura, type DatosFactura } from './Factura';

type Linea = { libro: LibroCaja; cantidad: number; descuentoId: number | null; impuestoId: number };
type Pago = { clave: number; formaPagoId: number; monto: string; referencia: string };

const EFECTIVO = 1;
const redondear = (n: number) => Math.round(n * 100) / 100;
const numero = (texto: string) => (texto.trim() === '' ? 0 : Number(texto));
let siguienteClave = 1;
const pagoNuevo = (formaPagoId: number): Pago => ({ clave: siguienteClave++, formaPagoId, monto: '', referencia: '' });

const select = 'w-full rounded-xl border border-stone-300 bg-white px-2 py-1.5 text-sm';

export function Venta({ opciones, onCobrarMultas }: { opciones: OpcionesCaja; onCobrarMultas: (clienteId: number) => void }) {
  const [cliente, setCliente] = useState<ClienteCaja | null>(null);
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [pagos, setPagos] = useState<Pago[]>(() => [pagoNuevo(EFECTIVO)]);
  const [recibido, setRecibido] = useState('');
  const [buscar, setBuscar] = useState('');
  const [aviso, setAviso] = useState<string | null>(null); // del pago
  const [avisoLibros, setAvisoLibros] = useState<string | null>(null);
  const [factura, setFactura] = useState<DatosFactura | null>(null);

  const encontrados = useLibrosCaja(buscar);
  const cobrar = useCobrarVenta();
  const alCliente = useCallback((c: ClienteCaja | null) => setCliente(c), []);

  // RF-15.3 · Si cambia el cliente, se quitan los descuentos que ya no le tocan
  useEffect(() => {
    setLineas((ls) =>
      ls.map((l) =>
        l.descuentoId !== null && !descuentosPara(opciones, l.libro, cliente).some((d) => d.descuento_id === l.descuentoId)
          ? { ...l, descuentoId: null }
          : l,
      ),
    );
  }, [cliente, opciones]);

  // ---------- Cálculos (igual que dbo.sp_registrar_venta) ----------
  const calculadas = lineas.map((l) => {
    const descuento = opciones.descuentos.find((d) => d.descuento_id === l.descuentoId) ?? null;
    const impuesto = opciones.impuestos.find((i) => i.impuesto_id === l.impuestoId);
    return { ...l, ...calcularLinea(l.libro.precio_venta ?? 0, l.cantidad, descuento, impuesto?.porcentaje ?? 0) };
  });
  const subtotal = redondear(calculadas.reduce((s, l) => s + l.bruto, 0));
  const descuentoTotal = redondear(calculadas.reduce((s, l) => s + l.descuento, 0));
  const impuestoTotal = redondear(calculadas.reduce((s, l) => s + l.impuesto, 0));
  const total = redondear(subtotal - descuentoTotal + impuestoTotal);

  const pagado = redondear(pagos.reduce((s, p) => s + numero(p.monto), 0));
  const falta = redondear(total - pagado);
  const enEfectivo = redondear(pagos.filter((p) => p.formaPagoId === EFECTIVO).reduce((s, p) => s + numero(p.monto), 0));
  const cambio = recibido.trim() === '' ? null : redondear(numero(recibido) - enEfectivo);

  // ---------- RF-15.1 Agregar libros ----------
  function agregar(libro: LibroCaja) {
    setAvisoLibros(null);
    cobrar.reset();
    if (libro.precio_venta === null) return setAvisoLibros(`"${libro.titulo}" no tiene precio de venta. Pide que lo registren en Inventario.`);
    const actual = lineas.find((l) => l.libro.libro_id === libro.libro_id);
    const cantidad = (actual?.cantidad ?? 0) + 1;
    if (cantidad > libro.existencias)
      return setAvisoLibros(libro.existencias === 0 ? `"${libro.titulo}" está agotado en esta sucursal.` : `Solo hay ${libro.existencias} de "${libro.titulo}" en esta sucursal.`);
    setLineas((ls) =>
      actual
        ? ls.map((l) => (l.libro.libro_id === libro.libro_id ? { ...l, cantidad } : l))
        : [...ls, { libro, cantidad: 1, descuentoId: null, impuestoId: opciones.impuesto_predeterminado_id }],
    );
    setBuscar('');
  }

  function cambiarLinea(libroId: number, cambios: Partial<Linea>) {
    cobrar.reset();
    setLineas((ls) => ls.map((l) => (l.libro.libro_id === libroId ? { ...l, ...cambios } : l)));
  }

  function cambiarCantidad(l: Linea, cantidad: number) {
    if (cantidad < 1) return;
    if (cantidad > l.libro.existencias) return setAvisoLibros(`Solo hay ${l.libro.existencias} de "${l.libro.titulo}" en esta sucursal.`);
    setAvisoLibros(null);
    cambiarLinea(l.libro.libro_id, { cantidad });
  }

  // ---------- RF-15.4 Formas de pago ----------
  const formasLibres = opciones.formas_pago.filter((f) => !pagos.some((p) => p.formaPagoId === f.forma_pago_id));
  const cambiarPago = (clave: number, cambios: Partial<Pago>) => {
    setAviso(null);
    setPagos((ps) => ps.map((p) => (p.clave === clave ? { ...p, ...cambios } : p)));
  };
  const nombreForma = (id: number) => opciones.formas_pago.find((f) => f.forma_pago_id === id)?.nombre ?? '';

  function empezarDeNuevo() {
    setLineas([]);
    setPagos([pagoNuevo(EFECTIVO)]);
    setRecibido('');
    setBuscar('');
    setAviso(null);
    setAvisoLibros(null);
    setFactura(null);
    cobrar.reset();
  }

  // ---------- RF-15.5 Cobrar y emitir factura ----------
  function enviar() {
    setAviso(null);
    if (falta !== 0) return setAviso(falta > 0 ? `Faltan ${dinero(falta)} por cobrar.` : `Los pagos se pasan por ${dinero(-falta)}. Corrige los montos.`);
    if (cambio !== null && cambio < 0) return setAviso(`El efectivo recibido no alcanza: faltan ${dinero(-cambio)}.`);

    const venta = CobrarVenta.safeParse({
      sucursalId: opciones.sucursal.sucursal_id,
      clienteId: cliente?.cliente_id ?? null,
      canal: 'T',
      detalle: lineas.map((l) => ({ libroId: l.libro.libro_id, cantidad: l.cantidad, descuentoId: l.descuentoId, impuestoId: l.impuestoId })),
      pagos: pagos
        .filter((p) => numero(p.monto) > 0)
        .map((p) => ({ formaPagoId: p.formaPagoId, monto: numero(p.monto), referencia: p.referencia.trim() || null })),
    });
    if (!venta.success) return setAviso(venta.error.issues[0]?.message ?? 'Revisa los datos de la venta.');

    cobrar.mutate(venta.data, {
      onSuccess: (resultado) =>
        setFactura({
          resultado,
          fecha: new Date().toISOString(),
          sucursal: opciones.sucursal.nombre,
          cliente,
          lineas: calculadas.map((l) => ({
            titulo: l.libro.titulo,
            cantidad: l.cantidad,
            precio: l.libro.precio_venta ?? 0,
            descuento: l.descuento,
            impuesto: l.impuesto,
            importe: l.importe,
          })),
          pagos: venta.data.pagos.map((p) => ({ forma: nombreForma(p.formaPagoId), monto: p.monto, referencia: p.referencia ?? null })),
          cambio: cambio && cambio > 0 ? cambio : null,
        }),
    });
  }

  if (factura) return <Factura datos={factura} onNuevaVenta={empezarDeNuevo} />;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4">
        {/* RF-15.2 Cliente de la venta */}
        <Tarjeta titulo="1. Cliente (opcional)">
          <ElegirCliente opcional onCliente={alCliente} />
          {cliente && cliente.multas_pendientes > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <span>Tiene multas pendientes por {dinero(cliente.multas_pendientes)}.</span>
              <button type="button" onClick={() => onCobrarMultas(cliente.cliente_id)} className="font-medium underline">
                Cobrar multas
              </button>
            </div>
          )}
        </Tarjeta>

        {/* RF-15.1 Agregar libros */}
        <Tarjeta titulo="2. Libros">
          <label className="sr-only" htmlFor="buscar-libro">Buscar libro</label>
          <input
            id="buscar-libro"
            value={buscar}
            onChange={(e) => {
              setBuscar(e.target.value);
              setAvisoLibros(null);
            }}
            placeholder="Busca por título, ISBN o número de libro"
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          />
          {avisoLibros && <div className="mt-2"><Mensaje tipo="error">{avisoLibros}</Mensaje></div>}
          {buscar.trim().length >= 2 && (
            <div className="mt-2 rounded-xl border border-stone-200">
              {encontrados.isPending ? (
                <p className="px-3 py-2 text-sm text-stone-500">Buscando…</p>
              ) : encontrados.isError ? (
                <p className="px-3 py-2 text-sm text-red-700">{encontrados.error.message}</p>
              ) : encontrados.data.length === 0 ? (
                <p className="px-3 py-2 text-sm text-stone-500">No hay libros con "{buscar}".</p>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {encontrados.data.map((l) => (
                    <li key={l.libro_id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{l.titulo}</p>
                        <p className="text-xs text-stone-500">
                          {l.isbn ?? 'Sin ISBN'} · {l.categoria ?? 'Sin categoría'} ·{' '}
                          <span className={l.existencias === 0 ? 'text-red-700' : l.existencias <= 3 ? 'text-amber-700' : ''}>
                            {l.existencias === 0 ? 'Agotado' : `${l.existencias} en sucursal`}
                          </span>
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sm">{l.precio_venta === null ? 'Sin precio' : dinero(l.precio_venta)}</span>
                        <Boton type="button" onClick={() => agregar(l)} disabled={l.existencias === 0 || l.precio_venta === null} className="px-3 py-1">
                          Agregar
                        </Boton>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* La venta: una fila por libro con su cantidad, descuento e impuesto (RF-15.3) */}
          {lineas.length === 0 ? (
            <Vacio emoji="🛒">La caja espera su primer libro con mucha ilusión.</Vacio>
          ) : (
            <ul className="mt-3 space-y-2">
              {calculadas.map((l) => (
                <li key={l.libro.libro_id} className="space-y-2 rounded-xl border border-stone-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{l.libro.titulo}</p>
                      <p className="text-xs text-stone-500">{dinero(l.libro.precio_venta)} c/u</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLineas((ls) => ls.filter((x) => x.libro.libro_id !== l.libro.libro_id))}
                      className="text-sm text-red-700 hover:underline"
                    >
                      Quitar
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
                    <div>
                      <span className="mb-1 block text-xs text-stone-500">Cantidad</span>
                      <div className="inline-flex items-center rounded-xl border border-stone-300">
                        <button type="button" aria-label="Uno menos" onClick={() => cambiarCantidad(l, l.cantidad - 1)} className="px-2 py-1">−</button>
                        <span className="w-8 text-center text-sm">{l.cantidad}</span>
                        <button type="button" aria-label="Uno más" onClick={() => cambiarCantidad(l, l.cantidad + 1)} className="px-2 py-1">+</button>
                      </div>
                    </div>
                    <label className="block">
                      <span className="mb-1 block text-xs text-stone-500">Descuento</span>
                      <select
                        className={select}
                        value={l.descuentoId ?? ''}
                        onChange={(e) => cambiarLinea(l.libro.libro_id, { descuentoId: e.target.value ? Number(e.target.value) : null })}
                      >
                        <option value="">Sin descuento</option>
                        {descuentosPara(opciones, l.libro, cliente).map((d) => (
                          <option key={d.descuento_id} value={d.descuento_id}>
                            {d.nombre} ({d.tipo_descuento === 'PORCENTAJE' ? `${d.valor}%` : `${dinero(d.valor)} c/u`})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs text-stone-500">Impuesto</span>
                      <select className={select} value={l.impuestoId} onChange={(e) => cambiarLinea(l.libro.libro_id, { impuestoId: Number(e.target.value) })}>
                        {opciones.impuestos.map((i) => (
                          <option key={i.impuesto_id} value={i.impuesto_id}>{i.nombre}</option>
                        ))}
                      </select>
                    </label>
                    <p className="col-span-2 text-right font-medium sm:col-span-1">{dinero(l.importe)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      {/* Resumen y pago: en escritorio queda a la derecha y se queda fijo al bajar */}
      <div className="space-y-4 lg:sticky lg:top-4">
        <Tarjeta titulo="3. Total">
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{dinero(subtotal)}</dd></div>
            {descuentoTotal > 0 && (
              <div className="flex justify-between text-green-700"><dt>Descuentos</dt><dd>− {dinero(descuentoTotal)}</dd></div>
            )}
            <div className="flex justify-between"><dt>Impuestos</dt><dd>{dinero(impuestoTotal)}</dd></div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-lg font-semibold"><dt>Total</dt><dd>{dinero(total)}</dd></div>
          </dl>
        </Tarjeta>

        {/* RF-15.4 Formas de pago (se puede combinar, sin repetir) */}
        <Tarjeta titulo="4. Pago">
          <div className="space-y-3">
            {pagos.map((p) => (
              <div key={p.clave} className="space-y-2 rounded-xl border border-stone-200 p-3">
                <div className="flex gap-2">
                  <select
                    aria-label="Forma de pago"
                    className={select}
                    value={p.formaPagoId}
                    onChange={(e) => cambiarPago(p.clave, { formaPagoId: Number(e.target.value) })}
                  >
                    {opciones.formas_pago
                      .filter((f) => f.forma_pago_id === p.formaPagoId || formasLibres.includes(f))
                      .map((f) => (
                        <option key={f.forma_pago_id} value={f.forma_pago_id}>{f.nombre}</option>
                      ))}
                  </select>
                  {pagos.length > 1 && (
                    <button type="button" onClick={() => setPagos((ps) => ps.filter((x) => x.clave !== p.clave))} className="px-2 text-sm text-red-700 hover:underline">
                      Quitar
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    aria-label={`Monto en ${nombreForma(p.formaPagoId)}`}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="Monto"
                    value={p.monto}
                    onChange={(e) => cambiarPago(p.clave, { monto: e.target.value })}
                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm"
                  />
                  {falta > 0 && (
                    <button
                      type="button"
                      onClick={() => cambiarPago(p.clave, { monto: String(redondear(numero(p.monto) + falta)) })}
                      className="shrink-0 rounded-xl border border-stone-300 px-2 text-xs hover:bg-stone-100"
                    >
                      Lo que falta
                    </button>
                  )}
                </div>
                {p.formaPagoId !== EFECTIVO && (
                  <input
                    aria-label="Referencia"
                    placeholder="Referencia o autorización (opcional)"
                    maxLength={80}
                    value={p.referencia}
                    onChange={(e) => cambiarPago(p.clave, { referencia: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm"
                  />
                )}
              </div>
            ))}

            {formasLibres.length > 0 && (
              <button
                type="button"
                onClick={() => setPagos((ps) => [...ps, pagoNuevo(formasLibres[0]!.forma_pago_id)])}
                className="text-sm text-stone-700 underline hover:text-stone-900"
              >
                + Combinar con otra forma de pago
              </button>
            )}

            {/* Cambio para el efectivo */}
            {enEfectivo > 0 && (
              <label className="block space-y-1">
                <span className="text-sm font-medium">Efectivo recibido</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder={String(enEfectivo)}
                  value={recibido}
                  onChange={(e) => setRecibido(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm"
                />
                {cambio !== null && (
                  <span className={`block text-sm ${cambio < 0 ? 'text-red-700' : 'text-green-700'}`}>
                    {cambio < 0 ? `Faltan ${dinero(-cambio)}` : `Cambio: ${dinero(cambio)}`}
                  </span>
                )}
              </label>
            )}

            <dl className="space-y-1 border-t border-stone-200 pt-2 text-sm">
              <div className="flex justify-between"><dt>Pagado</dt><dd>{dinero(pagado)}</dd></div>
              <div className={`flex justify-between font-medium ${falta === 0 ? 'text-green-700' : 'text-red-700'}`}>
                <dt>{falta >= 0 ? 'Falta' : 'Sobra'}</dt>
                <dd>{dinero(Math.abs(falta))}</dd>
              </div>
            </dl>

            {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
            {cobrar.isError && <Mensaje tipo="error">{cobrar.error.message}</Mensaje>}

            <Boton type="button" onClick={enviar} disabled={lineas.length === 0 || cobrar.isPending} className="w-full py-3 text-base">
              {cobrar.isPending ? 'Cobrando…' : `Cobrar ${dinero(total)}`}
            </Boton>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
}
