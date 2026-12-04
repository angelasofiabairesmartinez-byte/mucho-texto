// RF-19.2 Nueva compra · RF-19.3 Registrar compra
// Arma el cuerpo de POST /api/compras/proveedor (RegistrarCompraProveedor de packages/shared).
import { useState } from 'react';
import { RegistrarCompraProveedor, type LibroCompra, type OpcionesCompras } from '@muchotexto/shared';
import { useLibrosCompra, useProveedores, useRegistrarCompra } from '../../api/comprasProveedores';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero } from '../../ui/formato';

type Linea = { libro_id: number; titulo: string; cantidad: string; costo: string };
type Props = {
  opciones: OpcionesCompras;
  proveedorInicial?: number;
  alRegistrar: (compraId: number) => void;
};

const selector = 'w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm';
// Columnas: cantidad, costo, subtotal y quitar (en pantallas grandes, el título va primero)
const columnas = 'grid grid-cols-[4.5rem_6.5rem_minmax(0,1fr)_1.5rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_7rem_1.5rem]';
const numeroCorto = 'w-full rounded-md border border-stone-300 bg-white px-2 py-1.5 text-right text-sm';
const aNumero = (v: string) => (v.trim() === '' ? NaN : Number(v));
const subtotal = (l: Linea) => {
  const n = aNumero(l.cantidad) * aNumero(l.costo);
  return Number.isFinite(n) ? n : 0;
};

