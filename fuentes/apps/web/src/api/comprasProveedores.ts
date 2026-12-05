// Pantalla 19 · Compras y proveedores (Bloque 4)
// Rutas: GET /compras/opciones, /proveedores (y POST, PUT, DELETE),
// GET /compras/libros, POST /compras/proveedor, GET /compras y /compras/:id.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CompraDetalle,
  CompraProveedorRegistrada,
  CompraResumen,
  DatosProveedor,
  FiltrosCompras,
  LibroCompra,
  OpcionesCompras,
  Proveedor,
  RegistrarCompraProveedor,
} from '@muchotexto/shared';
import { pedir } from './cliente';

const refrescar = (qc: ReturnType<typeof useQueryClient>) => qc.invalidateQueries({ queryKey: ['compras'] });

export function useOpcionesCompras() {
  return useQuery({ queryKey: ['compras', 'opciones'], staleTime: 5 * 60_000, queryFn: () => pedir<OpcionesCompras>('/compras/opciones') });
}

// RF-19.1
export function useProveedores(texto = '') {
  return useQuery({
    queryKey: ['compras', 'proveedores', texto],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<Proveedor[]>(`/proveedores?texto=${encodeURIComponent(texto.trim())}`),
  });
}

// RF-19.1 · dbo.sp_registrar_proveedor
export function useRegistrarProveedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: DatosProveedor) => pedir<Proveedor>('/proveedores', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-19.1 · dbo.sp_editar_proveedor
export function useEditarProveedor(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: DatosProveedor) => pedir<Proveedor>(`/proveedores/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-19.1 · dbo.sp_eliminar_proveedor: un proveedor con compras no se borra
export function useEliminarProveedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => pedir<null>(`/proveedores/${id}`, { method: 'DELETE' }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-19.2
export function useLibrosCompra(buscar: string, sucursalId: number) {
  const t = buscar.trim();
  return useQuery({
    queryKey: ['compras', 'libros', t.toLowerCase(), sucursalId],
    enabled: t.length > 0,
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<LibroCompra[]>(`/compras/libros?buscar=${encodeURIComponent(t)}&sucursal_id=${sucursalId}`),
  });
}

// RF-19.3 · dbo.sp_registrar_compra_proveedor
export function useRegistrarCompra() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: RegistrarCompraProveedor) =>
      pedir<CompraProveedorRegistrada>('/compras/proveedor', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => {
      refrescar(qc);
      qc.invalidateQueries({ queryKey: ['inventario'] }); // la pantalla 17 ve las existencias nuevas
      qc.invalidateQueries({ queryKey: ['caja', 'libros'] });
    },
  });
}

// RF-19.4
export function useCompras(f: FiltrosCompras) {
  const consulta = new URLSearchParams();
  if (f.proveedor_id) consulta.set('proveedor_id', String(f.proveedor_id));
  if (f.texto.trim()) consulta.set('texto', f.texto.trim());
  return useQuery({
    queryKey: ['compras', 'lista', f],
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<CompraResumen[]>(`/compras?${consulta}`),
  });
}

export function useCompraDetalle(id: number | null) {
  return useQuery({
    queryKey: ['compras', 'detalle', id],
    enabled: id !== null,
    retry: false,
    queryFn: () => pedir<CompraDetalle>(`/compras/${id}`),
  });
}
