
import { prisma } from '../../compartido/db.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { randomBytes } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { ErrorApp } from '../../compartido/errores.js';
import type {
  CompletarRegistroCliente,
  ReservaCreada,
  ReservaCancelada,
  ParametroPagoMulta,
  RegistrarPagoMulta,
  PagoMultaRegistrado,
} from '@muchotexto/shared';

export type PrestamoVigente = {
  cliente_id: number;
  cliente: string;
  correo: string;
  credencial_id: number;
  vencimiento_credencial: Date | null;
  prestamo_id: number;
  fecha_prestamo: Date;
  fecha_limite_devolucion: Date;
  dias_restantes: number;
  libro_id: number;
  titulo: string;
  codigo_barras: string;
  estado_prestamo: string;
};

export type PrestamoRetrasado = {
  cliente_id: number;
  cliente: string;
  correo: string;
  credencial_id: number;
  vencimiento_credencial: Date | null;
  prestamo_id: number;
  fecha_prestamo: Date;
  fecha_limite_devolucion: Date;
  dias_retraso: number;
  libro_id: number;
  titulo: string;
  codigo_barras: string;
  estado_prestamo: string;
};

export type MovimientoHistorial = {
  cliente_id: number;
  cliente: string;
  tipo_movimiento: string;
  fecha_movimiento: Date;
  numero_documento: number;
  libro_id: number;
  titulo: string;
  isbn: string | null;
  cantidad: number;
  monto_total: string | null;
  fecha_limite_devolucion: Date | null;
  fecha_devolucion: Date | null;
  situacion: string;
};


export type RecursoBibliotecaDigital = {
  cliente_id: number;
  cliente: string;
  libro_id: number;
  titulo: string;
  tipo_recurso: string;
  posicion_actual: number;
  posicion_final: number;
  porcentaje: number;
  situacion: string;
  fecha_inicio: Date;
  fecha_ultima_lectura: Date | null;
  total_notas: number;
};

export type LibroCatalogoDigital = {
  libro_id: number;
  titulo: string;
  tiene_texto: string;
  total_paginas: number | null;
  tiene_audio: string;
  audio_generado_ia: string | null;
  voz_narracion: string | null;
  duracion_audio: string | null;
  lectores: number;
  avance_promedio: number | null;
};

export type LibroListaDeseos = {
  cliente_id: number;
  cliente: string;
  libro_id: number;
  titulo: string;
  precio_venta: number;
  unidades_disponibles: number;
  disponible_digital: string;
  avisar_descuento: string;
  fecha_agregado: Date;
  dias_en_lista: number;
};

export type VentaPorCanal = {
  periodo: string;
  canal: string;
  facturas: number;
  unidades_vendidas: number;
  subtotal: number;
  descuentos: number;
  impuestos: number;
  total_vendido: number;
  ticket_promedio: number;
};



export async function obtenerVentasPorCanal(): Promise<VentaPorCanal[]> {
  return prisma.$queryRaw<VentaPorCanal[]>`
    SELECT
      periodo,
      canal,
      facturas,
      unidades_vendidas,
      CAST(subtotal AS FLOAT) AS subtotal,
      CAST(descuentos AS FLOAT) AS descuentos,
      CAST(impuestos AS FLOAT) AS impuestos,
      CAST(total_vendido AS FLOAT) AS total_vendido,
      CAST(ticket_promedio AS FLOAT) AS ticket_promedio
    FROM dbo.vw_ventas_por_canal
    ORDER BY periodo DESC, canal;
  `;
}

// RF-05.1: consultar los préstamos vigentes del cliente.
export async function obtenerPrestamosVigentes(
  clienteId: number
): Promise<PrestamoVigente[]> {
  return prisma.$queryRaw<PrestamoVigente[]>`
    SELECT
      cliente_id,
      cliente,
      correo,
      credencial_id,
      vencimiento_credencial,
      prestamo_id,
      fecha_prestamo,
      fecha_limite_devolucion,
      dias_restantes,
      libro_id,
      titulo,
      codigo_barras,
      estado_prestamo
    FROM dbo.vw_clientes_prestamos_vigentes
    WHERE cliente_id = ${clienteId}
    ORDER BY fecha_limite_devolucion ASC
  `;
}

