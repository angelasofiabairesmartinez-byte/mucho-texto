// Pantalla 15 · Caja (Bloque 4)
// ============================================================
// MOCK: las rutas reales todavía no están en develop (Bloque 2, PR #45).
// Estos datos de prueba imitan a dbo.sp_registrar_venta y
// dbo.sp_registrar_pago_multa: mismos cálculos, mismas reglas y
// mismos mensajes de error, para que la pantalla se comporte igual
// cuando se conecte. Cada hook dice qué cambiar para conectarlo.
// ============================================================
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ClienteCaja,
  CobrarVenta,
  LibroCaja,
  MultaPendiente,
  OpcionesCaja,
  PagarMulta,
  PagoMultaRegistrado,
  VentaCobrada,
} from '@muchotexto/shared';
import { ErrorApi } from './cliente';
import { simular } from './simular';
// import { pedir } from './cliente';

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

// ---------- Datos de prueba (cambian mientras usas la pantalla) ----------
// Salen de los datos de base-de-datos/DML (libros, precios, descuentos,
// impuestos y formas de pago reales). Clientes iguales a los de la 14 y la 16.
const opciones: OpcionesCaja = {
  sucursal: { sucursal_id: 4, nombre: 'Sucursal Comayagua' },
  formas_pago: [
    { forma_pago_id: 1, nombre: 'Efectivo' },
    { forma_pago_id: 2, nombre: 'Tarjeta de crédito' },
    { forma_pago_id: 3, nombre: 'Tarjeta de débito' },
    { forma_pago_id: 4, nombre: 'Transferencia bancaria' },
    { forma_pago_id: 7, nombre: 'Billetera móvil' },
    { forma_pago_id: 13, nombre: 'Código QR' },
  ],
  impuestos: [
    { impuesto_id: 1, nombre: 'ISV 15%', porcentaje: 15 },
    { impuesto_id: 2, nombre: 'ISV 18%', porcentaje: 18 },
    { impuesto_id: 3, nombre: 'Exento', porcentaje: 0 },
  ],
  impuesto_predeterminado_id: 1,
  descuentos: [
    { descuento_id: 1, nombre: 'Descuento estudiante', tipo_descuento: 'PORCENTAJE', valor: 10, tipo_cliente_id: 1, categoria_id: null },
    { descuento_id: 2, nombre: 'Cliente frecuente', tipo_descuento: 'PORCENTAJE', valor: 5, tipo_cliente_id: null, categoria_id: null },
    { descuento_id: 3, nombre: 'Promoción de temporada', tipo_descuento: 'PORCENTAJE', valor: 15, tipo_cliente_id: null, categoria_id: 1 },
    { descuento_id: 4, nombre: 'Adulto mayor', tipo_descuento: 'PORCENTAJE', valor: 20, tipo_cliente_id: 4, categoria_id: null },
    { descuento_id: 6, nombre: 'Liquidación de inventario', tipo_descuento: 'PORCENTAJE', valor: 30, tipo_cliente_id: null, categoria_id: 4 },
    { descuento_id: 8, nombre: 'Bono lector', tipo_descuento: 'MONTO_FIJO', valor: 25, tipo_cliente_id: null, categoria_id: null },
    { descuento_id: 13, nombre: 'Fin de año', tipo_descuento: 'PORCENTAJE', valor: 20, tipo_cliente_id: null, categoria_id: null },
    { descuento_id: 14, nombre: 'Regreso a clases', tipo_descuento: 'PORCENTAJE', valor: 10, tipo_cliente_id: null, categoria_id: 12 },
  ],
};

const libros = new Map<number, LibroCaja>(
  (
    [
      [1, 'La sombra del río', '978-4-9518-3801-1', 1, 'Ficción', 570, 12],
      [2, 'Fundamentos de física moderna', '978-9-2419-6898-0', 2, 'Ciencia', 425, 1],
      [3, 'Programación en C# desde cero', '978-0-2883-7555-7', 3, 'Tecnología', 310, 8],
      [4, 'Historia de Honduras: de la colonia a hoy', '978-5-4072-0754-2', 4, 'Historia', 270, 15],
      [5, 'Memorias de un maestro rural', '978-4-8643-9061-3', 5, 'Biografía', 465, 4],
      [6, 'El pequeño explorador', '978-1-8895-7555-1', 6, 'Infantil', 555, 6],
      [7, 'Misión en la montaña', '978-8-6193-0733-8', 7, 'Juvenil', 250, 9],
      [8, 'Versos del amanecer', '978-7-2855-6898-2', 8, 'Poesía', 460, 3],
      [9, 'Historia del arte centroamericano', '978-9-0044-2248-3', 9, 'Arte', 345, 0], // agotado
      [10, 'Cocina tradicional hondureña', '978-2-0226-9780-2', 10, 'Cocina', 390, 7],
      [11, 'Guía de nutrición familiar', '978-6-2528-0700-0', 11, 'Salud', null, 5], // sin precio
      [12, 'Pedagogía para el siglo XXI', '978-2-8316-6323-4', 12, 'Educación', 380, 10],
    ] as const
  ).map(([libro_id, titulo, isbn, categoria_id, categoria, precio_venta, existencias]) => [
    libro_id,
    { libro_id, titulo, isbn, categoria_id, categoria, precio_venta, existencias },
  ]),
);

