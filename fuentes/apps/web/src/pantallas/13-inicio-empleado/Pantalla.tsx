// Pantalla 13 · Inicio del empleado (Bloque 4)
// RF-13.1 Datos de la sesión · RF-13.2 Accesos rápidos · RF-13.3 Pendientes del día
// RF-13.4 Por atender · RF-13.5 Menú según el rol
// MOCK por ahora: ver src/api/inicioEmpleado.ts.
import { Link } from 'react-router';
import type { CasoPorAtender } from '@muchotexto/shared';
import { useInicioEmpleado } from '../../api/inicioEmpleado';
import { useSesion } from '../../auth/sesion';
import { menu } from '../../layout/menu';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';

// RF-13.5 · Misma regla que el menú lateral (layout/Layout.tsx) y RutaProtegida
function puedeAbrir(ruta: string, rol: string) {
  const item = menu.find((m) => m.ruta === ruta);
  return !!item && (rol === 'Administrador' || item.roles.length === 0 || item.roles.includes(rol));
}

const tipos: Record<CasoPorAtender['tipo'], { texto: string; tono: 'neutro' | 'info' | 'exito' | 'aviso' }> = {
  ATRASO: { texto: 'Atraso', tono: 'aviso' },
  MULTA: { texto: 'Multa', tono: 'aviso' },
  CREDENCIAL: { texto: 'Credencial', tono: 'info' },
  STOCK: { texto: 'Stock', tono: 'info' },
  RESERVA: { texto: 'Reserva', tono: 'neutro' },
};

const hoyLargo = () => {
  const t = new Date().toLocaleDateString('es-HN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return t.charAt(0).toUpperCase() + t.slice(1); // "Martes, 1 de diciembre de 2026"
};

const saludo = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Buenos días' : h < 18 ? 'Buenas tardes' : 'Buenas noches';
};

export function InicioEmpleado() {
  const sesion = useSesion();
  const inicio = useInicioEmpleado(sesion.nombre);

  // RF-13.2 Accesos rápidos: pantallas del mostrador y la administración que el rol puede abrir
  const accesos = menu.filter((m) => (m.grupo === 'Empleado' || m.grupo === 'Administración') && m.ruta !== '/empleado' && puedeAbrir(m.ruta, sesion.rol));

  if (inicio.isPending) return <Mensaje>Cargando…</Mensaje>;
  if (inicio.isError) return <Mensaje tipo="error">{inicio.error.message}</Mensaje>;
  const { empleado, pendientes, por_atender } = inicio.data;

  // RF-13.3 / RF-13.4 · Solo lo que el rol puede atender
  const misPendientes = pendientes.filter((p) => p.cantidad > 0 && puedeAbrir(p.ruta, sesion.rol));
  const misCasos = por_atender.filter((c) => puedeAbrir(c.ruta, sesion.rol));

  return (
    <div className="max-w-5xl space-y-6">
      {/* RF-13.1 Datos de la sesión */}
      <header className="space-y-1">
        <p className="text-sm text-stone-500">{hoyLargo()}</p>
        <h1 className="text-xl font-semibold">
          {saludo()}, {empleado.nombre_completo.split(' ')[0]}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
          <Etiqueta tono="info">{sesion.rol || empleado.cargo}</Etiqueta>
          <span>{empleado.sucursal}</span>
          {empleado.ultimo_acceso && (
            <span className="text-stone-400">
              Último acceso: {fecha(empleado.ultimo_acceso)}{' '}
              {new Date(empleado.ultimo_acceso).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </header>

      {/* RF-13.3 Pendientes del día */}
      <section aria-labelledby="pendientes" className="space-y-3">
        <h2 id="pendientes" className="font-semibold">Pendientes del día</h2>
        {misPendientes.length === 0 ? (
          <Mensaje tipo="exito">No tienes pendientes hoy.</Mensaje>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {misPendientes.map((p) => (
              <Link
                key={p.clave}
                to={p.ruta}
                className="rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
              >
                <p className={`text-2xl font-semibold ${p.urgente ? 'text-red-700' : ''}`}>{p.cantidad}</p>
                <p className="text-sm text-stone-600">{p.texto}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        {/* RF-13.4 Por atender */}
        <Tarjeta titulo="Por atender">
          {misCasos.length === 0 ? (
            <p className="text-sm text-stone-500">Nada por atender.</p>
          ) : (
            <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
              {misCasos.map((c) => (
                <li key={c.id}>
                  <Link to={c.ruta} className="flex items-start justify-between gap-3 px-3 py-2 hover:bg-stone-50">
                    <div className="min-w-0">
                      <p className="font-medium">{c.titulo}</p>
                      <p className="text-xs text-stone-500">{c.detalle}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Etiqueta tono={tipos[c.tipo].tono}>{tipos[c.tipo].texto}</Etiqueta>
                      <span className="text-xs text-stone-400">{fecha(c.fecha)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        {/* RF-13.2 Accesos rápidos · RF-13.5 según el rol */}
        <Tarjeta titulo="Accesos rápidos">
          {accesos.length === 0 ? (
            <p className="text-sm text-stone-500">Tu rol no tiene pantallas del mostrador.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {accesos.map((m) => (
                <Link
                  key={m.ruta}
                  to={m.ruta}
                  className="flex min-h-16 flex-col justify-between rounded-md border border-stone-200 px-3 py-2 text-sm hover:border-stone-400 hover:bg-stone-50"
                >
                  <span className="text-xs text-stone-400">{m.numero}</span>
                  <span className="font-medium">{m.etiqueta}</span>
                  {!m.componente && <span className="text-xs text-stone-400">Próximamente</span>}
                </Link>
              ))}
            </div>
          )}
        </Tarjeta>
      </div>
    </div>
  );
}