// RF-05: consultar los préstamos retrasados del cliente.
export async function obtenerPrestamosRetrasados(
  clienteId: number
): Promise<PrestamoRetrasado[]> {
  return prisma.$queryRaw<PrestamoRetrasado[]>`
    SELECT
      cliente_id,
      cliente,
      correo,
      credencial_id,
      vencimiento_credencial,
      prestamo_id,
      fecha_prestamo,
      fecha_limite_devolucion,
      dias_retraso,
      libro_id,
      titulo,
      codigo_barras,
      estado_prestamo
    FROM dbo.vw_clientes_prestamos_retrasados
    WHERE cliente_id = ${clienteId}
    ORDER BY dias_retraso DESC
  `;
}


// RF-05: consultar el historial de compras y préstamos del cliente.
export async function obtenerHistorialCliente(
  clienteId: number
): Promise<MovimientoHistorial[]> {
  return prisma.$queryRaw<MovimientoHistorial[]>`
    SELECT
      cliente_id,
      cliente,
      tipo_movimiento,
      fecha_movimiento,
      numero_documento,
      libro_id,
      titulo,
      isbn,
      cantidad,
      CONVERT(VARCHAR(40), monto_total) AS monto_total,
      fecha_limite_devolucion,
      fecha_devolucion,
      situacion
    FROM dbo.vw_historial_cliente
    WHERE cliente_id = ${clienteId}
    ORDER BY fecha_movimiento DESC, numero_documento DESC
  `;
}

// RF-09: consultar la biblioteca digital del cliente.
export async function obtenerBibliotecaDigital(
  clienteId: number
): Promise<RecursoBibliotecaDigital[]> {
  return prisma.$queryRaw<RecursoBibliotecaDigital[]>`
    SELECT
      cliente_id,
      cliente,
      libro_id,
      titulo,
      tipo_recurso,
      posicion_actual,
      posicion_final,
      CONVERT(FLOAT, porcentaje) AS porcentaje,
      situacion,
      fecha_inicio,
      fecha_ultima_lectura,
      total_notas
    FROM dbo.vw_biblioteca_digital_cliente
    WHERE cliente_id = ${clienteId}
    ORDER BY fecha_ultima_lectura DESC
  `;
}

// RF-09: consultar catálogo de recursos digitales.
export async function obtenerCatalogoDigital(): Promise<LibroCatalogoDigital[]> {
  return prisma.$queryRaw<LibroCatalogoDigital[]>`
    SELECT
      libro_id,
      titulo,
      tiene_texto,
      total_paginas,
      tiene_audio,
      audio_generado_ia,
      voz_narracion,
      duracion_audio,
      lectores,
      CONVERT(FLOAT, avance_promedio) AS avance_promedio
    FROM dbo.vw_catalogo_digital
    ORDER BY titulo ASC
  `;
}

// RF-12: consultar la lista de deseos del cliente.
export async function obtenerListaDeseos(
  clienteId: number
): Promise<LibroListaDeseos[]> {
  return prisma.$queryRaw<LibroListaDeseos[]>`
    SELECT
      cliente_id,
      cliente,
      libro_id,
      titulo,
      CONVERT(FLOAT, precio_venta) AS precio_venta,
      unidades_disponibles,
      disponible_digital,
      avisar_descuento,
      fecha_agregado,
      dias_en_lista
    FROM dbo.vw_lista_deseos_detalle
    WHERE cliente_id = ${clienteId}
    ORDER BY fecha_agregado DESC
  `;
}


