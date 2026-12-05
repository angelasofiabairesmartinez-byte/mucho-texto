// Pantalla 22 · Ajustes (Bloque 4)
// Rutas: GET /ajustes y PUT /ajustes (contratos en packages/shared/src/ajustes.ts).
// La pantalla trabaja sobre un borrador y al guardar manda solo las filas
// nuevas o cambiadas; la API las guarda en UNA transacción.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Ajustes, AjustesGuardados, GuardarAjustes } from '@muchotexto/shared';
import { pedir } from './cliente';

export function useAjustes() {
  return useQuery({ queryKey: ['ajustes'], staleTime: Infinity, queryFn: () => pedir<Ajustes>('/ajustes') });
}

// RF-22.6
export function useGuardarAjustes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cambios: GuardarAjustes) => pedir<AjustesGuardados>('/ajustes', { method: 'PUT', body: JSON.stringify(cambios) }),
    onSuccess: (r) => {
      qc.setQueryData(['ajustes'], r.ajustes);
      qc.invalidateQueries({ queryKey: ['usuarios', 'bitacora'] }); // la bitácora de la pantalla 21 ve los cambios
      qc.invalidateQueries({ queryKey: ['caja'] }); // descuentos, impuestos y formas de pago de la caja
      qc.invalidateQueries({ queryKey: ['inventario', 'opciones'] });
      qc.invalidateQueries({ queryKey: ['clientes', 'tipos'] });
    },
  });
}
