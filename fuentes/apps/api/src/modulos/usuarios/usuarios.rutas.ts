// Rutas de la pantalla 21 · Usuarios y bitácora (solo Administrador).
import { Router, type Request } from 'express';
import { z } from 'zod';
import { ACCIONES_BITACORA, CambiarEstadoCuenta, CambiarRol, CrearCuenta, RegistrarEmpleado } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  cambiarEstado,
  cambiarRol,
  consultarBitacora,
  crearCuenta,
  listarCuentas,
  listarEmpleados,
  opcionesUsuarios,
  registrarEmpleado,
  restablecerContrasena,
  unaCuenta,
} from './usuarios.servicio.js';

export const rutasUsuarios = Router();

const MODULO = 'Usuarios y bitácora';
const soloAdmin = requiereRol('Administrador');
const yo = (req: Request) => req.usuario!.usuarioId;
const ParametroId = z.object({ id: z.coerce.number().int().positive() });
const vacioANulo = (v: unknown) => (v === '' ? undefined : v);
const FiltrosCuentas = z.object({
  texto: z.string().trim().max(100).optional(),
  rol_id: z.preprocess(vacioANulo, z.coerce.number().int().positive().optional()),
  estado: z.preprocess(vacioANulo, z.coerce.number().int().min(0).max(1).optional()) as z.ZodType<0 | 1 | undefined>,
  tipo: z.preprocess(vacioANulo, z.enum(['EMPLEADO', 'CLIENTE']).optional()),
});
const FiltrosEmpleados = z.object({
  texto: z.string().trim().max(100).optional(),
  cargo_id: z.preprocess(vacioANulo, z.coerce.number().int().positive().optional()),
  sin_cuenta: z.preprocess(vacioANulo, z.coerce.number().int().min(0).max(1).optional()),
});
const FiltrosBitacora = z.object({
  usuario: z.string().trim().max(50).optional(),
  accion: z.preprocess(vacioANulo, z.enum(ACCIONES_BITACORA).optional()),
  tabla: z.string().trim().max(100).optional(),
  desde: z.preprocess(vacioANulo, z.iso.date().optional()),
  hasta: z.preprocess(vacioANulo, z.iso.date().optional()),
  pagina: z.coerce.number().int().positive().default(1),
});

documentar({ metodo: 'get', ruta: '/api/usuarios/opciones', modulo: MODULO, resumen: 'Roles y cargos para los formularios' });
rutasUsuarios.get('/usuarios/opciones', soloAdmin, async (_req, res) => {
  res.json({ ok: true, data: await opcionesUsuarios() });
});

documentar({ metodo: 'get', ruta: '/api/usuarios', modulo: MODULO, query: FiltrosCuentas, resumen: 'Cuentas de empleados y clientes con su rol, estado y último acceso (RF-21.1)' });
rutasUsuarios.get('/usuarios', soloAdmin, async (req, res) => {
  res.json({ ok: true, data: await listarCuentas(FiltrosCuentas.parse(req.query)) });
});

documentar({ metodo: 'post', ruta: '/api/usuarios', modulo: MODULO, cuerpo: CrearCuenta, codigoExito: 201, resumen: 'Crear la cuenta de un empleado con una contraseña temporal (RF-21.2)' });
rutasUsuarios.post('/usuarios', soloAdmin, async (req, res) => {
  res.status(201).json({ ok: true, data: await crearCuenta(CrearCuenta.parse(req.body), yo(req)) });
});

documentar({ metodo: 'get', ruta: '/api/usuarios/:id', modulo: MODULO, params: ParametroId, resumen: 'Una cuenta (RF-21.1)' });
rutasUsuarios.get('/usuarios/:id', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await unaCuenta(id) });
});

documentar({ metodo: 'patch', ruta: '/api/usuarios/:id/rol', modulo: MODULO, params: ParametroId, cuerpo: CambiarRol, resumen: 'Cambiar el rol de una cuenta de empleado (RF-21.3)' });
rutasUsuarios.patch('/usuarios/:id/rol', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await cambiarRol(id, CambiarRol.parse(req.body).rol_id, yo(req)) });
});

documentar({ metodo: 'patch', ruta: '/api/usuarios/:id/estado', modulo: MODULO, params: ParametroId, cuerpo: CambiarEstadoCuenta, resumen: 'Activar o desactivar una cuenta; al desactivarla se cierran sus sesiones (RF-21.4)' });
rutasUsuarios.patch('/usuarios/:id/estado', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await cambiarEstado(id, CambiarEstadoCuenta.parse(req.body).estado, yo(req)) });
});

documentar({ metodo: 'post', ruta: '/api/usuarios/:id/restablecer-contrasena', modulo: MODULO, params: ParametroId, resumen: 'Poner una contraseña temporal y cerrar sus sesiones (RF-21.5)' });
rutasUsuarios.post('/usuarios/:id/restablecer-contrasena', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await restablecerContrasena(id, yo(req)) });
});

documentar({ metodo: 'get', ruta: '/api/empleados', modulo: MODULO, query: FiltrosEmpleados, resumen: 'Empleados con su cuenta, si tienen (RF-21.6)' });
rutasUsuarios.get('/empleados', soloAdmin, async (req, res) => {
  const f = FiltrosEmpleados.parse(req.query);
  res.json({ ok: true, data: await listarEmpleados({ ...f, sin_cuenta: f.sin_cuenta === 1 }) });
});

documentar({ metodo: 'post', ruta: '/api/empleados', modulo: MODULO, cuerpo: RegistrarEmpleado, codigoExito: 201, resumen: 'Registrar un empleado: persona y empleado en una transacción (RF-21.6)' });
rutasUsuarios.post('/empleados', soloAdmin, async (req, res) => {
  res.status(201).json({ ok: true, data: await registrarEmpleado(RegistrarEmpleado.parse(req.body), yo(req)) });
});

documentar({ metodo: 'get', ruta: '/api/auditoria', modulo: MODULO, query: FiltrosBitacora, resumen: 'Bitácora por usuario, acción, tabla y fechas, de 15 en 15 (RF-21.7)' });
rutasUsuarios.get('/auditoria', soloAdmin, async (req, res) => {
  res.json({ ok: true, data: await consultarBitacora(FiltrosBitacora.parse(req.query)) });
});