export type MultasPendientesCliente = {
  cliente_id: number;
  cantidad_multas_pendientes: number;
  monto_total_pendiente: number;
  total_abonado: number;
  saldo_pendiente: number;
  multa_mas_antigua: Date | null;
};

export async function obtenerMultasPendientes(
  clienteId: number,
): Promise<MultasPendientesCliente | null> {
  const resultados = await prisma.$queryRaw<MultasPendientesCliente[]>`
    SELECT
      CAST(cliente_id AS INT) AS cliente_id,
      CAST(cantidad_multas_pendientes AS INT) AS cantidad_multas_pendientes,
      CAST(monto_total_pendiente AS FLOAT) AS monto_total_pendiente,
      CAST(total_abonado AS FLOAT) AS total_abonado,
      CAST(saldo_pendiente AS FLOAT) AS saldo_pendiente,
      multa_mas_antigua
    FROM dbo.vw_multas_pendientes_cliente
    WHERE cliente_id = ${clienteId};
  `;

  return resultados[0] ?? null;
}


export type Factura = {
  factura_id: number;
  fecha: Date;
  canal: string;
  cliente_id: number | null;
  cliente: string;
  empleado_id: number;
  empleado: string;
  lineas: number;
  unidades: number;
  subtotal: number;
  descuento_total: number;
  impuesto_total: number;
  total: number;
  formas_pago: string | null;
  total_pagado: number;
  saldo_pendiente: number;
  estado_pago: string;
};

// Consultar facturas para reportes administrativos.
export async function obtenerFacturas(): Promise<Factura[]> {
  return prisma.$queryRaw<Factura[]>`
    SELECT
      CAST(factura_id AS INT) AS factura_id,
      fecha,
      canal,
      CAST(cliente_id AS INT) AS cliente_id,
      cliente,
      CAST(empleado_id AS INT) AS empleado_id,
      empleado,
      CAST(lineas AS INT) AS lineas,
      CAST(unidades AS INT) AS unidades,
      CAST(subtotal AS FLOAT) AS subtotal,
      CAST(descuento_total AS FLOAT) AS descuento_total,
      CAST(impuesto_total AS FLOAT) AS impuesto_total,
      CAST(total AS FLOAT) AS total,
      formas_pago,
      CAST(total_pagado AS FLOAT) AS total_pagado,
      CAST(saldo_pendiente AS FLOAT) AS saldo_pendiente,
      estado_pago
    FROM dbo.vw_facturas
    ORDER BY fecha DESC, factura_id DESC;
  `;
}


export type InventarioSucursal = {
  sucursal_id: number;
  sucursal: string;
  direccion: string;
  telefono: string | null;
  titulos_distintos: number;
  unidades_disponibles: number;
  unidades_danadas: number;
  unidades_reservadas: number;
  total_unidades: number;
  ejemplares_ubicados: number;
  ultima_actualizacion: Date | null;
};

export async function obtenerInventarioSucursales(): Promise<InventarioSucursal[]> {
  return prisma.$queryRaw<InventarioSucursal[]>`
    SELECT
      CAST(sucursal_id AS INT) AS sucursal_id,
      sucursal,
      direccion,
      telefono,
      CAST(titulos_distintos AS INT) AS titulos_distintos,
      CAST(unidades_disponibles AS INT) AS unidades_disponibles,
      CAST(unidades_danadas AS INT) AS unidades_danadas,
      CAST(unidades_reservadas AS INT) AS unidades_reservadas,
      CAST(total_unidades AS INT) AS total_unidades,
      CAST(ejemplares_ubicados AS INT) AS ejemplares_ubicados,
      ultima_actualizacion
    FROM dbo.vw_inventario_sucursal
    ORDER BY sucursal ASC;
  `;
}


export type LimitePrestamosCliente = {
  cliente_id: number;
  cliente: string;
  tipo_cliente: string;
  limite_prestamos: number;
  limite_renovaciones: number;
  prestamos_en_uso: number;
  cupos_disponibles: number;
  credencial_activa: string;
  saldo_multas_pendientes: number;
  puede_prestar: string;
};

