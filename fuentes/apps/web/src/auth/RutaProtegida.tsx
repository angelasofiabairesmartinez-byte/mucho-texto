

import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSesion } from './sesion';
import { Mensaje } from '../ui/Mensaje';

export function RutaProtegida({
  roles,
  children,
}: {
  roles: string[];
  children: ReactNode;
}) {
  const sesion = useSesion();
  const location = useLocation();

  if (sesion.cargando) {
    return <Mensaje tipo="info">Comprobando sesión...</Mensaje>;
  }

  if (sesion.error) {
    return (
      <Mensaje tipo="error">
        No se pudo verificar tu cuenta. Intenta iniciar sesión nuevamente.
      </Mensaje>
    );
  }

  if (sesion.registroPendiente) {
    return <Navigate to="/completar-registro" replace />;
  }

  // Las rutas sin roles definidos son públicas.
  if (roles.length === 0) {
    return <>{children}</>;
  }

  if (!sesion.autenticado) {
    return (
      <Navigate
        to="/entrar"
        state={{ from: location }}
        replace
      />
    );
  }

  if (!sesion.rol) {
    return <Mensaje tipo="info">Cargando permisos...</Mensaje>;
  }

  if (!roles.includes(sesion.rol) && sesion.rol !== 'Administrador') {
    return (
      <Mensaje tipo="error">
        No tienes permiso para ver esta pantalla.
      </Mensaje>
    );
  }

  return <>{children}</>;
}
