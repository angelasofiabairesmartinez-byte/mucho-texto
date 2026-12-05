// Rutas de las pantallas 21 · Usuarios y bitácora y 22 · Ajustes (solo Administrador).
import { Router, type Request } from 'express';
import { z } from 'zod';
import {
  CambiarEstadoUsuario,
  CambiarRol,
  CATALOGOS,
  CrearEmpleado,
  FiltrosBitacora,
  FiltrosUsuarios,
  GuardarCatalogo,
  GuardarDescuento,
  GuardarImpuesto,
  GuardarSucursal,
  GuardarTipoCliente,
  RestablecerContrasena,
} from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  cambiarEstado,
  cambiarRol,
  consultarBitacora,
  crearEmpleado,
  guardarCatalogo,
  guardarDescuento,
  guardarImpuesto,
  guardarSucursal,
  guardarTipoCliente,
  listarUsuarios,
  obtenerAjustes,
  opcionesUsuarios,
  restablecerContrasena,
} from './administracion.servicio.js';

export const rutasAdministracion = Router();

const USUARIOS = 'Usuarios y bitácora';
const AJUSTES = 'Ajustes';
const soloAdmin = requiereRol('Administrador');
const ParametroId = z.object({ id: z.coerce.number().int().positive() });
const ParametroCatalogo = z.object({ catalogo: z.enum(CATALOGOS) });
const ParametroCatalogoId = ParametroCatalogo.extend({ id: z.coerce.number().int().positive() });
const admin = (req: Request) => req.usuario!.usuarioId;

// ---------- Pantalla 21 ----------
documentar({ metodo: 'get', ruta: '/api/admin/usuarios', modulo: USUARIOS, query: FiltrosUsuarios, resumen: 'Usuarios con su rol, tipo, estado y último acceso (vw_usuarios)' });
rutasAdministracion.get('/admin/usuarios', soloAdmin, async (req, res) => {
  res.json({ ok: true, data: await listarUsuarios(FiltrosUsuarios.parse(req.query)) });
});

documentar({ metodo: 'get', ruta: '/api/admin/usuarios/opciones', modulo: USUARIOS, resumen: 'Roles, cargos y sucursales para los formularios' });
rutasAdministracion.get('/admin/usuarios/opciones', soloAdmin, async (_req, res) => {
  res.json({ ok: true, data: await opcionesUsuarios() });
});

documentar({ metodo: 'post', ruta: '/api/admin/empleados', modulo: USUARIOS, cuerpo: CrearEmpleado, codigoExito: 201, resumen: 'Registrar un empleado con su usuario y su acceso (sp_crear_usuario_empleado)' });
rutasAdministracion.post('/admin/empleados', soloAdmin, async (req, res) => {
  res.status(201).json({ ok: true, data: await crearEmpleado(CrearEmpleado.parse(req.body), admin(req)) });
});

documentar({ metodo: 'patch', ruta: '/api/admin/usuarios/:id/rol', modulo: USUARIOS, params: ParametroId, cuerpo: CambiarRol, resumen: 'Cambiar el rol de un usuario (sp_cambiar_rol_usuario)' });
rutasAdministracion.patch('/admin/usuarios/:id/rol', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const { rol_id } = CambiarRol.parse(req.body);
  res.json({ ok: true, data: await cambiarRol(id, rol_id, admin(req)) });
});

documentar({ metodo: 'patch', ruta: '/api/admin/usuarios/:id/estado', modulo: USUARIOS, params: ParametroId, cuerpo: CambiarEstadoUsuario, resumen: 'Activar o desactivar un usuario (sp_cambiar_estado_usuario)' });
rutasAdministracion.patch('/admin/usuarios/:id/estado', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const { estado } = CambiarEstadoUsuario.parse(req.body);
  res.json({ ok: true, data: await cambiarEstado(id, estado, admin(req)) });
});