export async function obtenerLimitePrestamosCliente(
  clienteId: number,
): Promise<LimitePrestamosCliente | null> {
  const resultados = await prisma.$queryRaw<LimitePrestamosCliente[]>`
    SELECT
      CAST(cliente_id AS INT) AS cliente_id,
      cliente,
      tipo_cliente,
      CAST(limite_prestamos AS INT) AS limite_prestamos,
      CAST(limite_renovaciones AS INT) AS limite_renovaciones,
      CAST(prestamos_en_uso AS INT) AS prestamos_en_uso,
      CAST(cupos_disponibles AS INT) AS cupos_disponibles,
      credencial_activa,
      CAST(saldo_multas_pendientes AS FLOAT) AS saldo_multas_pendientes,
      puede_prestar
    FROM dbo.vw_cliente_limite_prestamos
    WHERE cliente_id = ${clienteId};
  `;

  return resultados[0] ?? null;
}

export type ReservaPendienteCliente = {
  reserva_id: number;
  cliente_id: number;
  cliente: string;
  libro_id: number;
  titulo: string;
  fecha_reserva: Date;
  fecha_vencimiento: Date | null;
  posicion_fila: number;
  total_en_fila: number;
  ejemplares_disponibles: number;
};

export async function obtenerReservasPendientes(
  clienteId: number,
): Promise<ReservaPendienteCliente[]> {
  return prisma.$queryRaw<ReservaPendienteCliente[]>`
    SELECT
      CAST(reserva_id AS INT) AS reserva_id,
      CAST(cliente_id AS INT) AS cliente_id,
      cliente,
      CAST(libro_id AS INT) AS libro_id,
      titulo,
      fecha_reserva,
      fecha_vencimiento,
      CAST(posicion_fila AS INT) AS posicion_fila,
      CAST(total_en_fila AS INT) AS total_en_fila,
      CAST(ejemplares_disponibles AS INT) AS ejemplares_disponibles
    FROM dbo.vw_reservas_pendientes
    WHERE cliente_id = ${clienteId}
    ORDER BY fecha_reserva ASC;
  `;
}

