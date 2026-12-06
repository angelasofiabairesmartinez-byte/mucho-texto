// Pantalla 06 · Mis reservas (Bloque 3)
// RF-06.1 Reservas activas · RF-06.2 Posición en la fila · RF-06.3 Reserva disponible
// RF-06.4 Cancelar reserva · RF-06.5 Historial de reservas
// Datos reales: GET /api/mi-cuenta/reservas y DELETE /api/mi-cuenta/reservas/:id
// (dbo.sp_cancelar_reserva).
import { useState } from 'react';
import { Link } from 'react-router';
import { useCancelarReserva, useMisReservas } from '../../api/cuenta';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';

const resultado = {
  ATENDIDA: { texto: 'Atendida', tono: 'exito' },
  VENCIDA: { texto: 'Vencida', tono: 'aviso' },
  CANCELADA: { texto: 'Cancelada', tono: 'neutro' },
} as const;

export function MisReservas() {
  const reservas = useMisReservas();
  const cancelar = useCancelarReserva();
  const [confirmar, setConfirmar] = useState<number | null>(null);

  if (reservas.isPending) return <Cargando tipo="libro" />;
  if (reservas.isError) return <Mensaje tipo="error">{reservas.error.message}</Mensaje>;
  const { activas, anteriores } = reservas.data;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Mis reservas</h1>
        <p className="text-sm text-stone-600">Te avisamos cuando un libro reservado esté disponible.</p>
      </header>

      {cancelar.isError && <Mensaje tipo="error">{cancelar.error.message}</Mensaje>}
      {cancelar.isSuccess && <Mensaje tipo="exito">Reserva cancelada.</Mensaje>}

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        {/* RF-06.1 Reservas activas */}
        <section className="space-y-3">
          {activas.length === 0 ? (
            <Mensaje>No tienes reservas activas.</Mensaje>
          ) : (
            activas.map((r) => (
              <Tarjeta key={r.reserva_id}>
                <div className="flex gap-3">
                  <Portada titulo={r.titulo} className="h-20 w-14 shrink-0 text-sm" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <Link to={`/libros/${r.libro_id}`} className="font-serif font-semibold leading-tight hover:underline">{r.titulo}</Link>
                    <p className="text-sm text-stone-600">{r.autores ?? 'Autor desconocido'}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {r.disponible ? <Etiqueta tono="exito">Disponible para retirar</Etiqueta> : <Etiqueta tono="aviso">Pendiente</Etiqueta>}
                      {r.tipo === 'S' && <Etiqueta tono="info">Solicitud de préstamo</Etiqueta>}
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-3 text-sm">
                  {r.disponible ? (
                    /* RF-06.3 Reserva disponible */
                    <>
                      <p>
                        Retíralo en <strong>{r.sucursal}</strong> antes del{' '}
                        <strong>{r.fecha_limite_retiro ? fecha(r.fecha_limite_retiro) : '—'}</strong>.
                      </p>
                      <Link to="/perfil" className="inline-block rounded-xl bg-boton px-4 py-2 font-semibold text-boton-texto">Mostrar credencial QR</Link>
                    </>
                  ) : (
                    /* RF-06.2 Posición en la fila */
                    <p>
                      Reservado el {fecha(r.fecha_reserva)}. Eres el <strong>{r.posicion_fila}.º</strong> de {r.total_en_fila} en la fila.
                    </p>
                  )}

                  {/* RF-06.4 Cancelar reserva (con confirmación) */}
                  {confirmar === r.reserva_id ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-2">
                      <span className="text-red-800">¿Cancelar esta reserva?</span>
                      <Boton variante="confirmarPeligro" disabled={cancelar.isPending} onClick={() => cancelar.mutate(r.reserva_id, { onSettled: () => setConfirmar(null) })}>
                        {cancelar.isPending ? 'Cancelando…' : 'Sí, cancelar'}
                      </Boton>
                      <button type="button" className="text-stone-600 underline" onClick={() => setConfirmar(null)}>No</button>
                    </div>
                  ) : (
                    <div>
                      <button type="button" className="text-red-700 underline" onClick={() => setConfirmar(r.reserva_id)}>Cancelar reserva</button>
                    </div>
                  )}
                </div>
              </Tarjeta>
            ))
          )}
        </section>

        {/* RF-06.5 Historial de reservas */}
        <Tarjeta titulo="Anteriores" className="h-fit">
          {anteriores.length === 0 ? (
            <Vacio emoji="🧾">Historial de reservas: limpio como libro nuevo.</Vacio>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {anteriores.map((r) => (
                <li key={r.reserva_id} className="flex items-center justify-between gap-2 py-2">
                  <span className="min-w-0">
                    <span className="block truncate">{r.titulo}</span>
                    <span className="text-xs text-stone-500">{fecha(r.fecha_reserva)}</span>
                  </span>
                  <Etiqueta tono={resultado[r.estado].tono}>{resultado[r.estado].texto}</Etiqueta>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>
    </div>
  );
}
