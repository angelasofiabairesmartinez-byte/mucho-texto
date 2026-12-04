
import { Router } from 'express';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol, requiereSesion } from '../../compartido/rol.js';
import {
  completarRegistroCliente,
  crearReserva,
  obtenerHistorialCliente,
  obtenerBibliotecaDigital,
  obtenerCatalogoDigital,
  obtenerPrestamosRetrasados,
  obtenerPrestamosVigentes,
  cancelarReserva,
  obtenerMultasPendientes,
  obtenerReservasPendientes,
  obtenerFacturas,
  obtenerLimitePrestamosCliente,
  obtenerInventarioSucursales,
  obtenerListaDeseos,
  obtenerCredencialesClientesInactivas,
  obtenerCredencialesEmpleados,
  registrarPagoMulta,
  obtenerVentasPorCanal,
} from './clientes.servicio.js';

import {
  CompletarRegistroCliente,
  CredencialClienteInactiva as EsquemaCredencialClienteInactiva,
  CredencialEmpleado as EsquemaCredencialEmpleado,
  EsquemaPrestamoVigente,
  EsquemaPrestamoRetrasado,
  EsquemaMovimientoHistorial,
  EsquemaRecursoBibliotecaDigital,
  EsquemaLibroCatalogoDigital,
  EsquemaReservaCancelada,
  EsquemaLibroListaDeseos,
  EsquemaVentaPorCanal,
  ParametroPagoMulta,
  RegistrarPagoMulta,
  EsquemaPagoMultaRegistrado,
  ParametroReserva,
  EsquemaMultasPendientesCliente,
  EsquemaFactura,
  EsquemaInventarioSucursal,
  EsquemaLimitePrestamosCliente,
  EsquemaReservaPendienteCliente,
  CrearReserva,
  EsquemaReservaCreada,
} from '@muchotexto/shared';

export const rutasClientes = Router();

// POST /api/registro/cliente
// Completar el registro de un usuario autenticado con Google.

documentar({
  metodo: 'post',
  ruta: '/api/registro/cliente',
  modulo: 'Clientes',
  resumen: 'Completar el registro de un cliente autenticado con Google',
  cuerpo: CompletarRegistroCliente,
  codigoExito: 201,
});

rutasClientes.post(
  '/registro/cliente',
  requiereSesion(),
  async (req, res) => {
    const identidad = req.identidad;

    if (!identidad) {
      throw new ErrorApp(
        401,
        'SIN_SESION',
        'Inicia sesión para continuar',
      );
    }

    if (!identidad.correoVerificado) {
      throw new ErrorApp(
        403,
        'IDENTIDAD_NO_VERIFICADA',
        'La cuenta de Google debe tener un correo verificado',
      );
    }

    const datos = CompletarRegistroCliente.parse(req.body);

    const resultado = await completarRegistroCliente(
      identidad.authUserId,
      identidad.nombre,
      identidad.correo,
      datos,
    );

    res.status(201).json({
      ok: true,
      data: resultado,
    });
  },
);

// GET: préstamos vigentes
documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/prestamos/vigentes',
  modulo: 'Clientes',
  resumen: 'Consultar los préstamos vigentes del cliente autenticado',
  respuesta: EsquemaPrestamoVigente.array(),
});

rutasClientes.get(
  '/mi-cuenta/prestamos/vigentes',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'PERFIL_NO_CLIENTE',
        'La cuenta no está vinculada a un cliente'
      );
    }

    const prestamos = await obtenerPrestamosVigentes(clienteId);

    res.json({
      ok: true,
      data: prestamos,
    });
  }
);

// GET: préstamos retrasados
documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/prestamos/retrasados',
  modulo: 'Clientes',
  resumen: 'Consultar los préstamos retrasados del cliente autenticado',
  respuesta: EsquemaPrestamoRetrasado.array(),
});

rutasClientes.get(
  '/mi-cuenta/prestamos/retrasados',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'PERFIL_NO_CLIENTE',
        'La cuenta no está vinculada a un cliente'
      );
    }

    const prestamos = await obtenerPrestamosRetrasados(clienteId);

    res.json({
      ok: true,
      data: prestamos,
    });
  }
);

// GET: historial del cliente
documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/historial',
  modulo: 'Clientes',
  resumen: 'Consultar el historial de compras y préstamos del cliente autenticado',
  respuesta: EsquemaMovimientoHistorial.array(),
});

