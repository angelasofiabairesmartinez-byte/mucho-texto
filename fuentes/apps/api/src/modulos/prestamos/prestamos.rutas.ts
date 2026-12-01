import { Router } from 'express';
import { RegistrarPrestamo, EsquemaPrestamoRegistrado } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { registrarPrestamo } from './prestamos.servicio.js';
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
  mock: true,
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


