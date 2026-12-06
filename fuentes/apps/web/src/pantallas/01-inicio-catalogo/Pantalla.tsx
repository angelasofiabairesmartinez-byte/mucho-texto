// Pantalla 01 · Inicio y catálogo (Bloque 3)
// RF-01.1 Búsqueda · RF-01.2 Filtros · RF-01.3 Continuar leyendo · RF-01.4 Recomendaciones
// RF-01.5 Novedades · RF-01.6 Accesos rápidos · RF-01.7 Resumen de préstamos (escritorio)
// Datos reales: búsqueda, filtros, novedades y GET /api/clientes/yo/inicio.
import { useState } from 'react';
import { Link } from 'react-router';
import { useLibros, type FiltrosBusqueda } from '../../api/catalogo';
import { useInicioCliente } from '../../api/clienteInicio';
import { useSesion } from '../../auth/sesion';
import { useCarrito } from '../../carrito/carrito';
import { BookMarked, BookOpen, CalendarDays, ChevronRight, Headphones, Heart, QrCode, Search, ShoppingCart, Sparkles } from 'lucide-react';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Vacio } from '../../ui/Vacio';
import { Etiqueta } from '../../ui/Etiqueta';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';
import { useDemora } from '../../ui/useDemora';
import { Filtros } from './Filtros';
import { TarjetaLibro } from './TarjetaLibro';

