// Pestaña "Devolución" · RF-14.6, RF-14.7, RF-14.8
// Formulario con React Hook Form (useFieldArray para la lista) + el esquema Zod de packages/shared.
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CONDICIONES_ENTREGA, RegistrarDevolucion, type EjemplarMostrador } from '@muchotexto/shared';
import { useBuscarEjemplar, useRegistrarDevolucion } from '../../api/prestamos';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { EscanerCodigo } from '../../ui/EscanerCodigo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';

const MULTA_POR_DIA = 5;

// Días de atraso hasta hoy (solo para avisar; la multa real la calcula el SP)
function diasDeAtraso(vence: string) {
  const ms = new Date(`${new Date().toISOString().slice(0, 10)}T12:00:00`).getTime() - new Date(`${vence}T12:00:00`).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function Devolucion() {
  const form = useForm<RegistrarDevolucion>({ resolver: zodResolver(RegistrarDevolucion), defaultValues: { ejemplares: [] } });
  const { errors } = form.formState;
  const lista = useFieldArray({ control: form.control, name: 'ejemplares' });

  // Datos para mostrar cada libro (el formulario solo guarda id y condición)
  const [detalles, setDetalles] = useState<Record<number, EjemplarMostrador>>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviados, setEnviados] = useState<Record<number, EjemplarMostrador>>({});

  const buscar = useBuscarEjemplar();
  const registrar = useRegistrarDevolucion();

  function agregar(codigo: string) {
    setAviso(null);
    registrar.reset();
    buscar.mutate(codigo, {
      onSuccess: (e) => {
        if (form.getValues('ejemplares').some((x) => x.ejemplar_id === e.ejemplar_id)) return setAviso(`"${e.titulo}" ya está en la lista.`);
        if (!e.prestamo) return setAviso(`"${e.titulo}" no está prestado (estado: ${e.estado}).`);
        setDetalles((d) => ({ ...d, [e.ejemplar_id]: e }));
        lista.append({ ejemplar_id: e.ejemplar_id, condicion_entrega: 'Buen estado' });
      },
      onError: (err) => setAviso(err.message),
    });
  }

  const enviar = form.handleSubmit((datos) =>
    registrar.mutate(datos, {
      onSuccess: () => {
        setEnviados(detalles);
        form.reset({ ejemplares: [] });
      },
    }),
  );

  const multaEstimada = lista.fields.reduce((s, f) => {
    const p = detalles[f.ejemplar_id]?.prestamo;
    return s + (p ? diasDeAtraso(p.fecha_vencimiento) * MULTA_POR_DIA : 0);
  }, 0);
  const titulo = (id: number) => enviados[id]?.titulo ?? `Ejemplar #${id}`;

  return (
    <div className="space-y-4">
      <Tarjeta titulo="Libros devueltos">
        <div className="space-y-3">
          <EscanerCodigo
            etiqueta="Código del ejemplar"
            placeholder="Escanea el código de barras o escribe el número"
            textoBoton="Agregar"
            ocupado={buscar.isPending}
            onCodigo={agregar}
          />

          <form onSubmit={enviar} className="space-y-3">
            {lista.fields.length === 0 ? (
              <p className="text-sm text-stone-500">Escanea cada libro que te entregan.</p>
            ) : (
              <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
                {lista.fields.map((f, i) => {
                  const e = detalles[f.ejemplar_id];
                  const atraso = e?.prestamo ? diasDeAtraso(e.prestamo.fecha_vencimiento) : 0;
                  return (
                    <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-medium">{e?.titulo ?? `Ejemplar #${f.ejemplar_id}`}</p>
                        {e?.prestamo && (
                          <p className="text-xs text-stone-500">
                            Ejemplar #{f.ejemplar_id} · {e.prestamo.cliente} · vencía el {fecha(e.prestamo.fecha_vencimiento)}
                          </p>
                        )}
                        {/* RF-14.7 aviso de atraso */}
                        {atraso > 0 ? (
                          <Etiqueta tono="aviso">{atraso} {atraso === 1 ? 'día' : 'días'} de atraso · {dinero(atraso * MULTA_POR_DIA)}</Etiqueta>
                        ) : (
                          <Etiqueta tono="exito">A tiempo</Etiqueta>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <select
                          {...form.register(`ejemplares.${i}.condicion_entrega`)}
                          aria-label={`Estado en que se entrega ${e?.titulo ?? f.ejemplar_id}`}
                          className="rounded-xl border border-stone-300 bg-white px-2 py-1.5 text-sm"
                        >
                          {CONDICIONES_ENTREGA.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <button type="button" onClick={() => lista.remove(i)} className="text-sm text-red-700 underline">
                          Quitar
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {(errors.ejemplares?.message || errors.ejemplares?.root?.message) && (
              <p className="text-sm text-red-700">{errors.ejemplares?.message ?? errors.ejemplares?.root?.message}</p>
            )}

            <Campo
              etiqueta="Observación (opcional)"
              maxLength={200}
              error={errors.observacion?.message}
              {...form.register('observacion', { setValueAs: (v: string) => v?.trim() || undefined })}
            />

            {multaEstimada > 0 && (
              <p className="text-sm">Multa estimada: <strong className="text-red-700">{dinero(multaEstimada)}</strong></p>
            )}

            <Boton type="submit" disabled={registrar.isPending}>
              {registrar.isPending ? 'Guardando…' : `Registrar devolución (${lista.fields.length})`}
            </Boton>
          </form>
        </div>
      </Tarjeta>

      <div aria-live="polite" className="space-y-2">
        {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
        {registrar.isError && <Mensaje tipo="error">{registrar.error.message}</Mensaje>}
        {registrar.isSuccess && (
          <>
            <Mensaje tipo="exito">Devolución <strong>#{registrar.data.devolucion_id}</strong> registrada.</Mensaje>
            {registrar.data.multa_total > 0 && (
              <Mensaje tipo="error">
                Se generó una multa de <strong>{dinero(registrar.data.multa_total)}</strong> por atraso. El cliente puede pagarla en Caja.
              </Mensaje>
            )}
            {/* RF-14.8 Reserva en espera */}
            {(registrar.data.reservados?.length ?? 0) > 0 && (
              <Mensaje tipo="info">
              <strong>Aparta estos libros:</strong>{' '}
              {registrar.data.reservados!.map(titulo).join(', ')}. Alguien los reservó y quedan
                 guardados para esa persona.
             </Mensaje>
            )}
          </>
        )}
      </div>
    </div>
  );
}
