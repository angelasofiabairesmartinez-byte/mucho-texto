import { useState } from 'react';
import { Link } from 'react-router';
import type { LibroFicha } from '@muchotexto/shared';
import { useReservar, useSolicitarPrestamo } from '../../api/ficha';
import { useCarrito } from '../../carrito/carrito';
import { useSesion } from '../../auth/sesion';
import { BookMarked, BookOpen, Headphones, ShoppingCart } from 'lucide-react';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';

// RF-03.3 Solicitar préstamo · RF-03.4 Bloqueo por límite · RF-03.5 Reservar
// RF-03.6 Comprar · RF-03.7 Leer y escuchar

// La última sucursal elegida se recuerda en este navegador.
const CLAVE_SUCURSAL = 'muchotexto.sucursal';
function sucursalGuardada(): number | null {
  try {
    return Number(localStorage.getItem(CLAVE_SUCURSAL)) || null;
  } catch {
    return null;
  }
}
export function Acciones({ libro }: { libro: LibroFicha }) {
  const sesion = useSesion();
  const solicitar = useSolicitarPrestamo(libro.libro_id);
  const reservar = useReservar(libro.libro_id);
  const carrito = useCarrito();
  const disponibles = libro.disponibilidad.reduce((s, d) => s + d.disponibles, 0);
  const cliente = libro.cliente;
  const texto = libro.recursos.find((r) => r.tipo === 'T');
  const audio = libro.recursos.find((r) => r.tipo === 'A');
  const enCarrito = carrito.items.some((i) => i.libro_id === libro.libro_id);
  const secundario = 'inline-flex items-center justify-center gap-2 rounded-xl border border-borde bg-tarjeta px-4 py-2.5 text-center text-sm font-semibold hover:bg-stone-50';
  const [sucursalId, setSucursalId] = useState<number | null>(() => {
    const guardada = sucursalGuardada();
    return libro.disponibilidad.some((d) => d.sucursal_id === guardada) ? guardada : null;
  });

  function elegir(id: number | null) {
    setSucursalId(id);
    try {
      if (id) localStorage.setItem(CLAVE_SUCURSAL, String(id));
    } catch {
      // sin almacenamiento: solo no se recuerda
    }
  }

  return (
    <div className="space-y-3">
      {!cliente ? (
        <Mensaje>
          {sesion.autenticado
            ? 'Pedir prestado, reservar y comprar se hace con una cuenta de cliente.'
            : 'Inicia sesión para pedir prestado, reservar o comprar.'}
        </Mensaje>
      ) : disponibles > 0 ? (
        <>
          {/* El cliente elige dónde retirarlo */}
          {cliente.puede_prestar && !cliente.reserva_pendiente && !solicitar.isSuccess && (
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-etiqueta">¿Dónde lo retiras?</span>
              <select
                className="h-11 w-full rounded-xl border border-borde bg-campo px-3"
                value={sucursalId ?? ''}
                onChange={(e) => elegir(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Elige una sucursal</option>
                {libro.disponibilidad.map((d) => (
                  <option key={d.sucursal_id} value={d.sucursal_id}>
                    {d.sucursal} ({d.disponibles} {d.disponibles === 1 ? 'disponible' : 'disponibles'})
                  </option>
                ))}
              </select>
            </label>
          )}
          <Boton
            className="w-full"
            disabled={!cliente.puede_prestar || cliente.reserva_pendiente || sucursalId === null || solicitar.isPending || solicitar.isSuccess}
            onClick={() => sucursalId !== null && solicitar.mutate(sucursalId)}
          >
            <BookMarked size={16} />
            {solicitar.isPending ? 'Solicitando…' : solicitar.isSuccess || cliente.reserva_pendiente ? 'Préstamo solicitado' : 'Solicitar préstamo'}
          </Boton>
          {!cliente.puede_prestar && !cliente.reserva_pendiente && cliente.motivo_bloqueo && <Mensaje tipo="error">{cliente.motivo_bloqueo}</Mensaje>}
          {solicitar.isError && <Mensaje tipo="error">{solicitar.error.message}</Mensaje>}
          {solicitar.isSuccess ? (
            <Mensaje tipo="exito">
              Te apartamos un ejemplar en <strong>{solicitar.data.sucursal}</strong>. Retíralo antes del{' '}
              {new Date(solicitar.data.fecha_limite_retiro).toLocaleDateString('es-HN', { day: 'numeric', month: 'long' })}; el préstamo es por{' '}
              {solicitar.data.plazo_dias} días.
            </Mensaje>
          ) : (
            cliente.reserva_pendiente && (
              <Mensaje tipo="info">
                Ya tienes una solicitud de este libro. Mírala en <Link to="/mis-reservas" className="underline">Mis reservas</Link>.
              </Mensaje>
            )
          )}
        </>
      ) : (
        <>
          <Boton
            className="w-full"
            disabled={cliente.reserva_pendiente || reservar.isPending}
            onClick={() => {
              if (window.confirm('No hay ejemplares disponibles. ¿Quieres reservar este libro?')) reservar.mutate();
            }}
          >
            {cliente.reserva_pendiente ? 'Reserva pendiente' : reservar.isPending ? 'Reservando…' : 'Reservar'}
          </Boton>
          {reservar.isError && <Mensaje tipo="error">{reservar.error.message}</Mensaje>}
          {(reservar.isSuccess || cliente.reserva_pendiente) && (
            <Mensaje tipo="exito">Te avisaremos cuando haya un ejemplar. Tendrás 3 días para retirarlo.</Mensaje>
          )}
        </>
      )}

      {libro.precio_venta !== null && (
        <button
          type="button"
          className={`${secundario} w-full`}
          onClick={() => carrito.agregar({ libro_id: libro.libro_id, titulo: libro.titulo, precio: Number(libro.precio_venta) })}
        >
          <ShoppingCart size={16} /> {enCarrito ? 'Agregar otro al carrito' : 'Comprar'}
        </button>
      )}
      {enCarrito && <p className="text-center text-sm"><Link to="/carrito" className="font-semibold text-dorado underline">Ver carrito ({carrito.cantidad})</Link></p>}

      {libro.permite_digital === 1 && (texto || audio) && (
        <div className="grid grid-cols-2 gap-2">
          {texto && <Link to={`/leer/${texto.recurso_id}`} className={secundario}><BookOpen size={15} /> Leer</Link>}
          {audio && <Link to={`/escuchar/${audio.recurso_id}`} className={secundario}><Headphones size={15} /> Escuchar</Link>}
        </div>
      )}
    </div>
  );
}
