// Pestaña "Multas" · RF-15.6 Cobro de multas
// Formulario con React Hook Form + el MISMO esquema Zod que valida la API (packages/shared).
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PagarMulta, type ClienteCaja, type MultaPendiente, type OpcionesCaja, type PagoMultaRegistrado } from '@muchotexto/shared';
import { useMultasCliente, usePagarMulta } from '../../api/caja';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';
import { ElegirCliente } from './ElegirCliente';

export function Multas({ opciones, codigoInicial }: { opciones: OpcionesCaja; codigoInicial?: string }) {
  const [cliente, setCliente] = useState<ClienteCaja | null>(null);
  const [elegida, setElegida] = useState<MultaPendiente | null>(null);
  const [recibo, setRecibo] = useState<(PagoMultaRegistrado & { libro: string; monto: number }) | null>(null);
  const multas = useMultasCliente(cliente?.cliente_id ?? null);
  const pagar = usePagarMulta();

  const alCliente = useCallback((c: ClienteCaja | null) => {
    setCliente(c);
    setElegida(null);
  }, []);

  const form = useForm<PagarMulta>({ resolver: zodResolver(PagarMulta) });
  const { errors } = form.formState;

  // Al elegir una multa, se propone pagar todo su saldo en efectivo
  useEffect(() => {
    if (elegida) form.reset({ multaId: elegida.multa_id, monto: elegida.saldo, formaPagoId: 1 });
  }, [elegida, form]);

  const enviar = form.handleSubmit((datos) => {
    if (elegida && datos.monto > elegida.saldo) {
      return form.setError('monto', { message: `No puede pasar del saldo (${dinero(elegida.saldo)}).` });
    }
    setRecibo(null);
    pagar.mutate(datos, {
      onSuccess: (r) => {
        setRecibo({ ...r, libro: elegida?.libro ?? '', monto: datos.monto });
        setElegida(null);
      },
    });
  });

  return (
    <div className="max-w-3xl space-y-4">
      <Tarjeta titulo="1. Cliente">
        <ElegirCliente onCliente={alCliente} codigoInicial={codigoInicial} />
      </Tarjeta>

      {recibo && (
        <Mensaje tipo="exito">
          Pago N.º {recibo.pago_multa_id} registrado: {dinero(recibo.monto)} de la multa de "{recibo.libro}".{' '}
          {recibo.estado_multa === 'PAGADA' ? 'La multa quedó pagada.' : `Todavía debe ${dinero(recibo.saldo_pendiente)}.`}
        </Mensaje>
      )}

      {cliente && (
        <Tarjeta titulo="2. Multas pendientes">
          {multas.isPending ? (
            <Cargando />
          ) : multas.isError ? (
            <Mensaje tipo="error">{multas.error.message}</Mensaje>
          ) : multas.data.length === 0 ? (
            <Mensaje tipo="exito">{cliente.nombre} no tiene multas pendientes.</Mensaje>
          ) : (
            <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
              {multas.data.map((m) => (
                <li key={m.multa_id}>
                  <label className={`flex cursor-pointer items-start gap-3 px-3 py-2 hover:bg-stone-50 ${elegida?.multa_id === m.multa_id ? 'bg-stone-50' : ''}`}>
                    <input
                      type="radio"
                      name="multa"
                      className="mt-1"
                      checked={elegida?.multa_id === m.multa_id}
                      onChange={() => {
                        setElegida(m);
                        setRecibo(null);
                        pagar.reset();
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{m.libro}</p>
                      <p className="text-xs text-stone-500">
                        {m.dias_atraso} días de atraso · generada el {fecha(m.fecha_generacion)}
                        {m.abonado > 0 && ` · abonado ${dinero(m.abonado)} de ${dinero(m.monto)}`}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold">{dinero(m.saldo)}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      )}

      {elegida && (
        <Tarjeta titulo="3. Cobrar la multa">
          <form onSubmit={enviar} className="space-y-3">
            <p className="text-sm text-stone-600">
              Saldo de "{elegida.libro}": <span className="font-semibold">{dinero(elegida.saldo)}</span>. Se puede abonar una parte.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-sm font-medium">Monto</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  aria-invalid={!!errors.monto}
                  {...form.register('monto', { valueAsNumber: true })}
                />
                {errors.monto && <span className="text-sm text-red-700">{errors.monto.message}</span>}
              </label>
              <label className="block space-y-1">
                <span className="text-sm font-medium">Forma de pago</span>
                <select
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  {...form.register('formaPagoId', { valueAsNumber: true })}
                >
                  {opciones.formas_pago.map((f) => (
                    <option key={f.forma_pago_id} value={f.forma_pago_id}>{f.nombre}</option>
                  ))}
                </select>
                {errors.formaPagoId && <span className="text-sm text-red-700">{errors.formaPagoId.message}</span>}
              </label>
            </div>
            {pagar.isError && <Mensaje tipo="error">{pagar.error.message}</Mensaje>}
            <Boton type="submit" disabled={pagar.isPending}>
              {pagar.isPending ? 'Registrando…' : 'Registrar pago'}
            </Boton>
          </form>
        </Tarjeta>
      )}
    </div>
  );
}
