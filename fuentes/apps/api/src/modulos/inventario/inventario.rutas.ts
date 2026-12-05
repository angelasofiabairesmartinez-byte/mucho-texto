import { Router } from 'express';
import {
  RegistrarMovimientoInventario,
  EsquemaMovimientoInventarioRegistrado,
} from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { ErrorApp } from '../../compartido/errores.js';
import { registrarMovimientoInventario } from './inventario.servicio.js';

export const rutasInventario = Router();

documentar({
  metodo: 'post',
  ruta: '/api/inventario/movimientos',
  modulo: 'Inventario',
  resumen: 'Registrar un movimiento de inventario',
  cuerpo: RegistrarMovimientoInventario,
  respuesta: EsquemaMovimientoInventarioRegistrado,
  codigoExito: 201,
});

rutasInventario.post(
  '/inventario/movimientos',
  requiereRol('Inventario', 'Bibliotecario', 'Gerente', 'Administrador'),
  async (req, res) => {
    const empleadoId = req.usuario?.empleadoId;

    if (!empleadoId) {
      throw new ErrorApp(
        403,
        'SIN_EMPLEADO',
        'La cuenta no tiene un empleado vinculado'
      );
    }

    const datos = RegistrarMovimientoInventario.parse(req.body);
    const resultado = await registrarMovimientoInventario(datos, empleadoId);

    res.status(201).json({ ok: true, data: resultado });
  }
);