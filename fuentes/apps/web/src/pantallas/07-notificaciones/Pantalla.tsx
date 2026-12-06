// Pantalla 07 · Notificaciones (Bloque 3)
// RF-07.1 Lista de avisos · RF-07.2 Abrir un aviso · RF-07.3 Marcar todo como leído
// RF-07.4 Filtrar por tipo (escritorio) · RF-07.5 Generación automática
// (los avisos los crea dbo.sp_generar_notificaciones al abrir la pantalla y cada hora).
import { useState } from 'react';
import { Link } from 'react-router';
import { TIPOS_NOTIFICACION, type Notificacion, type TipoNotificacion } from '@muchotexto/shared';
import { useMarcarLeida, useMarcarTodas, useNotificaciones } from '../../api/avisos';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { dia } from '../../ui/formato';

const estilo: Record<TipoNotificacion, { icono: string; fondo: string }> = {
  V: { icono: '⏰', fondo: 'bg-amber-100' },
  R: { icono: '📚', fondo: 'bg-green-100' },
  M: { icono: '⚠️', fondo: 'bg-red-100' },
  D: { icono: '🏷️', fondo: 'bg-sky-100' },
  G: { icono: '🔔', fondo: 'bg-stone-100' },
};

// A dónde lleva cada aviso (RF-07.2).
function destino(n: Notificacion): { texto: string; a: string } | null {
  switch (n.tipo) {
    case 'V':
      return { texto: 'Ver mis préstamos', a: '/mis-prestamos' };
    case 'M':
      return { texto: 'Ver mis préstamos y multas', a: '/mis-prestamos' };
    case 'R':
      return { texto: 'Ver mis reservas', a: '/mis-reservas' };
    case 'D':
      return n.referencia_id ? { texto: 'Ver el libro', a: `/libros/${n.referencia_id}` } : { texto: 'Ver mi lista de deseos', a: '/deseos' };
    default:
      return null;
  }
}

function hace(iso: string) {
  const minutos = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutos < 1) return 'ahora';
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 24 * 60) return `hace ${Math.floor(minutos / 60)} h`;
  if (minutos < 7 * 24 * 60) return `hace ${Math.floor(minutos / (24 * 60))} d`;
  return dia(iso);
}

export function Notificaciones() {
  const datos = useNotificaciones();
  const marcarLeida = useMarcarLeida();
  const marcarTodas = useMarcarTodas();
  const [filtro, setFiltro] = useState<TipoNotificacion | null>(null);
  const [abierta, setAbierta] = useState<number | null>(null);

  if (datos.isPending) return <Cargando />;
  if (datos.isError) return <Mensaje tipo="error">{datos.error.message}</Mensaje>;
  const { no_leidas, lista } = datos.data;
  const visibles = filtro ? lista.filter((n) => n.tipo === filtro) : lista;
  const tipos = (Object.keys(TIPOS_NOTIFICACION) as TipoNotificacion[]).filter((t) => lista.some((n) => n.tipo === t));

  function abrir(n: Notificacion) {
    setAbierta(abierta === n.notificacion_id ? null : n.notificacion_id);
    if (!n.leida) marcarLeida.mutate(n.notificacion_id);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Notificaciones</h1>
          <p className="text-sm text-stone-600">
            {no_leidas === 0 ? 'Estás al día.' : no_leidas === 1 ? 'Tienes 1 aviso sin leer.' : `Tienes ${no_leidas} avisos sin leer.`}
          </p>
        </div>
        {/* RF-07.3 Marcar todo como leído */}
        <Boton type="button" disabled={no_leidas === 0 || marcarTodas.isPending} onClick={() => marcarTodas.mutate()}>
          {marcarTodas.isPending ? 'Marcando…' : 'Marcar todo como leído'}
        </Boton>
      </header>

      {marcarTodas.isError && <Mensaje tipo="error">{marcarTodas.error.message}</Mensaje>}

      {/* RF-07.4 Filtrar por tipo (escritorio) */}
      {tipos.length > 1 && (
        <div className="hidden flex-wrap gap-2 md:flex" role="group" aria-label="Filtrar por tipo">
          {[null, ...tipos].map((t) => (
            <button
              key={t ?? 'todas'}
              type="button"
              aria-pressed={filtro === t}
              onClick={() => setFiltro(t)}
              className={`rounded-full border px-3 py-1 text-sm ${filtro === t ? 'border-boton bg-boton font-semibold text-boton-texto' : 'border-stone-300 bg-white hover:bg-stone-100'}`}
            >
              {t ? `${estilo[t].icono} ${TIPOS_NOTIFICACION[t]}` : 'Todas'}
              <span className="ml-1 opacity-60">{t ? lista.filter((n) => n.tipo === t).length : lista.length}</span>
            </button>
          ))}
        </div>
      )}

      {/* RF-07.1 Lista de avisos */}
      {visibles.length === 0 ? (
        <Vacio emoji="🔔">{filtro ? 'No tienes avisos de este tipo.' : 'Estás al día. Ni una campanita pendiente.'}</Vacio>
      ) : (
        <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {visibles.map((n) => {
            const ir = destino(n);
            const expandida = abierta === n.notificacion_id;
            return (
              <li key={n.notificacion_id} className={n.leida ? '' : 'bg-amber-50/40'}>
                {/* RF-07.2 Abrir un aviso */}
                <button type="button" onClick={() => abrir(n)} aria-expanded={expandida} className="flex w-full items-start gap-3 p-4 text-left hover:bg-stone-50">
                  <span aria-hidden className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${estilo[n.tipo].fondo}`}>
                    {estilo[n.tipo].icono}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className={n.leida ? 'text-stone-800' : 'font-semibold'}>{n.titulo}</span>
                      <span className="shrink-0 text-xs text-stone-500">{hace(n.fecha_envio)}</span>
                    </span>
                    <span className={`mt-0.5 block text-sm text-stone-600 ${expandida ? '' : 'line-clamp-1'}`}>{n.mensaje}</span>
                  </span>
                  {!n.leida && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" aria-label="Sin leer" />}
                </button>
                {expandida && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-4 pl-[4.25rem] text-sm">
                    <span className="text-xs text-stone-500">
                      {TIPOS_NOTIFICACION[n.tipo]} · {dia(n.fecha_envio)}
                    </span>
                    {ir && (
                      <Link to={ir.a} className="rounded-xl bg-boton px-3 py-1.5 font-semibold text-boton-texto hover:bg-stone-700">
                        {ir.texto}
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