export async function cancelarReserva(
  clienteId: number,
  reservaId: number,
): Promise<ReservaCancelada> {
  const reservas = await prisma.$queryRaw<{ reserva_id: number }[]>`
    SELECT TOP 1
      CAST(reserva_id AS INT) AS reserva_id
    FROM dbo.vw_reservas_pendientes
    WHERE reserva_id = ${reservaId}
      AND cliente_id = ${clienteId};
  `;

  if (reservas.length === 0) {
    throw new ErrorApp(
      404,
      'RESERVA_NO_ENCONTRADA',
      'La reserva no existe o no pertenece al cliente',
    );
  }

  const filas = await prisma.$queryRaw<ReservaCancelada[]>`
    EXEC dbo.sp_cancelar_reserva
      @reserva_id = ${reservaId};
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'CANCELACION_SIN_RESULTADO',
      'El procedimiento no devolvió los datos de la cancelación',
    );
  }

  return fila;
}


export type CredencialClienteInactiva = {
  cliente_id: number;
  cliente: string;
  correo: string;
  tipo_cliente: string;
  credencial_id: number;
  fecha_registro: Date;
  fecha_vencimiento: Date | null;
  estado_credencial: string;
  situacion: string;
  dias_vencida: number;
  tiene_otra_credencial_activa: string;
};

export async function obtenerCredencialesClientesInactivas(): Promise<CredencialClienteInactiva[]> {
  return prisma.$queryRaw<CredencialClienteInactiva[]>`
    SELECT
      cliente_id,
      cliente,
      correo,
      tipo_cliente,
      credencial_id,
      fecha_registro,
      fecha_vencimiento,
      estado_credencial,
      situacion,
      CAST(dias_vencida AS INT) AS dias_vencida,
      tiene_otra_credencial_activa
    FROM dbo.vw_clientes_credenciales_inactivas
    ORDER BY cliente ASC, fecha_vencimiento ASC;
  `;
}

export type CredencialEmpleado = {
  empleado_id: number;
  codigo_empleado: string;
  empleado: string;
  correo: string;
  cargo: string;
  usuario_id: number | null;
  nombre_usuario: string | null;
  rol: string | null;
  estado_cuenta: string;
  fecha_creacion_cuenta: Date | null;
  credenciales_emitidas_activas: number;
  credenciales_emitidas_inactivas: number;
};

export async function obtenerCredencialesEmpleados(): Promise<CredencialEmpleado[]> {
  return prisma.$queryRaw<CredencialEmpleado[]>`
    SELECT
      empleado_id,
      codigo_empleado,
      empleado,
      correo,
      cargo,
      usuario_id,
      nombre_usuario,
      rol,
      estado_cuenta,
      fecha_creacion_cuenta,
      CAST(credenciales_emitidas_activas AS INT) AS credenciales_emitidas_activas,
      CAST(credenciales_emitidas_inactivas AS INT) AS credenciales_emitidas_inactivas
    FROM dbo.vw_empleados_credenciales
    ORDER BY empleado ASC;
  `;
}

// Google entrega el nombre completo; si termina con el apellido que el cliente escribió, se quita para no repetirlo.
function quitarApellido(nombreCompleto: string, apellido: string): string {
  const nombre = nombreCompleto.trim().replace(/\s+/g, ' ');
  const apellidoLimpio = apellido.trim().replace(/\s+/g, ' ');
  const comparar = (texto: string) =>
    texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  if (!apellidoLimpio || nombre.length <= apellidoLimpio.length) {
    return nombre;
  }

  const final = nombre.slice(nombre.length - apellidoLimpio.length - 1);

  if (comparar(final) === comparar(` ${apellidoLimpio}`)) {
    return nombre.slice(0, nombre.length - apellidoLimpio.length - 1).trim();
  }

  return nombre;
}

// El nombre de usuario sale de la parte del correo antes de la @; si ya existe se le agrega un número.
async function nombreUsuarioDesdeCorreo(
  tx: Prisma.TransactionClient,
  correo: string,
): Promise<string> {
  const base =
    (correo.split('@')[0] ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, '')
      .slice(0, 40) || 'cliente';

  const usados = await tx.$queryRaw<{ nombre_usuario: string }[]>`
    SELECT u.nombre_usuario FROM dbo.usuario u
      WHERE u.nombre_usuario LIKE ${`${base}%`};
  `;
  const ocupados = new Set(usados.map((u) => u.nombre_usuario.trim().toLowerCase()));

  if (!ocupados.has(base)) {
    return base;
  }

  let numero = 2;

  while (ocupados.has(`${base}${numero}`)) {
    numero++;
  }

  return `${base}${numero}`;
}

export async function completarRegistroCliente(
  authUserId: string,
  nombre: string,
  correo: string,
  datos: CompletarRegistroCliente,
) {
  const nombreSinApellido = quitarApellido(nombre, datos.apellido);

  if (!nombreSinApellido || nombreSinApellido.length > 60) {
    throw new ErrorApp(
      400,
      'NOMBRE_INVALIDO',
      'El nombre de Google debe tener entre 1 y 60 caracteres',
    );
  }

  const contrasenaAleatoria = randomBytes(32).toString('hex');
  const contrasenaHash = await hashPassword(contrasenaAleatoria);

  return prisma.$transaction(async (tx) => {
    const cuenta = await tx.auth_user.findUnique({
      where: { id: authUserId },
      select: { id: true, email: true, usuarioId: true, emailVerified: true },
    });

    if (!cuenta || cuenta.email !== correo || !cuenta.emailVerified) {
      throw new ErrorApp(
        403,
        'IDENTIDAD_NO_VERIFICADA',
        'La cuenta de Google no está verificada',
      );
    }

    if (cuenta.usuarioId !== null) {
      throw new ErrorApp(
        409,
        'REGISTRO_COMPLETADO',
        'Esta cuenta ya tiene un perfil interno',
      );
    }

    const nombreUsuario = await nombreUsuarioDesdeCorreo(tx, correo);

    const filas = await tx.$queryRaw<
      {
        cliente_id: number;
        persona_id: number;
        credencial_id: number;
        usuario_id: number;
        fecha_vencimiento: Date;
      }[]
    >`
      EXEC dbo.sp_registrar_cliente
        @nombre = ${nombreSinApellido},
        @segundo_nombre = NULL,
        @apellido = ${datos.apellido},
        @segundo_apellido = NULL,
        @correo = ${correo},
        @genero = NULL,
        @fecha_nacimiento = NULL,
        @telefono = ${datos.telefono},
        @tipo_telefono = ${'P'},
        @tipo_cliente_id = ${12},
        @nombre_usuario = ${nombreUsuario},
        @contrasena_hash = ${contrasenaHash},
        @empleado_id = NULL
    `;

    const resultado = filas[0];

    if (!resultado) {
      throw new ErrorApp(
        500,
        'REGISTRO_SIN_RESULTADO',
        'El procedimiento no devolvió los datos del registro',
      );
    }

    const vinculacion = await tx.auth_user.updateMany({
      where: {
        id: authUserId,
        usuarioId: null,
      },
      data: {
        usuarioId: resultado.usuario_id,
      },
    });

    if (vinculacion.count !== 1) {
      throw new ErrorApp(
        409,
        'ERROR_VINCULACION',
        'No se pudo vincular la cuenta. El registro fue cancelado.',
      );
    }

    return resultado;
  });
}


export async function crearReserva(
  clienteId: number,
  libroId: number,
): Promise<ReservaCreada> {
  const filas = await prisma.$queryRaw<ReservaCreada[]>`
    EXEC dbo.sp_crear_reserva
      @cliente_id = ${clienteId},
      @libro_id = ${libroId}
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'RESERVA_SIN_RESULTADO',
      'El procedimiento no devolvió los datos de la reserva',
    );
  }

  return fila;
}

