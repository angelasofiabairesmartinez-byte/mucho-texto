// Pantalla 05 · Mis préstamos (Bloque 3)
// RF-05.1 Indicador de límite · RF-05.2 Préstamos activos · RF-05.3 Renovar
// RF-05.4 Historial · RF-05.5 Avisos
// Datos reales: GET /api/mi-cuenta/prestamos y POST /api/mi-cuenta/prestamos/:id/renovar
// (dbo.sp_renovar_prestamo).
import { useState } from 'react';
import { Link } from 'react-router';
import type { MisPrestamos as Datos } from '@muchotexto/shared';
import { useMisPrestamos, useRenovarPrestamo } from '../../api/cuenta';
import { QrCode, RefreshCw } from 'lucide-react';
import { Boton } from '../../ui/Boton';
import { Cargando } from '../../ui/Cargando';
import { Vacio } from '../../ui/Vacio';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';

type Activo = Datos['activos'][number];

function estado(p: Activo) {
  if (p.dias_restantes < 0) return <Etiqueta tono="peligro">Vencido</Etiqueta>;
  if (p.dias_restantes <= 1) return <Etiqueta tono="aviso">{p.dias_restantes === 0 ? 'Vence hoy' : 'Vence mañana'}</Etiqueta>;
  return <Etiqueta tono="exito">Activo</Etiqueta>;
}