rutasClientes.get(
  '/mi-cuenta/historial',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'PERFIL_NO_CLIENTE',
        'La cuenta no está vinculada a un cliente'
      );
    }

    const historial = await obtenerHistorialCliente(clienteId);

    res.json({
      ok: true,
      data: historial,
    });
  }

);

// GET: biblioteca digital del cliente
documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/biblioteca-digital',
  modulo: 'Clientes',
  resumen: 'Consultar los recursos y el progreso de lectura del cliente',
  respuesta: EsquemaRecursoBibliotecaDigital.array(),
});

rutasClientes.get(
  '/mi-cuenta/biblioteca-digital',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'PERFIL_NO_CLIENTE',
        'La cuenta no está vinculada a un cliente'
      );
    }

    const biblioteca = await obtenerBibliotecaDigital(clienteId);

    res.json({
      ok: true,
      data: biblioteca,
    });
  }
);

// GET: catálogo de recursos digitales
documentar({
  metodo: 'get',
  ruta: '/api/catalogo-digital',
  modulo: 'Catálogo digital',
  resumen: 'Consultar libros disponibles en formato digital',
  respuesta: EsquemaLibroCatalogoDigital.array(),
});

rutasClientes.get('/catalogo-digital', async (_req, res) => {
  const libros = await obtenerCatalogoDigital();

  res.json({
    ok: true,
    data: libros,
  });
});

// GET: lista de deseos del cliente
documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/lista-deseos',
  modulo: 'Clientes',
  resumen: 'Consultar la lista de deseos del cliente autenticado',
  respuesta: EsquemaLibroListaDeseos.array(),
});

rutasClientes.get(
  '/mi-cuenta/lista-deseos',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'PERFIL_NO_CLIENTE',
        'La cuenta no está vinculada a un cliente'
      );
    }

    const lista = await obtenerListaDeseos(clienteId);

    res.json({
      ok: true,
      data: lista,
    });
  }
);

documentar({
  metodo: 'get',
  ruta: '/api/reportes/ventas-por-canal',
  modulo: 'Reportes',
  resumen: 'Consultar ventas mensuales agrupadas por canal',
  respuesta: EsquemaVentaPorCanal.array(),
});

rutasClientes.get(
  '/reportes/ventas-por-canal',
  requiereRol('Administrador', 'Gerente'),
  async (_req, res) => {
    res.json({
      ok: true,
      data: await obtenerVentasPorCanal(),
    });
  },
);


documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/multas/pendientes',
  modulo: 'Clientes',
  resumen: 'Consultar las multas pendientes del cliente autenticado',
  respuesta: EsquemaMultasPendientesCliente.nullable(),
});

rutasClientes.get(
  '/mi-cuenta/multas/pendientes',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'SIN_PERFIL_CLIENTE',
        'La cuenta no tiene un perfil de cliente',
      );
    }

    res.json({
      ok: true,
      data: await obtenerMultasPendientes(clienteId),
    });
  },
);

documentar({
  metodo: 'get',
  ruta: '/api/reportes/facturas',
  modulo: 'Reportes',
  resumen: 'Consultar facturas con totales, formas de pago y estado de pago',
  respuesta: EsquemaFactura.array(),
});

rutasClientes.get(
  '/reportes/facturas',
  requiereRol('Administrador', 'Gerente'),
  async (_req, res) => {
    res.json({
      ok: true,
      data: await obtenerFacturas(),
    });
  },
);

// POST: registrar un pago de multa del cliente autenticado
documentar({
  metodo: 'post',
  ruta: '/api/mi-cuenta/multas/:multaId/pagos',
  params: ParametroPagoMulta,
  modulo: 'Clientes',
  resumen: 'Registrar un pago total o parcial de una multa del cliente autenticado',
  cuerpo: RegistrarPagoMulta,
  respuesta: EsquemaPagoMultaRegistrado,
});

rutasClientes.post(
  '/mi-cuenta/multas/:multaId/pagos',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'SIN_PERFIL_CLIENTE',
        'La cuenta no tiene un perfil de cliente',
      );
    }

    const parametros = ParametroPagoMulta.parse(req.params);
    const datos = RegistrarPagoMulta.parse(req.body);

    res.json({
      ok: true,
      data: await registrarPagoMulta(clienteId, parametros, datos),
    });
  },
);

documentar({
  metodo: 'get',
  ruta: '/api/reportes/inventario-sucursales',
  modulo: 'Reportes',
  resumen: 'Consultar existencias y distribución de inventario por sucursal',
  respuesta: EsquemaInventarioSucursal.array(),
});

