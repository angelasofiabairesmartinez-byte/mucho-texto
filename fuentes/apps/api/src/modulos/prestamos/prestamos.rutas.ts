import { Router } from 'express';
import {
  RegistrarPrestamo,
  EsquemaPrestamoRegistrado,
  RegistrarDevolucion,
  EsquemaDevolucionRegistrada,
  ParametroPrestamo,
  EsquemaPrestamoRenovado,
} from '@muchotexto/shared';

import {
  registrarPrestamo,
  registrarDevolucion,
  renovarPrestamo,
} from './prestamos.servicio.js';
} from '@muchotexto/shared';

import { registrarPrestamo, registrarDevolucion } from './prestamos.servicio.js';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { ErrorApp } from '../../compartido/errores.js';


export const rutasPrestamos = Router();

// Pantalla 14 · RF-14.4
documentar({
  metodo: 'post',
  ruta: '/api/prestamos',
  modulo: 'Préstamos',
  resumen: 'Registrar un préstamo',
  cuerpo: RegistrarPrestamo,
  respuesta: EsquemaPrestamoRegistrado,
  codigoExito: 201,
});

rutasPrestamos.post(
  '/prestamos',
  requiereRol('Bibliotecario', 'Operador de préstamos', 'Administrador'),
  async (req, res) => {
    const empleadoId = req.usuario?.empleadoId;

    if (!empleadoId) {
      throw new ErrorApp(403, 'SIN_EMPLEADO', 'La cuenta no tiene un empleado vinculado');
    }

    const datos = RegistrarPrestamo.parse(req.body);
    const resultado = await registrarPrestamo(datos, empleadoId);

    res.status(201).json({ ok: true, data: resultado });
  }
);

// POST /api/devoluciones
documentar({
  metodo: 'post',
  ruta: '/api/devoluciones',
  modulo: 'Préstamos',
  resumen: 'Registrar la devolución de ejemplares',
  cuerpo: RegistrarDevolucion,
  respuesta: EsquemaDevolucionRegistrada,
  codigoExito: 201,
});

rutasPrestamos.post(
  '/devoluciones',
  requiereRol('Bibliotecario', 'Operador de préstamos', 'Administrador'),
  async (req, res) => {
    const empleadoId = req.usuario?.empleadoId;

    if (!empleadoId) {
      throw new ErrorApp(403, 'SIN_EMPLEADO', 'La cuenta no tiene un empleado vinculado');
    }

    const datos = RegistrarDevolucion.parse(req.body);
    const resultado = await registrarDevolucion(datos, empleadoId);

    res.status(201).json({ ok: true, data: resultado });
  }
);

// POST /api/prestamos/:prestamoId/renovar
documentar({
  metodo: 'post',
  ruta: '/api/prestamos/:prestamoId/renovar',
  modulo: 'Préstamos',
  resumen: 'Renovar un préstamo',
  params: ParametroPrestamo,
  respuesta: EsquemaPrestamoRenovado,
});

rutasPrestamos.post(
  '/prestamos/:prestamoId/renovar',
  requiereRol('Bibliotecario', 'Operador de préstamos', 'Administrador'),
  async (req, res) => {
    const parametros = ParametroPrestamo.parse(req.params);
    const resultado = await renovarPrestamo(parametros);

    res.status(200).json({ ok: true, data: resultado });
  }
);

    const datos = RegistrarDevolucion.parse(req.body);
    const resultado = await registrarDevolucion(datos, empleadoId);

    res.status(201).json({ ok: true, data: resultado });
  }
);