documentar({ metodo: 'post', ruta: '/api/admin/usuarios/:id/restablecer-contrasena', modulo: USUARIOS, params: ParametroId, cuerpo: RestablecerContrasena, resumen: 'Poner una contraseña nueva y cerrar sus sesiones' });
rutasAdministracion.post('/admin/usuarios/:id/restablecer-contrasena', soloAdmin, async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const { contrasena } = RestablecerContrasena.parse(req.body);
  res.json({ ok: true, data: await restablecerContrasena(id, contrasena, admin(req)) });
});

documentar({ metodo: 'get', ruta: '/api/admin/bitacora', modulo: USUARIOS, query: FiltrosBitacora, resumen: 'Bitácora de auditoría por fechas, usuario, acción y tabla, de 50 en 50 (vw_bitacora)' });
rutasAdministracion.get('/admin/bitacora', soloAdmin, async (req, res) => {
  res.json({ ok: true, data: await consultarBitacora(FiltrosBitacora.parse(req.query)) });
});

// ---------- Pantalla 22 ----------
documentar({ metodo: 'get', ruta: '/api/admin/ajustes', modulo: AJUSTES, resumen: 'Tipos de cliente, descuentos, impuestos, sucursales y catálogos' });
rutasAdministracion.get('/admin/ajustes', soloAdmin, async (_req, res) => {
  res.json({ ok: true, data: await obtenerAjustes() });
});

// Crear (POST) y editar (PUT /:id) usan el mismo SP
function guardar<T>(ruta: string, esquema: z.ZodType<T>, sp: (id: number | null, d: T) => Promise<unknown>, resumen: string) {
  documentar({ metodo: 'post', ruta: `/api/admin/${ruta}`, modulo: AJUSTES, cuerpo: esquema, codigoExito: 201, resumen: `Crear: ${resumen}` });
  rutasAdministracion.post(`/admin/${ruta}`, soloAdmin, async (req, res) => {
    res.status(201).json({ ok: true, data: await sp(null, esquema.parse(req.body)) });
  });
  documentar({ metodo: 'put', ruta: `/api/admin/${ruta}/:id`, modulo: AJUSTES, params: ParametroId, cuerpo: esquema, resumen: `Editar: ${resumen}` });
  rutasAdministracion.put(`/admin/${ruta}/:id`, soloAdmin, async (req, res) => {
    const { id } = ParametroId.parse(req.params);
    res.json({ ok: true, data: await sp(id, esquema.parse(req.body)) });
  });
}

guardar('tipos-cliente', GuardarTipoCliente, guardarTipoCliente, 'tipo de cliente (sp_guardar_tipo_cliente)');
guardar('descuentos', GuardarDescuento, guardarDescuento, 'descuento (sp_guardar_descuento)');
guardar('impuestos', GuardarImpuesto, guardarImpuesto, 'impuesto (sp_guardar_impuesto)');
guardar('sucursales', GuardarSucursal, guardarSucursal, 'sucursal (sp_guardar_sucursal)');

documentar({ metodo: 'post', ruta: '/api/admin/catalogos/:catalogo', modulo: AJUSTES, params: ParametroCatalogo, cuerpo: GuardarCatalogo, codigoExito: 201, resumen: 'Crear en un catálogo: categoría, editorial, idioma, formato, forma de pago o cargo (sp_guardar_catalogo)' });
rutasAdministracion.post('/admin/catalogos/:catalogo', soloAdmin, async (req, res) => {
  const { catalogo } = ParametroCatalogo.parse(req.params);
  res.status(201).json({ ok: true, data: await guardarCatalogo(catalogo, null, GuardarCatalogo.parse(req.body)) });
});

documentar({ metodo: 'put', ruta: '/api/admin/catalogos/:catalogo/:id', modulo: AJUSTES, params: ParametroCatalogoId, cuerpo: GuardarCatalogo, resumen: 'Editar un registro de un catálogo (sp_guardar_catalogo)' });
rutasAdministracion.put('/admin/catalogos/:catalogo/:id', soloAdmin, async (req, res) => {
  const { catalogo, id } = ParametroCatalogoId.parse(req.params);
  res.json({ ok: true, data: await guardarCatalogo(catalogo, id, GuardarCatalogo.parse(req.body)) });
});
