// Pantalla 14 · Préstamos y devoluciones (Bloque 4)
// Rutas: GET /clientes/:id/mostrador, GET /credenciales/:id/cliente,
// GET /ejemplares/:codigo, POST /prestamos y POST /devoluciones.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ClienteMostrador,
  DevolucionRegistrada,
  EjemplarMostrador,
  PrestamoRegistrado,
  RegistrarDevolucion,
  RegistrarPrestamo,
} from '@muchotexto/shared';
import type { Carnet } from '../ui/EscanerCodigo';
import { ErrorApi, pedir } from './cliente';

// RF-14.1, RF-14.2, RF-14.5 · Busca al cliente por su número o por el QR de su carnet
export function useClienteMostrador(carnet: Carnet | null) {
  return useQuery({
    queryKey: ['mostrador', 'cliente', carnet?.tipo, carnet?.id],
    enabled: carnet !== null,
    // Si no existe, no tiene sentido volver a intentar
    retry: (intentos, error) => !(error instanceof ErrorApi && error.codigo === 'NO_ENCONTRADO') && intentos < 1,
    queryFn: () =>
      pedir<ClienteMostrador>(
        carnet!.tipo === 'credencial' ? `/credenciales/${carnet!.id}/cliente` : `/clientes/${carnet!.id}/mostrador`,
      ),
  });
}

// RF-14.3 · Por código de barras o número del ejemplar
export function useBuscarEjemplar() {
  return useMutation({
    mutationFn: (codigo: string) => pedir<EjemplarMostrador>(`/ejemplares/${encodeURIComponent(codigo.trim())}`),
  });
}

// RF-14.4
export function useRegistrarPrestamo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: RegistrarPrestamo) =>
      pedir<PrestamoRegistrado>('/prestamos', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mostrador'] });
      qc.invalidateQueries({ queryKey: ['empleado'] });
    },
  });
}

// RF-14.6, RF-14.7, RF-14.8
export function useRegistrarDevolucion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: RegistrarDevolucion) =>
      pedir<DevolucionRegistrada>('/devoluciones', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mostrador'] });
      qc.invalidateQueries({ queryKey: ['empleado'] });
    },
  });
}
