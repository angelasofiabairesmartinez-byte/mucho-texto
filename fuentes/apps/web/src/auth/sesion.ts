
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authClient } from './auth-client';

type Perfil = {
  usuarioId: number;
  rol: string;
  empleadoId?: number;
  clienteId?: number;
};

type EstadoRegistro = {
  registroPendiente: boolean;
};

export function useSesion() {
  const auth = authClient.useSession();
  const qc = useQueryClient();

  const estadoRegistro = useQuery({
    queryKey: ['estado-registro', auth.data?.user.id],
    queryFn: async (): Promise<EstadoRegistro> => {
      const respuesta = await fetch('/api/registro/estado', {
        credentials: 'include',
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo verificar el estado del registro');
      }

      const resultado = await respuesta.json();
      return resultado.data;
    },
    enabled: !!auth.data,
    retry: false,
  });

  const registroPendiente =
    estadoRegistro.data?.registroPendiente === true;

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
    enabled:
      !!auth.data &&
      estadoRegistro.data?.registroPendiente === false,
    retry: false,
  });

  return {
    nombre: auth.data?.user.name ?? '',
    rol: perfil.data?.rol ?? '',
    usuarioId: perfil.data?.usuarioId,
    empleadoId: perfil.data?.empleadoId,
    clienteId: perfil.data?.clienteId,
    registroPendiente,
    cargando:
      auth.isPending ||
      (!!auth.data && estadoRegistro.isPending) ||
      (!!auth.data &&
        estadoRegistro.data?.registroPendiente === false &&
        perfil.isPending),
    autenticado: !!auth.data && !!perfil.data,
    error: auth.error ?? estadoRegistro.error ?? perfil.error,
    // Al salir se borra lo que se cargó con esa cuenta
    cerrarSesion: async () => {
      const resultado = await authClient.signOut();
      qc.clear();
      return resultado;
    },
  };
}
