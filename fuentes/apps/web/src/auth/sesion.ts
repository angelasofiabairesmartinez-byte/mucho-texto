
import { useQuery } from '@tanstack/react-query';
import { authClient } from './auth-client';

type Perfil = {
  usuarioId: number;
  rol: string;
  empleadoId?: number;
  clienteId?: number;
};

export function useSesion() {
  const auth = authClient.useSession();

  const perfil = useQuery({
    queryKey: ['sesion', auth.data?.user.id],
    queryFn: async (): Promise<Perfil> => {
      const respuesta = await fetch('/api/sesion', {
        credentials: 'include',
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo obtener el perfil del usuario');
      }

      const resultado = await respuesta.json();
      return resultado.data;
    },
    enabled: !!auth.data,
    retry: false,
  });

  return {
    nombre: auth.data?.user.name ?? '',
    rol: perfil.data?.rol ?? '',
    usuarioId: perfil.data?.usuarioId,
    empleadoId: perfil.data?.empleadoId,
    clienteId: perfil.data?.clienteId,
    cargando: auth.isPending || (!!auth.data && perfil.isPending),
    autenticado: !!auth.data && !!perfil.data,
    error: perfil.error,
    cerrarSesion: authClient.signOut,
  };
}
