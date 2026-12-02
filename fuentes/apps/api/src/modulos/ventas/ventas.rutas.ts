import { Router } from 'express';
import {
  RegistrarVenta,
  EsquemaVentaRegistrada,
} from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { ErrorApp } from '../../compartido/errores.js';
import { registrarVenta } from './ventas.servicio.js';

export const rutasVentas = Router();

documentar({
  metodo: 'post',
  ruta: '/api/ventas',
  modulo: 'Ventas',
  resumen: 'Registrar una venta',
  cuerpo: RegistrarVenta,
  respuesta: EsquemaVentaRegistrada,
  codigoExito: 201,
});

rutasVentas.post(
  '/ventas',
  requiereRol('Bibliotecario', 'Operador de préstamos', 'Administrador'),
  async (req, res) => {
    const empleadoId = req.usuario?.empleadoId;

    if (!empleadoId) {
      throw new ErrorApp(
        403,
        'SIN_EMPLEADO',
        'La cuenta no tiene un empleado vinculado'
      );
    }

    const datos = RegistrarVenta.parse(req.body);
    const resultado = await registrarVenta(datos, empleadoId);

    res.status(201).json({ ok: true, data: resultado });
  }
);