type ClientePrueba = ClienteCaja & { credencial_id: number };
const clientes = new Map<number, ClientePrueba>([
  [1, { cliente_id: 1, credencial_id: 101, nombre: 'José Alberto Martínez', tipo_cliente_id: 1, tipo_cliente: 'Estudiante', multas_pendientes: 0 }],
  [2, { cliente_id: 2, credencial_id: 102, nombre: 'María López', tipo_cliente_id: 2, tipo_cliente: 'Docente', multas_pendientes: 0 }],
  [3, { cliente_id: 3, credencial_id: 103, nombre: 'Carlos Hernández', tipo_cliente_id: 1, tipo_cliente: 'Estudiante', multas_pendientes: 0 }],
  [4, { cliente_id: 4, credencial_id: 104, nombre: 'Ana Isabel Rodríguez', tipo_cliente_id: 4, tipo_cliente: 'Adulto mayor', multas_pendientes: 0 }],
]);

type MultaPrueba = MultaPendiente & { cliente_id: number };
const haceDias = (dias: number) => {
  const f = new Date();
  f.setDate(f.getDate() - dias);
  return f.toISOString().slice(0, 10);
};
const multas = new Map<number, MultaPrueba>([
  // María: multa completa (la que sale en la pantalla 13)
  [2, { multa_id: 2, cliente_id: 2, libro: 'Historia de Honduras: de la colonia a hoy', fecha_generacion: haceDias(5), dias_atraso: 9, monto: 45, abonado: 0, saldo: 45 }],
  // Carlos: ya abonó una parte
  [4, { multa_id: 4, cliente_id: 3, libro: 'Versos del amanecer', fecha_generacion: haceDias(12), dias_atraso: 6, monto: 30, abonado: 10, saldo: 20 }],
]);

const saldoMultas = (clienteId: number) =>
  redondear([...multas.values()].filter((m) => m.cliente_id === clienteId && m.saldo > 0).reduce((s, m) => s + m.saldo, 0));

let siguienteFactura = 1001;
let siguientePagoMulta = 501;

// Lee lo que escribió o escaneó el cajero: "MT-CRED-102" (QR del carnet) o "2" (número del cliente)
export function leerCodigoCliente(texto: string): { tipo: 'credencial' | 'cliente'; id: number } | null {
  const limpio = texto.trim().toUpperCase();
  const qr = /^MT-CRED-(\d+)$/.exec(limpio);
  if (qr) return { tipo: 'credencial', id: Number(qr[1]) };
  if (/^\d+$/.test(limpio)) return { tipo: 'cliente', id: Number(limpio) };
  return null;
}

// ---------- Hooks que usa la pantalla ----------

// RF-15.3, RF-15.4 · Para conectarlo:
//   queryFn: () => pedir<OpcionesCaja>('/caja/opciones')
export function useOpcionesCaja() {
  return useQuery({
    queryKey: ['caja', 'opciones'],
    staleTime: Infinity,
    queryFn: () => simular(opciones),
  });
}

// RF-15.1 · Para conectarlo:
//   queryFn: () => pedir<LibroCaja[]>(`/caja/libros?buscar=${encodeURIComponent(buscar)}`)
export function useLibrosCaja(buscar: string) {
  const texto = buscar.trim().toLowerCase();
  return useQuery({
    queryKey: ['caja', 'libros', texto],
    enabled: texto.length >= 2,
    queryFn: () => {
      const sinGuiones = texto.replace(/-/g, '');
      const encontrados = [...libros.values()].filter(
        (l) =>
          l.titulo.toLowerCase().includes(texto) ||
          String(l.libro_id) === texto ||
          (!!l.isbn && sinGuiones.length >= 4 && l.isbn.replace(/-/g, '').includes(sinGuiones)),
      );
      return simular(encontrados.slice(0, 8), 250);
    },
  });
}

// RF-15.2 · Busca al cliente por su número o por el QR de su carnet. Para conectarlo:
//   queryFn: () => pedir<ClienteCaja>(
//     codigo!.tipo === 'credencial' ? `/credenciales/${codigo!.id}/cliente` : `/caja/clientes/${codigo!.id}`)
export function useClienteCaja(codigo: { tipo: 'credencial' | 'cliente'; id: number } | null) {
  return useQuery({
    queryKey: ['caja', 'cliente', codigo?.tipo, codigo?.id],
    enabled: codigo !== null,
    retry: false,
    queryFn: () => {
      const { tipo, id } = codigo!;
      const c = tipo === 'credencial' ? [...clientes.values()].find((x) => x.credencial_id === id) : clientes.get(id);
      if (!c) {
        throw new ErrorApi(
          'NO_ENCONTRADO',
          tipo === 'credencial' ? `No existe un carnet con el número ${id}.` : `No existe un cliente con el número ${id}.`,
        );
      }
      const { credencial_id: _, ...cliente } = c;
      return simular({ ...cliente, multas_pendientes: saldoMultas(c.cliente_id) });
    },
  });
}

