// Pantalla 17 · Catálogo e inventario (Bloque 4)
// Rutas: GET /inventario/opciones y /inventario/libros, POST /libros,
// GET /libros/:id/inventario, PUT y DELETE /libros/:id, ejemplares,
// incidencias y movimientos (POST /inventario/movimientos).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CambiarEstadoEjemplar,
  CambiarEstadoIncidencia,
  DatosLibro,
  Ejemplar,
  FiltrosInventario,
  Incidencia,
  LibroDetalle,
  LibroInventario,
  MovimientoInventario,
  MovimientoRegistrado,
  NuevoEjemplar,
  OpcionesInventario,
  RegistrarMovimiento,
  RegistrarMovimientoInventario,
  ReportarIncidencia,
} from '@muchotexto/shared';
import { pedir } from './cliente';

const refrescar = (qc: ReturnType<typeof useQueryClient>) => {
  qc.invalidateQueries({ queryKey: ['inventario'] });
  qc.invalidateQueries({ queryKey: ['caja', 'libros'] }); // pantalla 15
  qc.invalidateQueries({ queryKey: ['empleado'] }); // pantalla 13
};

const OPCIONES = ['inventario', 'opciones'];
const pedirOpciones = () => pedir<OpcionesInventario>('/inventario/opciones');

export function useOpcionesInventario() {
  return useQuery({ queryKey: OPCIONES, staleTime: 5 * 60_000, queryFn: pedirOpciones });
}

// RF-17.3
export function useLibrosInventario(f: FiltrosInventario) {
  const consulta = new URLSearchParams();
  if (f.texto.trim()) consulta.set('texto', f.texto.trim());
  if (f.categoria_id) consulta.set('categoria_id', String(f.categoria_id));
  if (f.solo) consulta.set('solo', f.solo);
  return useQuery({
    queryKey: ['inventario', 'libros', f],
    placeholderData: (anterior) => anterior, // no parpadea al escribir
    queryFn: () => pedir<LibroInventario[]>(`/inventario/libros?${consulta}`),
  });
}

export function useLibroDetalle(id: number) {
  return useQuery({ queryKey: ['inventario', 'detalle', id], retry: false, queryFn: () => pedir<LibroDetalle>(`/libros/${id}/inventario`) });
}

// RF-17.1 · dbo.sp_registrar_libro
export function useRegistrarLibro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: DatosLibro) => pedir<LibroDetalle>('/libros', { method: 'POST', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.2 · dbo.sp_editar_libro
export function useEditarLibro(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: DatosLibro) => pedir<LibroDetalle>(`/libros/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.2 · dbo.sp_eliminar_libro: solo un libro sin ejemplares ni historial
export function useEliminarLibro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => pedir<null>(`/libros/${id}`, { method: 'DELETE' }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.4
export function useEjemplares(libroId: number) {
  return useQuery({ queryKey: ['inventario', 'ejemplares', libroId], queryFn: () => pedir<Ejemplar[]>(`/libros/${libroId}/ejemplares`) });
}

// RF-17.4 · dbo.sp_registrar_ejemplar: queda en la sucursal del empleado y suma 1 a su stock
export function useAgregarEjemplar(libroId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: NuevoEjemplar) =>
      pedir<{ ejemplar_id: number; cantidad_disponible: number }>(`/libros/${libroId}/ejemplares`, { method: 'POST', body: JSON.stringify(datos) })
        .then((r) => r.ejemplar_id),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.4 · dbo.sp_cambiar_estado_ejemplar
export function useCambiarEstadoEjemplar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ejemplar_id, ...datos }: CambiarEstadoEjemplar & { ejemplar_id: number }) =>
      pedir<null>(`/ejemplares/${ejemplar_id}`, { method: 'PATCH', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.5
export function useIncidencias(libroId: number) {
  return useQuery({ queryKey: ['inventario', 'incidencias', libroId], queryFn: () => pedir<Incidencia[]>(`/libros/${libroId}/incidencias`) });
}

// RF-17.5 · dbo.sp_registrar_incidencia
export function useReportarIncidencia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (datos: ReportarIncidencia) =>
      pedir<{ incidencia_id: number }>('/incidencias', { method: 'POST', body: JSON.stringify(datos) }).then((r) => r.incidencia_id),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.5 · dbo.sp_actualizar_incidencia
export function useCambiarEstadoIncidencia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ incidencia_id, ...datos }: CambiarEstadoIncidencia & { incidencia_id: number }) =>
      pedir<null>(`/incidencias/${incidencia_id}`, { method: 'PATCH', body: JSON.stringify(datos) }),
    onSuccess: () => refrescar(qc),
  });
}

// RF-17.6
export function useMovimientos(libroId: number) {
  return useQuery({ queryKey: ['inventario', 'movimientos', libroId], queryFn: () => pedir<MovimientoInventario[]>(`/libros/${libroId}/movimientos`) });
}

// RF-17.6 · dbo.sp_registrar_movimiento_inventario en la sucursal del empleado
export function useRegistrarMovimiento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: RegistrarMovimiento) => {
      const { sucursal } = await qc.fetchQuery({ queryKey: OPCIONES, queryFn: pedirOpciones, staleTime: 5 * 60_000 });
      const cuerpo: RegistrarMovimientoInventario = {
        sucursalId: sucursal.id,
        libroId: m.libro_id,
        tipoMovimiento: m.tipo_movimiento,
        cantidad: m.cantidad,
        ejemplarId: m.ejemplar_id,
        observacion: m.observacion,
        sucursalDestinoId: m.sucursal_destino_id,
      };
      return pedir<MovimientoRegistrado>('/inventario/movimientos', { method: 'POST', body: JSON.stringify(cuerpo) });
    },
    onSuccess: () => refrescar(qc),
  });
}
