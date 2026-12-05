// Hooks de la pantalla 11 · Audiolibro. Rutas reales.
import { useMutation, useQuery } from '@tanstack/react-query';
import type { Escucha } from '@muchotexto/shared';
import { ErrorApi, pedir } from './cliente';

export function useEscucha(recursoId: number) {
  return useQuery({
    queryKey: ['mi-cuenta', 'escucha', recursoId],
    queryFn: () => pedir<Escucha>(`/mi-cuenta/audiolibros/${recursoId}`),
    enabled: recursoId > 0,
    retry: (intentos, error) => !(error instanceof ErrorApi) && intentos < 2,
    refetchOnWindowFocus: false,
  });
}

// RF-11.6 Guardar el segundo exacto (dbo.sp_guardar_progreso_lectura).
export function useGuardarPosicion(recursoId: number) {
  return useMutation({
    mutationFn: (segundo: number) =>
      pedir<unknown>(`/mi-cuenta/biblioteca-digital/${recursoId}/progreso`, {
        method: 'PATCH',
        body: JSON.stringify({ posicion: Math.floor(segundo) }),
        keepalive: true, // para que se guarde aunque se cierre la pestaña
      }),
  });
}