rutasClientes.get(
  '/reportes/inventario-sucursales',
  requiereRol('Administrador', 'Gerente'),
  async (_req, res) => {
    res.json({
      ok: true,
      data: await obtenerInventarioSucursales(),
    });
  },
);

documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/limite-prestamos',
  modulo: 'Clientes',
  resumen: 'Consultar el límite de préstamos y la elegibilidad del cliente autenticado',
  respuesta: EsquemaLimitePrestamosCliente.nullable(),
});

rutasClientes.get(
  '/mi-cuenta/limite-prestamos',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'SIN_PERFIL_CLIENTE',
        'La cuenta no tiene un perfil de cliente',
      );
    }

    res.json({
      ok: true,
      data: await obtenerLimitePrestamosCliente(clienteId),
    });
  },
);

documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/reservas/pendientes',
  modulo: 'Clientes',
  resumen: 'Consultar las reservas pendientes y la posición del cliente en la fila',
  respuesta: EsquemaReservaPendienteCliente.array(),
});

rutasClientes.get(
  '/mi-cuenta/reservas/pendientes',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'SIN_PERFIL_CLIENTE',
        'La cuenta no tiene un perfil de cliente',
      );
    }

    res.json({
      ok: true,
      data: await obtenerReservasPendientes(clienteId),
    });
  },
);

// GET: credenciales inactivas de clientes
documentar({
  metodo: 'get',
  ruta: '/api/reportes/credenciales-clientes-inactivas',
  modulo: 'Reportes',
  resumen: 'Consultar credenciales de clientes inactivas, suspendidas o vencidas',
  respuesta: EsquemaCredencialClienteInactiva.array(),
});

rutasClientes.get(
  '/reportes/credenciales-clientes-inactivas',
  requiereRol('Administrador', 'Gerente'),
  async (_req, res) => {
    res.json({
      ok: true,
      data: await obtenerCredencialesClientesInactivas(),
    });
  },
);

// GET: credenciales de empleados
documentar({
  metodo: 'get',
  ruta: '/api/reportes/credenciales-empleados',
  modulo: 'Reportes',
  resumen: 'Consultar empleados, sus cuentas y las credenciales que han emitido',
  respuesta: EsquemaCredencialEmpleado.array(),
});

rutasClientes.get(
  '/reportes/credenciales-empleados',
  requiereRol('Administrador', 'Gerente'),
  async (_req, res) => {
    res.json({
      ok: true,
      data: await obtenerCredencialesEmpleados(),
    });
  },
);


// POST /api/mi-cuenta/reservas
// Crear una reserva para el cliente autenticado.

documentar({
  metodo: 'post',
  ruta: '/api/mi-cuenta/reservas',
  modulo: 'Clientes',
  resumen: 'Crear una reserva de un libro para el cliente autenticado',
  cuerpo: CrearReserva,
  respuesta: EsquemaReservaCreada,
  codigoExito: 201,
});

rutasClientes.post(
  '/mi-cuenta/reservas',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'SIN_PERFIL_CLIENTE',
        'La cuenta no tiene un perfil de cliente',
      );
    }

    const datos = CrearReserva.parse(req.body);

    res.status(201).json({
      ok: true,
      data: await crearReserva(clienteId, datos.libroId),
    });
  },
);

// DELETE /api/mi-cuenta/reservas/:reservaId
// Cancelar una reserva pendiente del cliente autenticado.

documentar({
  metodo: 'delete',
  ruta: '/api/mi-cuenta/reservas/:reservaId',
  params: ParametroReserva,
  modulo: 'Clientes',
  resumen: 'Cancelar una reserva pendiente del cliente autenticado',
  respuesta: EsquemaReservaCancelada,
});

rutasClientes.delete(
  '/mi-cuenta/reservas/:reservaId',
  requiereRol(),
  async (req, res) => {
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'SIN_PERFIL_CLIENTE',
        'La cuenta no tiene un perfil de cliente',
      );
    }

    const { reservaId } = ParametroReserva.parse(req.params);

    if (!Number.isInteger(reservaId) || reservaId <= 0) {
      throw new ErrorApp(
        400,
        'RESERVA_ID_INVALIDO',
        'El identificador de la reserva debe ser un entero positivo',
      );
    }

    res.json({
      ok: true,
      data: await cancelarReserva(clienteId, reservaId),
    });
  },
);
