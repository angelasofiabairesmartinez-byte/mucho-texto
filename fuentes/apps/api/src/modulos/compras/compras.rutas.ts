
import { Router } from 'express';
import {
  RegistrarCompraProveedor,
  EsquemaCompraProveedorRegistrada,
} from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { ErrorApp } from '../../compartido/errores.js';
import { registrarCompraProveedor } from './compras.servicio.js';

export const rutasCompras = Router();



documentar({
  metodo: 'post',
  ruta: '/api/compras/proveedor',
  modulo: 'Compras',
  resumen: 'Registrar una compra a proveedor',
  cuerpo: RegistrarCompraProveedor,
  respuesta: EsquemaCompraProveedorRegistrada,
  codigoExito: 201,
});

rutasCompras.post(
  '/compras/proveedor',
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

    const datos = RegistrarCompraProveedor.parse(req.body);
    const resultado = await registrarCompraProveedor(datos, empleadoId);

    res.status(201).json({ ok: true, data: resultado });
  }
);