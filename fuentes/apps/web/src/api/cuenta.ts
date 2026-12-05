// Hooks de "mi cuenta" para las pantallas 04, 05, 06, 08, 09 y 10.
// Rutas reales (contratos en packages/shared/src/cuenta.ts).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CompraEnLinea,
  CompraRegistrada,
  CrearNota,
  EditarPerfil,
  Lectura,
  MiBiblioteca,
  MisPrestamos,
  MisReservas,
  NotaLectura,
  OpcionesCompra,
  PaginaTexto,
  PerfilCliente,
  PrestamoRenovado,
  ReservaCancelada,
} from '@muchotexto/shared';
import { ErrorApi, pedir } from './cliente';

// Respuesta de PATCH .../progreso (dbo.sp_guardar_progreso_lectura).
// Cuando Bloque 2 una su PR, usar ProgresoLectura de @muchotexto/shared.
export type ProgresoGuardado = {
  progreso_id: number;
  posicion_actual: number;
  porcentaje: number;
  capitulo_numero: number | null;
  capitulo_titulo: string | null;
};

const redondear = (n: number) => Math.round(n * 100) / 100;

// ------------------------------------------------------------
// Pantalla 04 · Carrito y pago
// ------------------------------------------------------------
export function useOpcionesCompra(libros: number[]) {
  const clave = [...libros].sort((a, b) => a - b);
  return useQuery({
    queryKey: ['mi-cuenta', 'compra', 'opciones', clave],
    queryFn: () => pedir<OpcionesCompra>(`/mi-cuenta/compra/opciones?libros=${clave.join(',')}`),
    enabled: clave.length > 0,
  });
}

// Totales del carrito (RF-04.3), con las mismas reglas de dbo.sp_registrar_venta:
// el descuento es por unidad (PORCENTAJE o MONTO_FIJO, sin pasar del precio) en los
// libros que cubre, y el ISV se calcula por línea sobre el monto con descuento.
export function calcularTotales(
  items: { libro_id: number; precio: number; cantidad: number }[],
  descuento: OpcionesCompra['descuentos'][number] | null,
  porcentajeImpuesto: number,
) {
  let subtotal = 0;
  let rebaja = 0;
  let impuesto = 0;
  for (const i of items) {
    const base = redondear(i.precio * i.cantidad);
    const aplica = descuento && (descuento.libros_aplica === null || descuento.libros_aplica.includes(i.libro_id));
    const porUnidad = !aplica ? 0 : descuento.tipo_descuento === 'PORCENTAJE' ? redondear((i.precio * descuento.valor) / 100) : descuento.valor;
    const linea = redondear(Math.min(porUnidad, i.precio) * i.cantidad);
    subtotal += base;
    rebaja += linea;
    impuesto += redondear(((base - linea) * porcentajeImpuesto) / 100);
  }
  subtotal = redondear(subtotal);
  rebaja = redondear(rebaja);
  impuesto = redondear(impuesto);
  return { subtotal, descuento: rebaja, impuesto, total: redondear(subtotal - rebaja + impuesto) };
}

// RF-04.6 Comprar en línea (dbo.sp_registrar_venta, canal L)
export function useComprar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ totales: _totales, ...compra }: CompraEnLinea & { totales: ReturnType<typeof calcularTotales> }) =>
      pedir<CompraRegistrada>('/mi-cuenta/compras', { method: 'POST', body: JSON.stringify(compra) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 05 · Mis préstamos
// ------------------------------------------------------------
// RF-05.1 a RF-05.5
export function useMisPrestamos() {
  return useQuery({ queryKey: ['mi-cuenta', 'prestamos'], queryFn: () => pedir<MisPrestamos>('/mi-cuenta/prestamos') });
}

// RF-05.3 Renovar (dbo.sp_renovar_prestamo)
export function useRenovarPrestamo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prestamoId: number) => pedir<PrestamoRenovado>(`/mi-cuenta/prestamos/${prestamoId}/renovar`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 06 · Mis reservas
// ------------------------------------------------------------
// RF-06.1 a RF-06.5
export function useMisReservas() {
  return useQuery({ queryKey: ['mi-cuenta', 'reservas'], queryFn: () => pedir<MisReservas>('/mi-cuenta/reservas') });
}

// RF-06.4 Cancelar (dbo.sp_cancelar_reserva)
export function useCancelarReserva() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reservaId: number) => pedir<ReservaCancelada>(`/mi-cuenta/reservas/${reservaId}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 08 · Perfil y credencial QR
// ------------------------------------------------------------
// RF-08.1 a RF-08.4
export function usePerfil() {
  return useQuery({ queryKey: ['mi-cuenta', 'perfil'], queryFn: () => pedir<PerfilCliente>('/mi-cuenta/perfil') });
}

// RF-08.5 Editar correo y teléfonos (queda en historialcliente)
export function useEditarPerfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cambios: EditarPerfil) => pedir<PerfilCliente>('/mi-cuenta/perfil', { method: 'PATCH', body: JSON.stringify(cambios) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'perfil'] }),
  });
}

// ------------------------------------------------------------
// Pantalla 09 · Mi biblioteca digital
// ------------------------------------------------------------
// Conectada: GET /api/mi-cuenta/mis-libros (datos reales).
export function useMiBiblioteca() {
  return useQuery({ queryKey: ['mi-cuenta', 'mis-libros'], queryFn: () => pedir<MiBiblioteca>('/mi-cuenta/mis-libros') });
}

// ------------------------------------------------------------
// Pantalla 10 · Lector
// ------------------------------------------------------------
// RF-10.1, RF-10.3, RF-10.7, RF-10.8
export function useLectura(recursoId: number) {
  return useQuery({
    queryKey: ['mi-cuenta', 'lectura', recursoId],
    queryFn: () => pedir<Lectura>(`/mi-cuenta/biblioteca-digital/${recursoId}/lectura`),
    enabled: recursoId > 0,
    retry: (intentos, error) => !(error instanceof ErrorApi) && intentos < 2,
  });
}

// RF-10.1 Páginas (de 10 en 10)
export function usePaginas(recursoId: number, desde: number, hasta: number, activo = true) {
  return useQuery({
    queryKey: ['mi-cuenta', 'paginas', recursoId, desde, hasta],
    queryFn: () => pedir<PaginaTexto[]>(`/mi-cuenta/biblioteca-digital/${recursoId}/paginas?desde=${desde}&hasta=${hasta}`),
    enabled: activo && recursoId > 0 && desde > 0 && hasta >= desde,
    staleTime: Infinity,
  });
}

// RF-10.2 Guardar progreso: PATCH /api/mi-cuenta/biblioteca-digital/:recursoId/progreso (dbo.sp_guardar_progreso_lectura).
export function useGuardarProgreso(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (posicion: number) =>
      pedir<ProgresoGuardado>(`/mi-cuenta/biblioteca-digital/${recursoId}/progreso`, {
        method: 'PATCH',
        body: JSON.stringify({ posicion }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'mis-libros'] }),
  });
}

// RF-10.5, RF-10.6 Subrayado, nota o marcador
export function useCrearNota(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nota: CrearNota) =>
      pedir<NotaLectura>(`/mi-cuenta/biblioteca-digital/${recursoId}/notas`, { method: 'POST', body: JSON.stringify(nota) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'lectura', recursoId] }),
  });
}

export function useBorrarNota(recursoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notaId: number) => pedir<null>(`/mi-cuenta/biblioteca-digital/${recursoId}/notas/${notaId}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mi-cuenta', 'lectura', recursoId] }),
  });
}
