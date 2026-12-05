// Pantalla 21 · Usuarios y bitácora (Bloque 4)
// Rutas: /usuarios, /empleados y /auditoria (contratos en
// packages/shared/src/usuarios-bitacora.ts). Cada cambio queda en la
// bitácora (dbo.sp_registrar_auditoria).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CambiarEstadoCuenta,
  CambiarRol,
  ContrasenaRestablecida,
  CrearCuenta,
  Cuenta,
  CuentaCreada,
  Empleado,
  FiltrosBitacora,
  FiltrosCuentas,
  FiltrosEmpleados,
  OpcionesUsuarios,
  PaginaBitacora,
  RegistrarEmpleado,
} from '@muchotexto/shared';
import { pedir } from './cliente';

export const POR_PAGINA_BITACORA = 15;

// Arma ?a=1&b=2 sin los filtros vacíos
const consulta = (f: Record<string, string | number | null | undefined>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== null && v !== undefined && String(v).trim() !== '') q.set(k, String(v).trim());
  return q.toString();
};
const json = (method: string, cuerpo?: unknown): RequestInit => ({ method, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
const refrescar = (qc: ReturnType<typeof useQueryClient>) => qc.invalidateQueries({ queryKey: ['usuarios'] });

export function useOpcionesUsuarios() {
  return useQuery({ queryKey: ['usuarios', 'opciones'], staleTime: Infinity, queryFn: () => pedir<OpcionesUsuarios>('/usuarios/opciones') });
}

// RF-21.1
export function useCuentas(f: FiltrosCuentas) {
  return useQuery({
    queryKey: ['usuarios', 'cuentas', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<Cuenta[]>(`/usuarios?${consulta(f)}`),
  });
}

export function useCuenta(id: number | null) {
  return useQuery({
    queryKey: ['usuarios', 'cuenta', id],
    enabled: id !== null,
    retry: false,
    queryFn: () => pedir<Cuenta>(`/usuarios/${id}`),
  });
}

// RF-21.2 · La contraseña temporal se muestra una sola vez
export function useCrearCuenta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: CrearCuenta) => pedir<CuentaCreada>('/usuarios', json('POST', datos)),
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.3
export function useCambiarRol(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: CambiarRol) => pedir<Cuenta>(`/usuarios/${id}/rol`, json('PATCH', datos)),
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.4 · Al desactivar, la API cierra sus sesiones
export function useCambiarEstadoCuenta(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: CambiarEstadoCuenta) => pedir<Cuenta>(`/usuarios/${id}/estado`, json('PATCH', datos)),
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.5
export function useRestablecerContrasena(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => pedir<ContrasenaRestablecida>(`/usuarios/${id}/restablecer-contrasena`, json('POST')),
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.6
export function useEmpleados(f: FiltrosEmpleados) {
  return useQuery({
    queryKey: ['usuarios', 'empleados', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<Empleado[]>(`/empleados?${consulta(f)}`),
  });
}

// Los empleados sin cuenta se guardan aquí para sugerir su nombre de usuario
const sinCuenta = new Map<number, Empleado>();

// RF-21.2 · Empleados que todavía no tienen cuenta (formulario de nueva cuenta)
export function useEmpleadosSinCuenta() {
  return useQuery({
    queryKey: ['usuarios', 'empleados', 'sin-cuenta'],
    queryFn: async () => {
      const lista = await pedir<Empleado[]>('/empleados?sin_cuenta=1');
      for (const e of lista) sinCuenta.set(e.empleado_id, e);
      return lista;
    },
  });
}

// Como los usuarios de la BD: inicial del nombre + primer apellido (gpineda)
export function sugerirUsuario(empleadoId: number) {
  const e = sinCuenta.get(empleadoId);
  if (!e) return '';
  const partes = e.nombre_completo.split(/\s+/);
  const apellido = partes.length > 2 ? partes[2] : (partes[1] ?? '');
  return ((partes[0]?.[0] ?? '') + apellido)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// RF-21.6 · Persona + empleado; el código (EMP-031) lo pone la API
export function useRegistrarEmpleado() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: RegistrarEmpleado) => pedir<Empleado>('/empleados', json('POST', datos)),
    onSuccess: () => refrescar(qc),
  });
}

// RF-21.7 · Ordenada por fecha, de la más nueva a la más vieja
export function useBitacora(f: FiltrosBitacora) {
  return useQuery({
    queryKey: ['usuarios', 'bitacora', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<PaginaBitacora>(`/auditoria?${consulta(f)}`),
  });
}