// RF-15.5 · Para conectarlo (cuando se una el #45):
//   mutationFn: (venta) => pedir<VentaRegistrada>('/ventas', { method: 'POST', body: JSON.stringify(venta) })
export function useCobrarVenta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (venta: CobrarVenta): Promise<VentaCobrada> => {
      await simular(null, 600);
      // Mismas validaciones y mensajes que dbo.sp_registrar_venta
      if (venta.detalle.length === 0 || venta.pagos.length === 0)
        throw new ErrorApi('50004', 'Debe indicar al menos un libro y una forma de pago.');
      const formas = venta.pagos.map((p) => p.formaPagoId);
      if (new Set(formas).size !== formas.length) throw new ErrorApi('50013', 'Una forma de pago no puede repetirse.');

      let subtotal = 0;
      let descuentoTotal = 0;
      let impuestoTotal = 0;
      for (const linea of venta.detalle) {
        const libro = libros.get(linea.libroId);
        if (!libro) throw new ErrorApi('50005', 'Uno de los libros no existe.');
        if (libro.precio_venta === null) throw new ErrorApi('50014', 'Uno de los libros no tiene precio de venta.');
        if (libro.existencias < linea.cantidad) throw new ErrorApi('50006', 'No hay existencias suficientes en la sucursal.');
        const descuento = opciones.descuentos.find((d) => d.descuento_id === linea.descuentoId) ?? null;
        if (linea.descuentoId && !descuento) throw new ErrorApi('50008', 'El descuento no existe, no está activo o no está vigente.');
        const impuesto = opciones.impuestos.find((i) => i.impuesto_id === linea.impuestoId);
        if (linea.impuestoId && !impuesto) throw new ErrorApi('50009', 'El impuesto no existe o no está vigente.');
        const c = calcularLinea(libro.precio_venta, linea.cantidad, descuento, impuesto?.porcentaje ?? 0);
        subtotal += c.bruto;
        descuentoTotal += c.descuento;
        impuestoTotal += c.impuesto;
      }
      const total = redondear(subtotal - descuentoTotal + impuestoTotal);
      const pagado = redondear(venta.pagos.reduce((s, p) => s + p.monto, 0));
      if (pagado !== total) throw new ErrorApi('50007', 'La suma de los pagos no coincide con el total.');

      // Igual que el SP: baja las existencias de la sucursal
      for (const linea of venta.detalle) libros.get(linea.libroId)!.existencias -= linea.cantidad;
      return {
        factura_id: siguienteFactura++,
        subtotal: redondear(subtotal),
        descuento_total: redondear(descuentoTotal),
        impuesto_total: redondear(impuestoTotal),
        total,
      };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['caja', 'libros'] }),
  });
}

// RF-15.6 · Para conectarlo:
//   queryFn: () => pedir<MultaPendiente[]>(`/caja/clientes/${clienteId}/multas`)
export function useMultasCliente(clienteId: number | null) {
  return useQuery({
    queryKey: ['caja', 'multas', clienteId],
    enabled: clienteId !== null,
    queryFn: () =>
      simular(
        [...multas.values()]
          .filter((m) => m.cliente_id === clienteId && m.saldo > 0)
          .map(({ cliente_id: _, ...m }) => m),
      ),
  });
}

// RF-15.6 · Para conectarlo:
//   mutationFn: ({ multaId, ...cuerpo }) =>
//     pedir<PagoMultaRegistrado>(`/multas/${multaId}/pagos`, { method: 'POST', body: JSON.stringify(cuerpo) })
export function usePagarMulta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pago: PagarMulta): Promise<PagoMultaRegistrado> => {
      await simular(null, 500);
      // Mismas validaciones y mensajes que dbo.sp_registrar_pago_multa
      const multa = multas.get(pago.multaId);
      if (!multa) throw new ErrorApi('50001', 'La multa no existe.');
      if (multa.saldo <= 0) throw new ErrorApi('50002', 'La multa ya está pagada.');
      if (!opciones.formas_pago.some((f) => f.forma_pago_id === pago.formaPagoId))
        throw new ErrorApi('50003', 'La forma de pago no existe.');
      if (pago.monto <= 0 || pago.monto > multa.saldo)
        throw new ErrorApi('50004', 'El monto debe ser mayor a cero y no puede superar el saldo pendiente.');

      multa.abonado = redondear(multa.abonado + pago.monto);
      multa.saldo = redondear(multa.monto - multa.abonado);
      return {
        pago_multa_id: siguientePagoMulta++,
        saldo_pendiente: multa.saldo,
        estado_multa: multa.saldo === 0 ? 'PAGADA' : 'PENDIENTE',
      };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['caja'] }),
  });
}
