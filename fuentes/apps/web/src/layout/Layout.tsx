
import { NavLink, Outlet, useNavigate } from 'react-router';
import { menu } from './menu';
import { useSesion } from '../auth/sesion';
import { Boton } from '../ui/Boton';
import { useNoLeidas } from '../api/avisos';
export function Layout() {
  const sesion = useSesion();
  const navigate = useNavigate();
  // RF-07.1 Avisos sin leer junto a "Notificaciones" (solo clientes).
  const noLeidas = useNoLeidas(sesion.rol === 'Cliente').data?.no_leidas ?? 0;
  const contador = (ruta: string) =>
    ruta === '/notificaciones' && noLeidas > 0 ? (
      <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-semibold text-white" aria-label={`${noLeidas} sin leer`}>
        {noLeidas > 99 ? '99+' : noLeidas}
      </span>
    ) : null;

  const visibles = menu.filter(
    (m) =>
      m.ruta !== '/entrar' &&
      !m.ruta.includes(':') &&
      (
        sesion.rol === 'Administrador' ||
        m.roles.length === 0 ||
        m.roles.includes(sesion.rol)
      ),
  );

  async function cerrarSesion() {
    await sesion.cerrarSesion();
    navigate('/entrar', { replace: true });
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-64 shrink-0 border-r border-stone-200 bg-white p-4 md:block">
        <p className="mb-2 text-lg font-semibold">Mucho Texto</p>

        <div className="mb-4 space-y-2 border-b border-stone-200 pb-4">
          <p className="text-sm font-medium">{sesion.nombre}</p>
          <p className="text-xs text-stone-500">{sesion.rol}</p>
          <Boton
            type="button"
            onClick={cerrarSesion}
            className="w-full"
          >
            Cerrar sesión
          </Boton>
        </div>

        <nav className="space-y-1 text-sm">
          {visibles.map((m) => (
            <NavLink
              key={m.ruta}
              to={m.ruta}
              end
              className={({ isActive }) =>
                `block rounded px-2 py-1.5 ${
                  isActive
                    ? 'bg-stone-900 text-white'
                    : 'hover:bg-stone-100'
                }`
              }
            >
              <span className="mr-2 text-stone-400">{m.numero}</span>
              {m.etiqueta}
              {contador(m.ruta)}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-4 pb-24 md:p-8">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 flex overflow-x-auto border-t border-stone-200 bg-white md:hidden">
        {visibles.slice(0, 5).map((m) => (
          <NavLink
            key={m.ruta}
            to={m.ruta}
            end
            className="flex-1 px-2 py-3 text-center text-xs"
          >
            {m.etiqueta}
            {contador(m.ruta)}
          </NavLink>
        ))}
      </nav>

      <a
        href="/manual/index.html"
        target="_blank"
        rel="noreferrer"
        aria-label="Abrir el manual de usuario"
        title="Manual de usuario"
        className="fixed bottom-20 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-xl font-semibold text-white shadow-lg md:bottom-6"
      >
        ?
      </a>
    </div>
  );
}
