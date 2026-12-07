// Pantalla 15 · Caja (Bloque 4)
// Rutas: GET /caja/opciones, /caja/libros, /caja/clientes/:id y sus multas,
// GET /credenciales/:id/cliente, POST /ventas y POST /multas/:id/pagos.
// calcularLinea repite el cálculo de dbo.sp_registrar_venta para mostrar
// el total antes de cobrar; el total que vale es el que devuelve el SP.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ClienteCaja,
  CobrarVenta,
  FacturaConsulta,
  LibroCaja,
  MultaPendiente,
  OpcionesCaja,
  PagarMulta,
  PagoMultaRegistrado,
  VentaCobrada,
} from '@muchotexto/shared';
import { pedir } from './cliente';

const redondear = (n: number) => Math.round(n * 100) / 100;

// ---------- Cálculo de cada línea (igual que dbo.sp_registrar_venta) ----------
// Descuento: PORCENTAJE o MONTO_FIJO por unidad, sin pasar del precio.
// Impuesto: sobre (precio x cantidad - descuento).
type Descuento = OpcionesCaja['descuentos'][number];

export function calcularLinea(precio: number, cantidad: number, descuento: Descuento | null, porcentajeImpuesto: number) {
  const bruto = redondear(precio * cantidad);
  let rebaja = 0;
  if (descuento) {
    const porUnidad = descuento.tipo_descuento === 'PORCENTAJE' ? redondear((precio * descuento.valor) / 100) : descuento.valor;
    rebaja = redondear(Math.min(porUnidad, precio) * cantidad);
  }
  const impuesto = redondear(((bruto - rebaja) * porcentajeImpuesto) / 100);
  return { bruto, descuento: rebaja, impuesto, importe: redondear(bruto - rebaja + impuesto) };
}

// Descuentos que le tocan a un libro según el cliente (tipo) y el libro (categoría)
export function descuentosPara(opciones: OpcionesCaja, libro: LibroCaja, cliente: ClienteCaja | null) {
  return opciones.descuentos.filter(
    (d) =>
      (d.tipo_cliente_id === null || d.tipo_cliente_id === cliente?.tipo_cliente_id) &&
      (d.categoria_id === null || d.categoria_id === libro.categoria_id),
  );
}

// Lee lo que escribió o escaneó el cajero: "MT-CRED-102" (QR del carnet) o "2" (número del cliente)
export function leerCodigoCliente(texto: string): { tipo: 'credencial' | 'cliente'; id: number } | null {
  const limpio = texto.trim().toUpperCase();
  const qr = /^MT-CRED-(\d+)$/.exec(limpio);
  if (qr) return { tipo: 'credencial', id: Number(qr[1]) };
  if (/^\d+$/.test(limpio)) return { tipo: 'cliente', id: Number(limpio) };
  return null;
}

// ---------- Hooks que usa la pantalla ----------

// RF-15.3, RF-15.4
export function useOpcionesCaja() {
  return useQuery({
    queryKey: ['caja', 'opciones'],
    staleTime: 5 * 60_000,
    queryFn: () => pedir<OpcionesCaja>('/caja/opciones'),
  });
}

// RF-15.1 · Título, ISBN o número de libro, en la sucursal del empleado
export function useLibrosCaja(buscar: string) {
  const texto = buscar.trim();
  return useQuery({
    queryKey: ['caja', 'libros', texto.toLowerCase()],
    enabled: texto.length >= 2,
    placeholderData: (anterior) => anterior,
    queryFn: () => pedir<LibroCaja[]>(`/caja/libros?buscar=${encodeURIComponent(texto)}`),
  });
}

// RF-15.2 · Busca al cliente por su número o por el QR de su carnet
export function useClienteCaja(codigo: { tipo: 'credencial' | 'cliente'; id: number } | null) {
  return useQuery({
    queryKey: ['caja', 'cliente', codigo?.tipo, codigo?.id],
    enabled: codigo !== null,
    retry: false,
    queryFn: () =>
      pedir<ClienteCaja>(codigo!.tipo === 'credencial' ? `/credenciales/${codigo!.id}/cliente` : `/caja/clientes/${codigo!.id}`),
  });
}

// RF-15.5 · dbo.sp_registrar_venta con canal T
export function useCobrarVenta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (venta: CobrarVenta) => pedir<VentaCobrada>('/ventas', { method: 'POST', body: JSON.stringify(venta) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['caja', 'libros'] }),
  });
}

// RF-15.6
export function useMultasCliente(clienteId: number | null) {
  return useQuery({
    queryKey: ['caja', 'multas', clienteId],
    enabled: clienteId !== null,
    queryFn: () => pedir<MultaPendiente[]>(`/caja/clientes/${clienteId}/multas`),
  });
}

// RF-15.6 · dbo.sp_registrar_pago_multa
export function usePagarMulta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ multaId, ...cuerpo }: PagarMulta) =>
      pedir<PagoMultaRegistrado>(`/multas/${multaId}/pagos`, { method: 'POST', body: JSON.stringify(cuerpo) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['caja'] });
      qc.invalidateQueries({ queryKey: ['mostrador'] });
      qc.invalidateQueries({ queryKey: ['empleado'] });
    },
  });
}

// RF-15.7 · Consultar una factura ya emitida por su número
export function useFacturaConsulta(facturaId: number | null) {
  return useQuery({
    queryKey: ['caja', 'factura', facturaId],
    enabled: facturaId !== null,
    retry: false,
    queryFn: () => pedir<FacturaConsulta>(`/facturas/${facturaId}`),
  });
}