export function InicioCatalogo() {
  const [filtros, setFiltros] = useState<FiltrosBusqueda>({});
  const demorados = useDemora(filtros);
  const buscando = Boolean(demorados.buscar || demorados.categoria || demorados.autor || demorados.idioma || demorados.formato);

  const resultados = useLibros({ ...demorados, porPagina: 20 }, buscando);
  const novedades = useLibros({ orden: 'recientes', porPagina: 6 });
  const sesion = useSesion();
  const inicio = useInicioCliente(sesion.rol === 'Cliente');
  const carrito = useCarrito();

  const saludo = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  })();
  const nombre = sesion.nombre.split(' ')[0];

  return (
    <div className={`grid items-start gap-6 ${sesion.rol === 'Cliente' ? 'lg:grid-cols-[1fr_18rem]' : ''}`}>
      <div className="min-w-0 space-y-5">
        {/* RF-01.6 Accesos rápidos */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1>Inicio</h1>
            {nombre && <p className="mt-1 text-sub">{saludo}, {nombre}. ¿Qué vas a leer hoy?</p>}
          </div>
          <nav className="flex gap-2 text-sm" aria-label="Accesos rápidos">
            <Link to="/deseos" className="inline-flex items-center gap-2 rounded-xl border border-borde bg-tarjeta px-3.5 py-2 font-semibold hover:bg-stone-50">
              <Heart size={16} /> <span className="hidden sm:inline">Lista de deseos</span>
            </Link>
            <Link to="/carrito" className="inline-flex items-center gap-2 rounded-xl border border-borde bg-tarjeta px-3.5 py-2 font-semibold hover:bg-stone-50">
              <ShoppingCart size={16} /> <span className="hidden sm:inline">Carrito</span>
              {carrito.cantidad > 0 && <span className="rounded-full bg-amber-100 px-2 text-xs font-bold text-amber-800">{carrito.cantidad}</span>}
            </Link>
          </nav>
        </header>

        {/* RF-01.1 Búsqueda */}
        <label className="flex h-13 items-center gap-3 rounded-2xl border border-borde bg-campo px-4 shadow-suave focus-within:border-cafe">
          <Search size={20} className="shrink-0 text-icono" />
          <input
            type="search"
            value={filtros.buscar ?? ''}
            onChange={(e) => setFiltros({ ...filtros, buscar: e.target.value || undefined })}
            placeholder="Buscar por título, autor o ISBN"
            aria-label="Buscar libros"
            className="h-full w-full bg-transparent text-[15px] focus-visible:shadow-none"
          />
        </label>

        {/* RF-01.2 Filtros */}
        <Filtros filtros={filtros} cambiar={setFiltros} />

        {buscando ? (
          <section className="space-y-3" aria-live="polite">
            <h2 className="text-xl font-semibold">Resultados</h2>
            {resultados.isPending && <Cargando tipo="libro" />}
            {resultados.isError && <Mensaje tipo="error">{resultados.error.message}</Mensaje>}
            {resultados.data?.length === 0 && <Vacio emoji="📚">Ese libro no está… o se esconde muy bien.</Vacio>}
            <div className="grid gap-3 sm:grid-cols-2">
              {resultados.data?.map((l) => <TarjetaLibro key={l.libro_id} libro={l} />)}
            </div>
          </section>
        ) : (
          <>
            {/* RF-01.3 Continuar leyendo (en celular; en escritorio va al lado) */}
            {inicio.data?.continuar_leyendo && <ContinuarLeyendo c={inicio.data.continuar_leyendo} className="lg:hidden" />}

            {/* RF-01.4 Recomendaciones */}
            {inicio.data && inicio.data.recomendaciones.length > 0 && (
              <Tarjeta
                titulo="Recomendados para ti"
                accion={
                  inicio.data.recomendaciones_ia && (
                    <Etiqueta tono="aviso">
                      <Sparkles size={12} /> IA
                    </Etiqueta>
                  )
                }
              >
                <ul className="divide-y divide-stone-100">
                  {inicio.data.recomendaciones.map((r) => (
                    <li key={r.libro_id}>
                      <Link to={`/libros/${r.libro_id}`} className="group flex items-center gap-3 py-3">
                        <Portada titulo={r.titulo} className="h-14 w-10" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold group-hover:underline">{r.titulo}</span>
                          <span className="block text-sm text-stone-600">{r.motivo}</span>
                        </span>
                        <ChevronRight size={16} className="shrink-0 text-icono" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Tarjeta>
            )}

            {/* RF-01.5 Novedades */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Novedades</h2>
              {novedades.isPending && <Cargando tipo="libro" />}
              {novedades.isError && <Mensaje tipo="error">{novedades.error.message}</Mensaje>}
              <div className="grid gap-3 sm:grid-cols-2">
                {novedades.data?.map((l) => <TarjetaLibro key={l.libro_id} libro={l} />)}
              </div>
            </section>
          </>
        )}
      </div>

      {/* RF-01.7 Resumen de préstamos (solo escritorio) */}
      {sesion.rol === 'Cliente' && (
        <aside className="sticky top-8 hidden space-y-4 lg:block">
          {inicio.data && (
            <Tarjeta titulo="Mis préstamos">
              <p className="flex items-baseline gap-2">
                <span className="font-serif text-4xl font-semibold text-titulo">{inicio.data.prestamos_activos}</span>
                <span className="text-sub">de {inicio.data.limite_prestamos} en uso</span>
              </p>
              <div className="mt-2 h-2 rounded-full bg-stone-100">
                <div
                  className="h-2 rounded-full bg-dorado"
                  style={{ width: `${Math.min(100, (inicio.data.prestamos_activos / Math.max(1, inicio.data.limite_prestamos)) * 100)}%` }}
                />
              </div>
              {inicio.data.proximo_vencimiento && (
                <p className="mt-3 text-sm text-sub">
                  Próximo vencimiento: <strong className="text-texto">{inicio.data.proximo_vencimiento.titulo}</strong> el {fecha(inicio.data.proximo_vencimiento.fecha)}
                </p>
              )}
              <Link to="/mis-prestamos" className="mt-3 inline-block text-sm font-semibold text-dorado underline">
                Ver mis préstamos
              </Link>
            </Tarjeta>
          )}
          {inicio.data?.continuar_leyendo && <ContinuarLeyendo c={inicio.data.continuar_leyendo} />}
          <Tarjeta titulo="Accesos rápidos">
            <ul className="divide-y divide-stone-100 text-sm">
              {[
                { a: '/mis-prestamos', t: 'Mis préstamos', I: BookMarked },
                { a: '/mis-reservas', t: 'Mis reservas', I: CalendarDays },
                { a: '/mi-biblioteca', t: 'Mi biblioteca digital', I: BookOpen },
                { a: '/perfil', t: 'Mi credencial QR', I: QrCode },
              ].map(({ a, t, I }) => (
                <li key={a}>
                  <Link to={a} className="flex items-center gap-3 py-2.5 hover:text-cafe">
                    <I size={17} className="text-icono" /> <span className="flex-1">{t}</span> <ChevronRight size={15} className="text-icono" />
                  </Link>
                </li>
              ))}
            </ul>
          </Tarjeta>
        </aside>
      )}
    </div>
  );
}

type Continuar = NonNullable<NonNullable<ReturnType<typeof useInicioCliente>['data']>['continuar_leyendo']>;

// RF-01.3 Continuar leyendo
function ContinuarLeyendo({ c, className = '' }: { c: Continuar; className?: string }) {
  return (
    <Tarjeta titulo="Continuar leyendo" className={className}>
      <div className="flex items-center gap-3">
        <Portada titulo={c.titulo} className="h-16 w-11" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{c.titulo}</p>
          <div className="mt-2 h-2 rounded-full bg-stone-100">
            <div className="h-2 rounded-full bg-cafe" style={{ width: `${c.porcentaje}%` }} />
          </div>
          <p className="mt-1 text-xs text-sub">
            Página {c.pagina_actual} de {c.total_paginas} · {c.porcentaje} %
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Link to={`/leer/${c.recurso_id}?pagina=${c.pagina_actual}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-boton px-3 py-2 text-sm font-semibold text-boton-texto">
          <BookOpen size={15} /> Leer
        </Link>
        {c.recurso_audio_id && (
          <Link to={`/escuchar/${c.recurso_audio_id}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-borde px-3 py-2 text-sm font-semibold">
            <Headphones size={15} /> Escuchar
          </Link>
        )}
      </div>
    </Tarjeta>
  );
}
