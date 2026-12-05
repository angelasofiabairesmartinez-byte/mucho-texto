// Pantalla 16 · Clientes y credenciales (Bloque 4)
// Rutas: GET /tipos-cliente, GET y POST /clientes, GET, PUT y DELETE
// /clientes/:id, POST /clientes/:id/credencial, GET /clientes/:id/historial
// y GET /credenciales/:id/cliente (QR del carnet).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CambiarCredencial,
  ClienteDetalle,
  ClienteFila,
  ClienteRegistrado,
  CredencialActualizada,
  DatosCliente,
  FiltrosClientes,
  MovimientoCliente,
  RegistrarCliente,
  TipoCliente,
} from '@muchotexto/shared';
import type { Carnet } from '../ui/EscanerCodigo';
import { pedir } from './cliente';

const refrescar = (qc: ReturnType<typeof useQueryClient>) => {
  qc.invalidateQueries({ queryKey: ['clientes'] });
  qc.invalidateQueries({ queryKey: ['mostrador'] }); // pantalla 14
  qc.invalidateQueries({ queryKey: ['caja'] }); // pantalla 15
  qc.invalidateQueries({ queryKey: ['empleado'] }); // pantalla 13
};

export function useTiposCliente() {
  return useQuery({ queryKey: ['clientes', 'tipos'], staleTime: Infinity, queryFn: () => pedir<TipoCliente[]>('/tipos-cliente') });
}

// RF-16.2 · Busca en nombre, correo, teléfono y número de cliente
export function useClientes(f: FiltrosClientes) {
  const consulta = new URLSearchParams();
  if (f.texto.trim()) consulta.set('texto', f.texto.trim());
  if (f.tipo_cliente_id) consulta.set('tipo', String(f.tipo_cliente_id));
  if (f.credencial) consulta.set('credencial', f.credencial);
  return useQuery({
    queryKey: ['clientes', 'lista', f],
    placeholderData: (anterior) => anterior, // no parpadea al escribir
    queryFn: () => pedir<ClienteFila[]>(`/clientes?${consulta}`),
  });
}

// RF-16.3, RF-16.5
export function useClienteDetalle(id: number | null) {
  return useQuery({
    queryKey: ['clientes', 'detalle', id],
    enabled: id !== null,
    retry: false,
    queryFn: () => pedir<ClienteDetalle>(`/clientes/${id}`),
  });
}

// Abrir un cliente con el QR de su carnet o su número (RF-16.2)
export function useBuscarPorCarnet() {
  return useMutation({
    mutationFn: ({ tipo, id }: Carnet) =>
      pedir<{ cliente_id: number }>(tipo === 'credencial' ? `/credenciales/${id}/cliente` : `/clientes/${id}`).then((r) => r.cliente_id),
  });
}

// RF-16.6
export function useHistorialCliente(id: number) {
  return useQuery({
    queryKey: ['clientes', 'historial', id],
    queryFn: () => pedir<MovimientoCliente[]>(`/clientes/${id}/historial`),
  });
}

// RF-16.1
export function useRegistrarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: RegistrarCliente) => pedir<ClienteRegistrado>('/clientes', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-16.3
export function useEditarCliente(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: DatosCliente) => pedir<ClienteDetalle>(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-16.4 · Baja: el cliente ya no puede entrar a la app; su historial se conserva
export function useEliminarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => pedir<null>(`/clientes/${id}`, { method: 'DELETE' }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-16.5
export function useCambiarCredencial(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: CambiarCredencial) =>
      pedir<CredencialActualizada>(`/clientes/${id}/credencial`, { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}
