// RF-17.3 Stock por sucursal · RF-17.6 Movimientos de inventario
// Los movimientos siguen dbo.sp_registrar_movimiento_inventario:
// ENTRADA suma, SALIDA resta, AJUSTE deja la cantidad contada y TRASLADO pasa unidades a otra sucursal.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegistrarMovimiento, STOCK_MINIMO, TIPOS_MOVIMIENTO, type LibroDetalle, type TipoMovimiento } from '@muchotexto/shared';
import { useMovimientos, useOpcionesInventario, useRegistrarMovimiento } from '../../api/inventario';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { fecha } from '../../ui/formato';

const selector = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm';

export function Stock({ l }: { l: LibroDetalle }) {
  const opciones = useOpcionesInventario();
  const aqui = opciones.data?.sucursal.id;
  if (l.stock.length === 0) return <Mensaje>Este libro todavía no tiene stock en ninguna sucursal. Registra una entrada en "Movimientos".</Mensaje>;

  const total = l.stock.reduce((s, x) => ({ disponible: s.disponible + x.disponible, danada: s.danada + x.danada, reservada: s.reservada + x.reservada }), { disponible: 0, danada: 0, reservada: 0 });
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-xl border border-stone-200">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-stone-500">
            <tr>
              <th className="px-3 py-2 font-medium">Sucursal</th>
              <th className="px-3 py-2 text-right font-medium">Disponibles</th>
              <th className="px-3 py-2 text-right font-medium">Reservados</th>
              <th className="px-3 py-2 text-right font-medium">Dañados</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {l.stock.map((s) => (
              <tr key={s.sucursal_id} className={s.sucursal_id === aqui ? 'bg-stone-50 font-medium' : ''}>
                <td className="px-3 py-2">
                  {s.sucursal}
                  {s.sucursal_id === aqui && <span className="ml-1 text-xs text-stone-500">(aquí)</span>}
                  <span className="block text-xs font-normal text-stone-500">Actualizado {fecha(s.actualizado)}</span>
                </td>
                <td className={`px-3 py-2 text-right ${s.disponible < STOCK_MINIMO ? 'font-semibold text-red-700' : ''}`}>{s.disponible}</td>
                <td className="px-3 py-2 text-right">{s.reservada}</td>
                <td className="px-3 py-2 text-right">{s.danada}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-stone-200 font-semibold">
            <tr>
              <td className="px-3 py-2">Total</td>
              <td className="px-3 py-2 text-right">{total.disponible}</td>
              <td className="px-3 py-2 text-right">{total.reservada}</td>
              <td className="px-3 py-2 text-right">{total.danada}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-stone-500">En rojo: menos de {STOCK_MINIMO} disponibles (poco stock).</p>
    </div>
  );
}

const ayuda: Record<TipoMovimiento, { texto: string; cantidad: string; tono: 'exito' | 'aviso' | 'info' | 'neutro' }> = {
  ENTRADA: { texto: 'Suma unidades (compra, donación o libros que regresan a la sucursal).', cantidad: 'Unidades que entran', tono: 'exito' },
  SALIDA: { texto: 'Resta unidades (pérdida, daño o baja).', cantidad: 'Unidades que salen', tono: 'aviso' },
  AJUSTE: { texto: 'Deja el stock en lo que contaste en el estante (conteo físico).', cantidad: 'Unidades contadas', tono: 'info' },
  TRASLADO: { texto: 'Pasa unidades de esta sucursal a otra.', cantidad: 'Unidades a trasladar', tono: 'neutro' },
};

export function Movimientos({ l }: { l: LibroDetalle }) {
  const opciones = useOpcionesInventario();
  const movimientos = useMovimientos(l.libro_id);
  const registrar = useRegistrarMovimiento();
  const [exito, setExito] = useState<string | null>(null);

  const form = useForm<RegistrarMovimiento>({
    resolver: zodResolver(RegistrarMovimiento),
    defaultValues: { libro_id: l.libro_id, tipo_movimiento: 'ENTRADA' },
  });
  const e = form.formState.errors;
  const tipo = form.watch('tipo_movimiento');
  const disponibleAqui = l.stock.find((s) => s.sucursal_id === opciones.data?.sucursal.id)?.disponible ?? 0;

  const enviar = form.handleSubmit((datos) => {
    setExito(null);
    const limpio = { ...datos, sucursal_destino_id: datos.tipo_movimiento === 'TRASLADO' ? datos.sucursal_destino_id : undefined };
    registrar.mutate(limpio, {
      onSuccess: (r) => {
        setExito(`Movimiento #${r.movimiento_id} registrado. Ahora hay ${r.cantidad_disponible} disponibles en esta sucursal.`);
        form.reset({ libro_id: l.libro_id, tipo_movimiento: datos.tipo_movimiento });
      },
    });
  });

  return (
    <div className="space-y-4">
      <form onSubmit={enviar} noValidate className="space-y-3 rounded-xl border border-stone-200 p-3">
        <p className="text-sm font-medium">Registrar movimiento · hay {disponibleAqui} disponibles aquí</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Tipo</span>
            <select className={selector} {...form.register('tipo_movimiento')}>
              {TIPOS_MOVIMIENTO.map((t) => <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>)}
            </select>
          </label>
          <Campo
            etiqueta={ayuda[tipo].cantidad}
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            error={e.cantidad?.message}
            {...form.register('cantidad', { setValueAs: (v: string) => (v === '' ? undefined : Number(v)) })}
          />
          {tipo === 'TRASLADO' && (
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm font-medium">Sucursal de destino</span>
              <select className={selector} {...form.register('sucursal_destino_id', { setValueAs: (v: string) => Number(v) || undefined })}>
                <option value="">Elige una…</option>
                {opciones.data?.sucursales
                  .filter((s) => s.id !== opciones.data.sucursal.id)
                  .map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
              {e.sucursal_destino_id && <span className="text-sm text-red-700">{e.sucursal_destino_id.message}</span>}
            </label>
          )}
          <div className="sm:col-span-2">
            <Campo etiqueta="Observación (opcional)" maxLength={200} placeholder="Ej. Compra a Editorial Cumbre" error={e.observacion?.message} {...form.register('observacion', { setValueAs: (v: string) => v?.trim() || undefined })} />
          </div>
        </div>
        <p className="text-xs text-stone-500">{ayuda[tipo].texto}</p>
        {registrar.isError && <Mensaje tipo="error">{registrar.error.message}</Mensaje>}
        {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
        <Boton type="submit" disabled={registrar.isPending}>{registrar.isPending ? 'Registrando…' : 'Registrar movimiento'}</Boton>
      </form>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Historial</h3>
        {movimientos.isPending && <Cargando tipo="libro" />}
        {movimientos.isError && <Mensaje tipo="error">{movimientos.error.message}</Mensaje>}
        {movimientos.data?.length === 0 && <p className="text-sm text-stone-500">Este libro no tiene movimientos.</p>}
        {!!movimientos.data?.length && (
          <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
            {movimientos.data.map((m) => (
              <li key={m.movimiento_id} className="space-y-1 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Etiqueta tono={ayuda[m.tipo_movimiento].tono}>{m.tipo_movimiento}</Etiqueta>
                    <span className="font-medium">{m.cantidad} {m.cantidad === 1 ? 'unidad' : 'unidades'}</span>
                  </span>
                  <span className="text-xs text-stone-500">{fecha(m.fecha_movimiento)}</span>
                </div>
                <p className="text-xs text-stone-600">{m.sucursal} · {m.empleado}</p>
                {m.observacion && <p className="text-xs text-stone-500">{m.observacion}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
