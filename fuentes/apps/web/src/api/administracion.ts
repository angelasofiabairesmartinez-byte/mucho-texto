// Pantallas 21 · Usuarios y bitácora y 22 · Ajustes (solo Administrador)
// Rutas /api/admin/... · contratos en packages/shared/src/administracion.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Ajustes,
  CambiarEstadoUsuario,
  CambiarRol,
  Catalogo,
  CrearEmpleado,
  EmpleadoCreado,
  FiltrosBitacora,
  FiltrosUsuarios,
  GuardarCatalogo,
  GuardarDescuento,
  GuardarImpuesto,
  GuardarSucursal,
  GuardarTipoCliente,
  OpcionesUsuarios,
  PaginaBitacora,
  UsuarioFila,
} from '@muchotexto/shared';
import { pedir } from './cliente';

const consulta = (f: Record<string, unknown>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
  return q.toString();
};
const json = (metodo: string, cuerpo: unknown): RequestInit => ({ method: metodo, body: JSON.stringify(cuerpo) });

// ---------- Pantalla 21 ----------
export function useUsuarios(f: FiltrosUsuarios) {
  return useQuery({
    queryKey: ['admin', 'usuarios', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<UsuarioFila[]>(`/admin/usuarios?${consulta(f)}`),
  });
}

export function useOpcionesUsuarios() {
  return useQuery({ queryKey: ['admin', 'usuarios', 'opciones'], staleTime: 5 * 60_000, queryFn: () => pedir<OpcionesUsuarios>('/admin/usuarios/opciones') });
}

function useCambioUsuarios<T>(fn: (datos: T) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'usuarios'] });
      qc.invalidateQueries({ queryKey: ['admin', 'bitacora'] });
    },
  });
}

export const useCrearEmpleado = () =>
  useCambioUsuarios((datos: CrearEmpleado) => pedir<EmpleadoCreado>('/admin/empleados', json('POST', datos)));

export const useCambiarRol = () =>
  useCambioUsuarios(({ usuario_id, ...datos }: CambiarRol & { usuario_id: number }) => pedir(`/admin/usuarios/${usuario_id}/rol`, json('PATCH', datos)));

export const useCambiarEstadoUsuario = () =>
  useCambioUsuarios(({ usuario_id, ...datos }: CambiarEstadoUsuario & { usuario_id: number }) =>
    pedir(`/admin/usuarios/${usuario_id}/estado`, json('PATCH', datos)));

export const useRestablecerContrasena = () =>
  useCambioUsuarios(({ usuario_id, contrasena }: { usuario_id: number; contrasena: string }) =>
    pedir(`/admin/usuarios/${usuario_id}/restablecer-contrasena`, json('POST', { contrasena })));

export function useBitacora(f: FiltrosBitacora) {
  return useQuery({
    queryKey: ['admin', 'bitacora', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<PaginaBitacora>(`/admin/bitacora?${consulta(f)}`),
  });
}

// ---------- Pantalla 22 ----------
export function useAjustes() {
  return useQuery({ queryKey: ['admin', 'ajustes'], queryFn: () => pedir<Ajustes>('/admin/ajustes') });
}

// Crear (sin id) o editar (con id) con el mismo hook
function useGuardar<T>(ruta: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...datos }: T & { id?: number }) => pedir(id ? `/admin/${ruta}/${id}` : `/admin/${ruta}`, json(id ? 'PUT' : 'POST', datos)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'ajustes'] });
      qc.invalidateQueries({ queryKey: ['caja'] }); // descuentos e impuestos de la caja
      qc.invalidateQueries({ queryKey: ['inventario', 'opciones'] });
    },
  });
}

export const useGuardarTipoCliente = () => useGuardar<GuardarTipoCliente>('tipos-cliente');
export const useGuardarDescuento = () => useGuardar<GuardarDescuento>('descuentos');
export const useGuardarImpuesto = () => useGuardar<GuardarImpuesto>('impuestos');
export const useGuardarSucursal = () => useGuardar<GuardarSucursal>('sucursales');
export const useGuardarCatalogo = (catalogo: Catalogo) => useGuardar<GuardarCatalogo>(`catalogos/${catalogo}`);
