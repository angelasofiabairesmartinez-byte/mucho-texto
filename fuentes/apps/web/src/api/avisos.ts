// Hooks de las pantallas 07 Notificaciones y 12 Lista de deseos. Rutas reales.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ContadorNotificaciones, EstadoDeseo, LibroDeseado, MisNotificaciones, NotificacionesMarcadas } from '@muchotexto/shared';
import { pedir } from './cliente';

const NOTIFICACIONES = ['mi-cuenta', 'notificaciones'];
const DESEOS = ['mi-cuenta', 'deseos'];

// RF-07.1 Lista de avisos.
export function useNotificaciones() {
  return useQuery({ queryKey: NOTIFICACIONES, queryFn: () => pedir<MisNotificaciones>('/mi-cuenta/notificaciones') });
}

// Contador del menú: revisa cada minuto si hay avisos nuevos.
export function useNoLeidas(activo: boolean) {
  return useQuery({
    queryKey: [...NOTIFICACIONES, 'no-leidas'],
    queryFn: () => pedir<ContadorNotificaciones>('/mi-cuenta/notificaciones/no-leidas'),
    enabled: activo,
    refetchInterval: 60_000,
    retry: false,
  });
}

// RF-07.2 Abrir un aviso (queda leído).
export function useMarcarLeida() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => pedir<unknown>(`/mi-cuenta/notificaciones/${id}/leida`, { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTIFICACIONES }),
  });
}

// RF-07.3 Marcar todo como leído.
export function useMarcarTodas() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => pedir<NotificacionesMarcadas>('/mi-cuenta/notificaciones/leer-todas', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTIFICACIONES }),
  });
}

// RF-12.1 Lista de deseos.
export function useDeseos(activo = true) {
  return useQuery({ queryKey: DESEOS, queryFn: () => pedir<LibroDeseado[]>('/mi-cuenta/deseos'), enabled: activo, retry: false });
}

// RF-12.4 Quitar de la lista (para agregar, ver useAlternarDeseo en ficha.ts).
export function useQuitarDeseo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (libroId: number) => pedir<EstadoDeseo>(`/mi-cuenta/deseos/${libroId}`, { method: 'DELETE' }),
    onSuccess: (_r, libroId) => {
      qc.invalidateQueries({ queryKey: DESEOS });
      qc.invalidateQueries({ queryKey: ['libros', libroId, 'ficha'] });
    },
  });
}

// RF-12.2 Avisarme si baja de precio.
export function useCambiarAviso() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ libroId, avisar }: { libroId: number; avisar: boolean }) =>
      pedir<unknown>(`/mi-cuenta/deseos/${libroId}`, { method: 'PATCH', body: JSON.stringify({ avisar }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: DESEOS }),
  });
}