export function NuevaCompra({ opciones, proveedorInicial, alRegistrar }: Props) {
  const [proveedorId, setProveedorId] = useState<number | ''>(proveedorInicial ?? '');
  const [sucursalId, setSucursalId] = useState(opciones.sucursal.id);
  const [factura, setFactura] = useState('');
  const [buscar, setBuscar] = useState('');
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<{ id: number; total: number } | null>(null);

  const proveedores = useProveedores();
  const resultados = useLibrosCompra(buscar, sucursalId);
  const registrar = useRegistrarCompra();

  const total = lineas.reduce((s, l) => s + subtotal(l), 0);
  const unidades = lineas.reduce((s, l) => s + (Number.isInteger(aNumero(l.cantidad)) ? aNumero(l.cantidad) : 0), 0);

  function agregar(libro: LibroCompra) {
    setExito(null);
    setLineas((ls) =>
      ls.some((l) => l.libro_id === libro.libro_id)
        ? // si ya está, se suma 1 en vez de repetir la línea
          ls.map((l) => (l.libro_id === libro.libro_id ? { ...l, cantidad: String((aNumero(l.cantidad) || 0) + 1) } : l))
        : [...ls, { libro_id: libro.libro_id, titulo: libro.titulo, cantidad: '1', costo: libro.ultimo_costo ? String(libro.ultimo_costo) : '' }],
    );
    setBuscar('');
  }
  const cambiar = (libro_id: number, parte: Partial<Linea>) => setLineas((ls) => ls.map((l) => (l.libro_id === libro_id ? { ...l, ...parte } : l)));

  function enviar() {
    setError(null);
    setExito(null);
    if (proveedorId === '') return setError('Elige el proveedor.');
    // Se valida con el mismo esquema Zod que usa la API
    const datos = RegistrarCompraProveedor.safeParse({
      proveedorId,
      sucursalId,
      numeroFactura: factura.trim() || undefined,
      detalle: lineas.map((l) => ({ libroId: l.libro_id, cantidad: aNumero(l.cantidad), costoUnitario: aNumero(l.costo) })),
    });
    if (!datos.success) {
      const primero = datos.error.issues[0];
      const fila = typeof primero?.path[1] === 'number' ? lineas[primero.path[1]] : undefined;
      if (lineas.length === 0) return setError('Agrega al menos un libro.');
      return setError(fila ? `Revisa "${fila.titulo}": la cantidad debe ser un número entero y el costo mayor a cero.` : (primero?.message ?? 'Revisa los datos.'));
    }
    registrar.mutate(datos.data, {
      onSuccess: (r) => {
        setExito({ id: r.compra_proveedor_id, total: r.total });
        setLineas([]);
        setFactura('');
      },
      onError: (e) => setError(e.message),
    });
  }

  const sucursal = opciones.sucursales.find((s) => s.id === sucursalId)?.nombre;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
      <div className="space-y-4">
        <Tarjeta titulo="Datos de la compra">
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-sm font-medium">Proveedor</span>
              <select className={selector} value={proveedorId} onChange={(e) => setProveedorId(Number(e.target.value) || '')}>
                <option value="">Elige un proveedor…</option>
                {proveedores.data?.map((p) => <option key={p.proveedor_id} value={p.proveedor_id}>{p.nombre}</option>)}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-sm font-medium">Sucursal que recibe</span>
                <select className={selector} value={sucursalId} onChange={(e) => setSucursalId(Number(e.target.value))}>
                  {opciones.sucursales.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-sm font-medium">N.º de factura (opcional)</span>
                <input className={selector} value={factura} maxLength={40} onChange={(e) => setFactura(e.target.value)} placeholder="Ej. F-2026-0031" />
              </label>
            </div>
          </div>
        </Tarjeta>

        <Tarjeta titulo="Agregar libros">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Título, autor, ISBN o número</span>
            <input type="search" className={selector} value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Ej. física, 978-9 o 2" />
          </label>
          {buscar.trim() && (
            <div className="mt-3">
              {resultados.isPending && <p className="text-sm text-stone-500">Buscando…</p>}
              {resultados.isError && <Mensaje tipo="error">{resultados.error.message}</Mensaje>}
              {resultados.data?.length === 0 && <p className="text-sm text-stone-500">Ningún libro coincide. Si es nuevo, regístralo primero en la pantalla 17.</p>}
              {!!resultados.data?.length && (
                <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
                  {resultados.data.map((l) => (
                    <li key={l.libro_id}>
                      <button type="button" onClick={() => agregar(l)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-stone-50">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{l.titulo}</p>
                          <p className="truncate text-xs text-stone-500">#{l.libro_id} · {l.autores} · {l.disponible_sucursal} en existencia</p>
                        </div>
                        <div className="shrink-0 text-right text-xs text-stone-500">
                          <p>Último costo</p>
                          <p className="font-medium text-stone-800">{dinero(l.ultimo_costo)}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Tarjeta>
      </div>

      <div className="space-y-4">
        {exito && (
          <Mensaje tipo="exito">
            Compra #{exito.id} registrada por {dinero(exito.total)}. Las unidades ya entraron al inventario de {sucursal}.{' '}
            <button type="button" className="underline" onClick={() => alRegistrar(exito.id)}>Ver la compra</button>
          </Mensaje>
        )}
        <Tarjeta titulo={`Detalle (${lineas.length} ${lineas.length === 1 ? 'libro' : 'libros'})`} accion={lineas.length > 0 && <button type="button" className="text-sm underline" onClick={() => setLineas([])}>Vaciar</button>}>
          {lineas.length === 0 ? (
            <p className="text-sm text-stone-500">Busca un libro a la izquierda y tócalo para agregarlo. El costo se llena con el de la última compra.</p>
          ) : (
            <>
              {/* En el teléfono cada libro ocupa dos renglones: el título arriba y los números abajo */}
              <div className={`${columnas} hidden pb-2 text-xs font-medium text-stone-500 sm:grid`}>
                <span>Libro</span>
                <span className="text-right">Cantidad</span>
                <span className="text-right">Costo unitario</span>
                <span className="text-right">Subtotal</span>
                <span />
              </div>
              <ul className="divide-y divide-stone-100">
                {lineas.map((l) => (
                  <li key={l.libro_id} className={`${columnas} py-2`}>
                    <div className="col-span-4 min-w-0 sm:col-span-1">
                      <p className="font-medium">{l.titulo}</p>
                      <p className="text-xs text-stone-500">#{l.libro_id}</p>
                    </div>
                    <input aria-label={`Cantidad de ${l.titulo}`} type="number" min={1} step={1} inputMode="numeric" className={numeroCorto} value={l.cantidad} onChange={(e) => cambiar(l.libro_id, { cantidad: e.target.value })} />
                    <input aria-label={`Costo de ${l.titulo}`} type="number" min={0.01} step={0.01} inputMode="decimal" className={numeroCorto} value={l.costo} onChange={(e) => cambiar(l.libro_id, { costo: e.target.value })} placeholder="0.00" />
                    <span className="text-right text-sm">{dinero(subtotal(l))}</span>
                    <button type="button" aria-label={`Quitar ${l.titulo}`} className="text-right text-stone-400 hover:text-red-700" onClick={() => setLineas((ls) => ls.filter((x) => x.libro_id !== l.libro_id))}>✕</button>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="mt-4 space-y-3 border-t border-stone-200 pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-stone-600">{unidades} {unidades === 1 ? 'unidad' : 'unidades'}</span>
              <span className="text-lg font-semibold">Total {dinero(total)}</span>
            </div>
            {error && <Mensaje tipo="error">{error}</Mensaje>}
            <Boton type="button" className="w-full" disabled={registrar.isPending || lineas.length === 0} onClick={enviar}>
              {registrar.isPending ? 'Registrando…' : 'Registrar compra'}
            </Boton>
            <p className="text-xs text-stone-500">Al registrarla, las unidades se suman a las existencias de {sucursal} y queda un movimiento de ENTRADA por cada libro.</p>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
}
