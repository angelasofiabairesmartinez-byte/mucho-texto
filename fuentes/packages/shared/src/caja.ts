import { z } from 'zod';

// ============================================================
// Pantalla 15 · Caja (Bloque 4)
// Contratos de las rutas que usa la caja (modulos/mostrador en la API;
// se arman con las vistas y los SP que ya existen).
// ============================================================

// GET /api/caja/opciones · RF-15.3, RF-15.4
// Catálogos vigentes para cobrar en la sucursal del empleado que inició sesión.
export type OpcionesCaja = {
  sucursal: { sucursal_id: number; nombre: string };
  formas_pago: { forma_pago_id: number; nombre: string }[];
  // Solo impuestos con estado 1 y vigentes hoy
  impuestos: { impuesto_id: number; nombre: string; porcentaje: number }[];
  impuesto_predeterminado_id: number; // el que se pone a cada libro al agregarlo (ISV 15%)
  // Solo descuentos activos y vigentes hoy.
  // tipo_cliente_id / categoria_id null = aplica a cualquiera.
  descuentos: {
    descuento_id: number;
    nombre: string;
    tipo_descuento: 'PORCENTAJE' | 'MONTO_FIJO';
    valor: number;
    tipo_cliente_id: number | null;
    categoria_id: number | null;
  }[];
};

// GET /api/caja/libros?buscar=texto · RF-15.1 (vw_inventario_sucursal)
// Busca por título, ISBN o número de libro en la sucursal del empleado.
export type LibroCaja = {
  libro_id: number;
  titulo: string;
  isbn: string | null;
  categoria_id: number | null;
  categoria: string | null;
  precio_venta: number | null; // null = no se puede vender (50014 en el SP)
  existencias: number; // cantidad_disponible en la sucursal
};

// GET /api/caja/clientes/:clienteId · RF-15.2
// También acepta el QR del carnet: GET /api/credenciales/:credencialId/cliente
export type ClienteCaja = {
  cliente_id: number;
  nombre: string;
  tipo_cliente_id: number;
  tipo_cliente: string;
  multas_pendientes: number; // saldo total en lempiras
};

// POST /api/ventas · RF-15.5 (dbo.sp_registrar_venta con canal T)
// Es la MISMA forma que RegistrarVenta del PR #45 (Bloque 2).
// Cuando el #45 se una a develop: borrar CobrarVenta y VentaCobrada
// de este archivo y usar RegistrarVenta y VentaRegistrada.
export const CobrarVenta = z.object({
  sucursalId: z.number().int().positive(),
  clienteId: z.number().int().positive().nullable().optional(),
  canal: z.enum(['T', 'L']).default('T'),
  detalle: z
    .array(
      z.object({
        libroId: z.number().int().positive(),
        cantidad: z.number().int().positive('La cantidad debe ser mayor a cero'),
        descuentoId: z.number().int().positive().nullable().optional(),
        impuestoId: z.number().int().positive().nullable().optional(),
      }),
    )
    .min(1, 'Agrega al menos un libro'),
  pagos: z
    .array(
      z.object({
        formaPagoId: z.number().int().positive(),
        monto: z.number().positive('El monto de cada pago debe ser mayor a cero'),
        referencia: z.string().max(80).nullable().optional(),
      }),
    )
    .min(1, 'Agrega al menos un pago'),
});

export type CobrarVenta = z.infer<typeof CobrarVenta>;

export type VentaCobrada = {
  factura_id: number;
  subtotal: number;
  descuento_total: number;
  impuesto_total: number;
  total: number;
};

// GET /api/caja/clientes/:clienteId/multas · RF-15.6 (tablas multa y pagomulta)
// Una fila por multa PENDIENTE, para poder pagar cada una por su id.
export type MultaPendiente = {
  multa_id: number;
  libro: string;
  fecha_generacion: string;
  dias_atraso: number;
  monto: number;
  abonado: number;
  saldo: number;
};

// POST /api/multas/:multaId/pagos · RF-15.6 (dbo.sp_registrar_pago_multa)
export const PagarMulta = z.object({
  multaId: z.number().int().positive(),
  monto: z.number({ error: 'Escribe el monto' }).positive('El monto debe ser mayor a cero'),
  formaPagoId: z.number({ error: 'Elige la forma de pago' }).int().positive('Elige la forma de pago'),
});

export type PagarMulta = z.infer<typeof PagarMulta>;


// GET /api/facturas/:id · RF-15.7 Consultar una factura ya emitida
// (dbo.vw_facturas con su detalle y sus pagos)
export type FacturaConsulta = {
  factura_id: number;
  fecha: string;
  canal: string;
  cliente_id: number | null;
  cliente: string;
  empleado: string;
  subtotal: number;
  descuento_total: number;
  impuesto_total: number;
  total: number;
  total_pagado: number;
  saldo_pendiente: number;
  estado_pago: string;
  lineas: { libro: string; cantidad: number; precio: number; descuento: number; impuesto: number; importe: number }[];
  pagos: { forma: string; monto: number; referencia: string | null }[];
};