export function MisPrestamos() {
  const prestamos = useMisPrestamos();
  const renovar = useRenovarPrestamo();
  const [pestana, setPestana] = useState<'activos' | 'historial'>('activos');

  if (prestamos.isPending) return <Cargando tipo="libro" />;
  if (prestamos.isError) return <Mensaje tipo="error">{prestamos.error.message}</Mensaje>;
  const d = prestamos.data;
  const uso = d.limite_prestamos > 0 ? Math.min(100, (d.prestamos_en_uso * 100) / d.limite_prestamos) : 0;
  const conMulta = d.activos.filter((p) => p.multa_estimada > 0);

  const pestanaClase = (activa: boolean) =>
    `rounded-xl px-4 py-2 text-sm font-semibold transition ${activa ? 'bg-boton text-boton-texto shadow-sm' : 'text-sub hover:text-texto'}`;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Mis préstamos</h1>
        <p className="text-sm text-stone-600">
          Cliente {d.tipo_cliente} · hasta {d.limite_prestamos} libros a la vez y {d.limite_renovaciones}{' '}
          {d.limite_renovaciones === 1 ? 'renovación' : 'renovaciones'} por préstamo
        </p>
      </header>

      {/* RF-05.1 Indicador de límite */}
      <section className="rounded-2xl border border-borde bg-tarjeta p-5 shadow-suave">
        <div className="flex items-end justify-between">
          <p className="text-sm text-sub">Préstamos en uso</p>
          <p className="font-serif text-3xl font-semibold text-titulo">
            {d.prestamos_en_uso} <span className="font-sans text-base font-normal text-sub">de {d.limite_prestamos}</span>
          </p>
        </div>
        <div className="mt-3 h-2.5 rounded-full bg-stone-100" role="progressbar" aria-valuenow={d.prestamos_en_uso} aria-valuemin={0} aria-valuemax={d.limite_prestamos}>
          <div className="h-2 rounded-full bg-amber-400" style={{ width: `${uso}%` }} />
        </div>
      </section>

      {/* RF-05.5 Avisos */}
      {conMulta.length > 0 && (
        <Mensaje tipo="error">
          Tienes {conMulta.length === 1 ? 'un préstamo vencido' : `${conMulta.length} préstamos vencidos`}: se genera una multa de L 5.00 por día
          ({dinero(conMulta.reduce((s, p) => s + p.multa_estimada, 0))} hasta hoy). Devuélvelo lo antes posible.
        </Mensaje>
      )}
      {renovar.isError && <Mensaje tipo="error">{renovar.error.message}</Mensaje>}
      {renovar.isSuccess && (
        <Mensaje tipo="exito">Préstamo renovado. Nueva fecha de devolución: {fecha(renovar.data.fecha_vencimiento)}.</Mensaje>
      )}

      <div className="inline-flex gap-1 rounded-2xl border border-borde bg-stone-50 p-1" role="tablist">
        <button role="tab" aria-selected={pestana === 'activos'} className={pestanaClase(pestana === 'activos')} onClick={() => setPestana('activos')}>
          Activos ({d.activos.length})
        </button>
        <button role="tab" aria-selected={pestana === 'historial'} className={pestanaClase(pestana === 'historial')} onClick={() => setPestana('historial')}>
          Historial ({d.historial.length})
        </button>
      </div>

      {pestana === 'activos' ? (
        /* RF-05.2 Préstamos activos · RF-05.3 Renovar */
        d.activos.length === 0 ? (
          <Vacio emoji="📚" accion={<Link to="/" className="font-semibold text-dorado underline">Buscar un libro</Link>}>No tienes préstamos activos. Los estantes te están esperando.</Vacio>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {d.activos.map((p) => (
              <li key={p.prestamo_id}>
                <Tarjeta className="h-full">
                  <div className="flex gap-3">
                    <Portada titulo={p.titulo} className="h-24 w-16" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link to={`/libros/${p.libro_id}`} className="font-serif text-base leading-tight font-semibold hover:underline">{p.titulo}</Link>
                      <p className="text-sm text-stone-600">{p.autores ?? 'Autor desconocido'}</p>
                      {estado(p)}
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-1 text-sm">
                    <dt className="text-stone-500">Prestado</dt><dd>{fecha(p.fecha_prestamo)}</dd>
                    <dt className="text-stone-500">Devolver antes del</dt><dd className="font-medium">{fecha(p.fecha_vencimiento)}</dd>
                    <dt className="text-stone-500">Renovaciones</dt><dd>{p.renovaciones_usadas} de {d.limite_renovaciones}</dd>
                    {p.multa_estimada > 0 && (<><dt className="text-red-700">Multa hasta hoy</dt><dd className="text-red-700">{dinero(p.multa_estimada)}</dd></>)}
                  </dl>
                  <div className="mt-3">
                    {p.puede_renovar ? (
                      <Boton className="w-full" disabled={renovar.isPending} onClick={() => renovar.mutate(p.prestamo_id)}>
                        <RefreshCw size={15} /> {renovar.isPending && renovar.variables === p.prestamo_id ? 'Renovando…' : 'Renovar 15 días'}
                      </Boton>
                    ) : (
                      <p className="text-xs text-stone-500">No se puede renovar: {p.motivo_no_renovar}</p>
                    )}
                  </div>
                </Tarjeta>
              </li>
            ))}
          </ul>
        )
      ) : (
        /* RF-05.4 Historial */
        <Tarjeta>
          {d.historial.length === 0 ? (
            <Vacio emoji="💛">Cero devoluciones. Los libros te quieren tanto que no se van.</Vacio>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-stone-500">
                  <tr><th className="py-2 pr-3">Libro</th><th className="pr-3">Prestado</th><th className="pr-3">Devuelto</th><th className="pr-3">Condición</th><th>Multa</th></tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {d.historial.map((h) => (
                    <tr key={h.prestamo_id}>
                      <td className="py-2 pr-3"><Link to={`/libros/${h.libro_id}`} className="hover:underline">{h.titulo}</Link></td>
                      <td className="pr-3 whitespace-nowrap">{fecha(h.fecha_prestamo)}</td>
                      <td className="pr-3 whitespace-nowrap">{fecha(h.fecha_devolucion)}</td>
                      <td className="pr-3">{h.condicion}</td>
                      <td>{h.multa ? dinero(h.multa) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Tarjeta>
      )}

      {/* RF-05.5 Cómo retirar o devolver */}
      <p className="flex items-center gap-2 rounded-xl bg-sky-100 px-4 py-3 text-sm text-sky-800">
        <QrCode size={17} className="shrink-0" /> <span>Presenta tu <Link to="/perfil" className="font-semibold underline">credencial QR</Link> en mostrador para retirar o devolver tus libros.</span>
      </p>
    </div>
  );
}
