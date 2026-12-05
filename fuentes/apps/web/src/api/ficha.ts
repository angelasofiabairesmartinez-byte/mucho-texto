import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CrearResena, EstadoDeseo, LibroFicha, ReservaCreada, ResultadoWeb, SolicitudRegistrada } from '@muchotexto/shared';
import { pedir } from './cliente';

// Pantalla 03 · Ficha del libro. Rutas reales:
// GET /api/libros/:id, POST /api/prestamos/solicitudes (dbo.sp_solicitar_prestamo),
// POST /api/mi-cuenta/reservas (dbo.sp_crear_reserva), PUT/DELETE /api/mi-cuenta/deseos/:libroId
// y POST /api/libros/:id/resenas.
export function useFicha(id: number) {
  return useQuery({ queryKey: ['libros', id, 'ficha'], queryFn: () => pedir<LibroFicha>(`/libros/${id}`), enabled: id > 0 });
}

function useInvalidarFicha(id: number) {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['libros', id, 'ficha'] });
    qc.invalidateQueries({ queryKey: ['mi-cuenta'] });
    qc.invalidateQueries({ queryKey: ['clientes', 'yo', 'inicio'] });
  };
}

// RF-03.3 Solicitar préstamo: aparta un ejemplar en la sucursal que elige el cliente.
export type SolicitudConRetiro = SolicitudRegistrada & { sucursal: string; fecha_limite_retiro: string };
export function useSolicitarPrestamo(id: number) {
  const invalidar = useInvalidarFicha(id);
  return useMutation({
    mutationFn: (sucursalId: number) =>
      pedir<SolicitudConRetiro>('/prestamos/solicitudes', { method: 'POST', body: JSON.stringify({ libroId: id, sucursalId }) }),
    onSuccess: invalidar,
  });
}

// RF-03.5 Reservar un libro sin ejemplares disponibles.
export function useReservar(id: number) {
  const invalidar = useInvalidarFicha(id);
  return useMutation({
    mutationFn: () => pedir<ReservaCreada>('/mi-cuenta/reservas', { method: 'POST', body: JSON.stringify({ libroId: id }) }),
    onSuccess: invalidar,
  });
}

// RF-03.8 Lista de deseos: PUT / DELETE /api/mi-cuenta/deseos/:libroId (real)
export function useAlternarDeseo(id: number) {
  const invalidar = useInvalidarFicha(id);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (agregar: boolean) => pedir<EstadoDeseo>(`/mi-cuenta/deseos/${id}`, { method: agregar ? 'PUT' : 'DELETE' }),
    onSuccess: () => {
      invalidar();
      qc.invalidateQueries({ queryKey: ['mi-cuenta', 'deseos'] });
    },
  });
}

// RF-03.9 Escribir una reseña.
export function useCrearResena(id: number) {
  const invalidar = useInvalidarFicha(id);
  return useMutation({
    mutationFn: (datos: CrearResena) => pedir<{ resena_id: number }>(`/libros/${id}/resenas`, { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: invalidar,
  });
}

// Búsqueda en la web con SearXNG (GET /api/libros/:id/web)
export function useBuscarEnLaWeb(id: number, activo: boolean) {
  return useQuery({
    queryKey: ['libros', id, 'web'],
    queryFn: () => pedir<ResultadoWeb[]>(`/libros/${id}/web`),
    enabled: activo && id > 0,
    staleTime: Infinity,
    retry: false,
  });
}
