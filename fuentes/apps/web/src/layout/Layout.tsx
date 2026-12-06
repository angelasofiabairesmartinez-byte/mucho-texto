import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Banknote,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Boxes,
  CalendarDays,
  Heart,
  House,
  LibraryBig,
  LogOut,
  Menu as IconoMenu,
  QrCode,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { menu, type ItemMenu } from './menu';
import { useSesion } from '../auth/sesion';
import { useNoLeidas } from '../api/avisos';
import { SelectorTema } from '../ui/tema';
import { LetrasFlotantes } from '../ui/LetrasFlotantes';

const ICONOS: Record<string, LucideIcon> = {
  '/': House,
  '/carrito': ShoppingCart,
  '/mis-prestamos': BookMarked,
  '/mis-reservas': CalendarDays,
  '/notificaciones': Bell,
  '/perfil': QrCode,
  '/mi-biblioteca': BookOpen,
  '/deseos': Heart,
  '/empleado': House,
  '/empleado/prestamos': BookMarked,
  '/empleado/caja': Banknote,
  '/empleado/clientes': Users,
  '/empleado/inventario': Boxes,
  '/admin': BarChart3,
  '/admin/compras': Truck,
  '/admin/digital': LibraryBig,
  '/admin/usuarios': ShieldCheck,
  '/admin/ajustes': Settings,
};

const GRUPOS: ItemMenu['grupo'][] = ['Cliente', 'Empleado', 'Administración'];

export function Layout() {
  const sesion = useSesion();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [abierto, setAbierto] = useState(false);
  const esCliente = sesion.rol === 'Cliente';

  // RF-07.1 Avisos sin leer junto a "Notificaciones" (solo clientes).
  const noLeidas = useNoLeidas(esCliente).data?.no_leidas ?? 0;

  // El menú del celular se cierra al cambiar de pantalla.
  useEffect(() => setAbierto(false), [pathname]);

  const visibles = menu.filter(
    (m) =>
      m.ruta !== '/entrar' &&
      !m.ruta.includes(':') &&
      (sesion.rol === 'Administrador' || m.roles.length === 0 || m.roles.includes(sesion.rol)),
  );
  const actual = menu.find((m) => (m.ruta === '/' ? pathname === '/' : pathname === m.ruta || pathname.startsWith(`${m.ruta}/`)));

  async function cerrarSesion() {
    await sesion.cerrarSesion();
    navigate('/entrar', { replace: true });
  }

  const contador = (n: number) =>
    n > 0 ? (
      <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-dorado px-1.5 text-[11px] font-bold text-[#1d1611]" aria-label={`${n} sin leer`}>
        {n > 99 ? '99+' : n}
      </span>
    ) : null;

  const navegacion = (
    <nav className="flex flex-col gap-0.5" aria-label="Menú principal">
      {GRUPOS.map((g) => {
        const items = visibles.filter((m) => m.grupo === g);
        if (items.length === 0) return null;
        return (
          <div key={g} className="flex flex-col gap-0.5">
            <p className="mx-3 mt-2.5 mb-1 text-[10.5px] font-semibold tracking-[0.12em] text-sub uppercase">{g}</p>
            {items.map((m) => {
              const Icono = ICONOS[m.ruta] ?? BookOpen;
              return (
                <NavLink
                  key={m.ruta}
                  to={m.ruta}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-[7px] text-[13px] leading-tight whitespace-nowrap transition ${
                      isActive ? 'bg-boton font-semibold text-boton-texto shadow-sm' : 'text-texto hover:bg-stone-50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icono size={17} className={isActive ? '' : 'text-icono'} />
                      <span className="truncate">{m.etiqueta}</span>
                      {m.ruta === '/notificaciones' && contador(noLeidas)}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        );
      })}
    </nav>
  );

  const panel = (
    <div className="flex h-full flex-col gap-3">
      <Link to="/" className="flex items-center gap-3 px-1">
        <img src="/logo.png" alt="" className="w-10" />
        <span className="font-serif text-[13px] font-semibold tracking-[0.16em] text-cafe">
          MUCHO <span className="text-dorado">TEXTO</span>
        </span>
      </Link>


      <div className="-mx-1 flex-1 overflow-y-auto px-1">{navegacion}</div>

      <div className="space-y-2.5 border-t border-borde pt-3">
        <div className="flex items-center gap-3 rounded-2xl bg-stone-50 p-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-borde bg-stone-100">
            <img src="/avatar.png" alt="" className="w-7" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{sesion.nombre}</span>
            <span className="block text-xs text-sub">{sesion.rol}</span>
          </span>
          <button type="button" onClick={cerrarSesion} aria-label="Cerrar sesión" title="Cerrar sesión" className="grid h-8 w-8 place-items-center rounded-lg text-sub hover:bg-stone-100 hover:text-texto">
            <LogOut size={16} />
          </button>
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-sub">Tema</span>
          <SelectorTema />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-borde bg-tarjeta px-3.5 py-4 md:block">{panel}</aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-borde bg-tarjeta px-4 py-3 md:hidden">
        <img src="/logo.png" alt="" className="w-8" />
        <p className="flex-1 truncate font-serif text-base font-semibold text-titulo">{actual?.etiqueta ?? 'Mucho Texto'}</p>
        {esCliente && (
          <Link to="/notificaciones" aria-label="Notificaciones" className="relative grid h-9 w-9 place-items-center rounded-xl border border-borde">
            <Bell size={18} />
            {noLeidas > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-dorado px-1 text-[10.5px] font-bold text-[#1d1611]">
                {noLeidas > 99 ? '99+' : noLeidas}
              </span>
            )}
          </Link>
        )}
        <button type="button" onClick={() => setAbierto(true)} aria-label="Abrir el menú" className="grid h-9 w-9 place-items-center rounded-xl border border-borde">
          <IconoMenu size={18} />
        </button>
      </header>

      {abierto && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Cerrar el menú" onClick={() => setAbierto(false)} className="absolute inset-0 bg-black/40" />
          <aside className="absolute inset-y-0 left-0 w-[82%] max-w-72 bg-tarjeta px-4 py-5 shadow-xl">
            <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar el menú" className="absolute top-4 right-3 grid h-8 w-8 place-items-center rounded-lg text-sub">
              <X size={18} />
            </button>
            {panel}
          </aside>
        </div>
      )}

      <main className="relative min-w-0 flex-1">
        <div className="pointer-events-none sticky top-0 -mb-[100dvh] h-[100dvh]">
          <LetrasFlotantes opacidad={0.09} />
        </div>
        <div className="relative p-4 pb-24 md:p-8">
          <Outlet />
        </div>
      </main>

      <a
        href="/manual/index.html"
        target="_blank"
        rel="noreferrer"
        aria-label="Abrir el manual de usuario"
        title="Manual de usuario"
        className="fixed right-4 bottom-4 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-boton font-serif text-xl font-bold text-boton-texto shadow-lg md:right-6 md:bottom-6"
      >
        ?
      </a>
    </div>
  );
}
