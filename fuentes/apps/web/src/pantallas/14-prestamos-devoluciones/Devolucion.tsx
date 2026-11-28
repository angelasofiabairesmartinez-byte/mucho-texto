// Pestaña "Devolución" · RF-14.6, RF-14.7, RF-14.8
import { useState } from 'react';
import { CONDICIONES_ENTREGA, RegistrarDevolucion, type EjemplarMostrador } from '@muchotexto/shared';
import { useBuscarEjemplar, useRegistrarDevolucion } from '../../api/prestamos';
import { Boton } from '../../ui/Boton';
import { EscanerCodigo } from '../../ui/EscanerCodigo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';

type Condicion = (typeof CONDICIONES_ENTREGA)[number];
type Item = { ejemplar: EjemplarMostrador; condicion: Condicion };

const MULTA_POR_DIA = 5;

// Días de atraso hasta hoy (solo para avisar; la multa real la calcula el SP)
function diasDeAtraso(vence: string) {
  const ms = new Date(`${new Date().toISOString().slice(0, 10)}T12:00:00`).getTime() - new Date(`${vence}T12:00:00`).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function Devolucion() {
  const [lista, setLista] = useState<Item[]>([]);
  const [observacion, setObservacion] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviados, setEnviados] = useState<Item[]>([]);

  const buscar = useBuscarEjemplar();
  const registrar = useRegistrarDevolucion();

  function agregar(codigo: string) {
    setAviso(null);
    registrar.reset();
    buscar.mutate(codigo, {
      onSuccess: (e) => {
        if (lista.some((x) => x.ejemplar.ejemplar_id === e.ejemplar_id)) return setAviso(`"${e.titulo}" ya está en la lista.`);
        if (!e.prestamo) return setAviso(`"${e.titulo}" no está prestado (estado: ${e.estado}).`);
        setLista((l) => [...l, { ejemplar: e, condicion: 'Buen estado' }]);
      },
      onError: (err) => setAviso(err.message),
    });
  }

  function cambiarCondicion(id: number, condicion: Condicion) {
    setLista((l) => l.map((x) => (x.ejemplar.ejemplar_id === id ? { ...x, condicion } : x)));
  }

  function registrarDevolucion() {
    const datos = RegistrarDevolucion.safeParse({
      ejemplares: lista.map((x) => ({ ejemplar_id: x.ejemplar.ejemplar_id, condicion_entrega: x.condicion })),
      observacion: observacion.trim() || undefined,
    });
    if (!datos.success) return setAviso(datos.error.issues[0]?.message ?? 'Revisa los datos.');
    const copia = lista;
    registrar.mutate(datos.data, {
      onSuccess: () => {
        setEnviados(copia);
        setLista([]);
        setObservacion('');
      },
    });
  }

  const multaEstimada = lista.reduce((s, x) => s + diasDeAtraso(x.ejemplar.prestamo!.fecha_vencimiento) * MULTA_POR_DIA, 0);
  const titulo = (id: number) => enviados.find((x) => x.ejemplar.ejemplar_id === id)?.ejemplar.titulo ?? `Ejemplar #${id}`;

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

          {lista.length === 0 ? (
            <p className="text-sm text-stone-500">Escanea cada libro que te entregan.</p>
          ) : (
            <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
              {lista.map(({ ejemplar: e, condicion }) => {
                const atraso = diasDeAtraso(e.prestamo!.fecha_vencimiento);
                return (
                  <li key={e.ejemplar_id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium">{e.titulo}</p>
                      <p className="text-xs text-stone-500">
                        Ejemplar #{e.ejemplar_id} · {e.prestamo!.cliente} · vencía el {fecha(e.prestamo!.fecha_vencimiento)}
                      </p>
                      {/* RF-14.7 aviso de atraso */}
                      {atraso > 0 ? (
                        <Etiqueta tono="aviso">{atraso} {atraso === 1 ? 'día' : 'días'} de atraso · {dinero(atraso * MULTA_POR_DIA)}</Etiqueta>
                      ) : (
                        <Etiqueta tono="exito">A tiempo</Etiqueta>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={condicion}
                        onChange={(ev) => cambiarCondicion(e.ejemplar_id, ev.target.value as Condicion)}
                        aria-label={`Estado en que se entrega ${e.titulo}`}
                        className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm"
                      >
                        {CONDICIONES_ENTREGA.map((c) => <option key={c}>{c}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => setLista((l) => l.filter((x) => x.ejemplar.ejemplar_id !== e.ejemplar_id))}
                        className="text-sm text-red-700 underline"
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <label className="block space-y-1">
            <span className="text-sm font-medium">Observación (opcional)</span>
            <input
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              maxLength={200}
              className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
            />
          </label>

          {multaEstimada > 0 && (
            <p className="text-sm">Multa estimada: <strong className="text-red-700">{dinero(multaEstimada)}</strong></p>
          )}

          <Boton type="button" onClick={registrarDevolucion} disabled={registrar.isPending || lista.length === 0}>
            {registrar.isPending ? 'Guardando…' : `Registrar devolución (${lista.length})`}
          </Boton>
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
            {registrar.data.reservados.length > 0 && (
              <Mensaje tipo="info">
                <strong>Aparta estos libros:</strong> {registrar.data.reservados.map(titulo).join(', ')}. Alguien los reservó y quedan
                guardados para esa persona.
              </Mensaje>
            )}
          </>
        )}
      </div>
    </div>
  );
}