type FilaPagoMulta = {
  pago_multa_id: number;
  saldo_pendiente: number;
  estado_multa: 'PENDIENTE' | 'PAGADA';
};

export async function registrarPagoMulta(
  clienteId: number,
  parametros: ParametroPagoMulta,
  datos: RegistrarPagoMulta,
): Promise<PagoMultaRegistrado> {
  const propiedad = await prisma.$queryRaw<{ existe: number }[]>`
    SELECT 1 AS existe
    FROM dbo.multa m
    INNER JOIN dbo.detalleprestamo dp
      ON dp.id = m.detalle_prestamo_id
    INNER JOIN dbo.prestamo p
      ON p.id = dp.prestamo_id
    WHERE m.id = ${parametros.multaId}
      AND p.cliente_id = ${clienteId};
  `;

  if (propiedad.length === 0) {
    throw new ErrorApp(
      404,
      'MULTA_NO_ENCONTRADA',
      'La multa no existe o no pertenece al cliente',
    );
  }

  const filas = await prisma.$queryRaw<FilaPagoMulta[]>`
    EXEC dbo.sp_registrar_pago_multa
      @multa_id = ${parametros.multaId},
      @monto = ${datos.monto},
      @forma_pago_id = ${datos.formaPagoId};
  `;

  const fila = filas[0];

  if (!fila) {
    throw new ErrorApp(
      500,
      'PAGO_MULTA_SIN_RESULTADO',
      'El procedimiento no devolvió los datos del pago',
    );
  }

  return {
    pago_multa_id: Number(fila.pago_multa_id),
    saldo_pendiente: Number(fila.saldo_pendiente),
    estado_multa: fila.estado_multa,
  };
}
