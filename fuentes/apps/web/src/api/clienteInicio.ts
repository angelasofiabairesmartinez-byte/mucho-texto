import { useQuery } from '@tanstack/react-query';
import type { InicioCliente } from '@muchotexto/shared';
import { pedir } from './cliente';

// Pantalla 01 · GET /api/clientes/yo/inicio (RF-01.3, RF-01.4, RF-01.7)
export function useInicioCliente(activo = true) {
  return useQuery({ queryKey: ['clientes', 'yo', 'inicio'], queryFn: () => pedir<InicioCliente>('/clientes/yo/inicio'), enabled: activo });
}
