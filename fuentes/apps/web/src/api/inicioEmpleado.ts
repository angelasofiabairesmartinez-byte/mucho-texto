// Pantalla 13 · Inicio del empleado (Bloque 4)
// GET /api/empleados/yo/inicio · RF-13.1, RF-13.3, RF-13.4
import { useQuery } from '@tanstack/react-query';
import type { InicioEmpleado } from '@muchotexto/shared';
import { pedir } from './cliente';

export function useInicioEmpleado() {
  return useQuery({
    queryKey: ['empleado', 'inicio'],
    queryFn: () => pedir<InicioEmpleado>('/empleados/yo/inicio'),
  });
}
