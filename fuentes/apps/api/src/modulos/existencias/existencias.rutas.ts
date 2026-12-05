// Rutas de la pantalla 17 · Catálogo e inventario (Bloque 4).
// Los movimientos se registran con POST /api/inventario/movimientos (módulo inventario).
import { Router, type Request } from 'express';
import { z } from 'zod';
import { DatosLibro, ESTADOS_INCIDENCIA, NuevoEjemplar, ReportarIncidencia } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  agregarEjemplar,
  cambiarEstadoEjemplar,
  cambiarEstadoIncidencia,
  detalleLibro,
  editarLibro,
  ejemplaresLibro,
  eliminarLibro,
  incidenciasLibro,
  librosInventario,
  movimientosLibro,
  opcionesInventario,
  registrarLibro,
  reportarIncidencia,
} from './existencias.servicio.js';

export const rutasExistencias = Router();

const MODULO = 'Catálogo e inventario';
const ROLES = ['Inventario', 'Bibliotecario', 'Gerente', 'Administrador'];
const ParametroId = z.object({ id: z.coerce.number().int().positive() });
const ConsultaLibros = z.object({
  texto: z.string().trim().max(100).optional(),
  categoria_id: z.coerce.number().int().positive().optional(),
  solo: z.enum(['POCO_STOCK', 'INCIDENCIAS']).optional(),
});
const CambiarEstadoEjemplar = z.object({ estado_ejemplar_id: z.number().int().positive() });
const CambiarEstadoIncidencia = z.object({ estado: z.enum(ESTADOS_INCIDENCIA) });

function empleadoDe(req: Request) {
  const empleadoId = req.usuario?.empleadoId;
  if (!empleadoId) throw new ErrorApp(403, 'SIN_EMPLEADO', 'La cuenta no tiene un empleado vinculado');
  return empleadoId;
}

documentar({ metodo: 'get', ruta: '/api/inventario/opciones', modulo: MODULO, resumen: 'Catálogos para los formularios y cubículos de la sucursal del empleado' });
rutasExistencias.get('/inventario/opciones', requiereRol(...ROLES), async (req, res) => {
  res.json({ ok: true, data: await opcionesInventario(empleadoDe(req)) });
});

documentar({
  metodo: 'get', ruta: '/api/inventario/libros', modulo: MODULO, query: ConsultaLibros,
  resumen: 'Libros con existencias en la sucursal y en total, ejemplares e incidencias abiertas (RF-17.3)',
});
rutasExistencias.get('/inventario/libros', requiereRol(...ROLES), async (req, res) => {
  res.json({ ok: true, data: await librosInventario(empleadoDe(req), ConsultaLibros.parse(req.query)) });
});

documentar({ metodo: 'post', ruta: '/api/libros', modulo: MODULO, cuerpo: DatosLibro, codigoExito: 201, resumen: 'Registrar un libro (RF-17.1 · sp_registrar_libro)' });
rutasExistencias.post('/libros', requiereRol(...ROLES), async (req, res) => {
  res.status(201).json({ ok: true, data: await registrarLibro(DatosLibro.parse(req.body)) });
});

documentar({ metodo: 'get', ruta: '/api/libros/:id/inventario', modulo: MODULO, params: ParametroId, resumen: 'Ficha completa del libro con su stock por sucursal (RF-17.3)' });
rutasExistencias.get('/libros/:id/inventario', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await detalleLibro(id) });
});

documentar({ metodo: 'put', ruta: '/api/libros/:id', modulo: MODULO, params: ParametroId, cuerpo: DatosLibro, resumen: 'Editar un libro (RF-17.2 · sp_editar_libro)' });
rutasExistencias.put('/libros/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await editarLibro(id, DatosLibro.parse(req.body)) });
});

documentar({ metodo: 'delete', ruta: '/api/libros/:id', modulo: MODULO, params: ParametroId, resumen: 'Eliminar un libro sin ejemplares ni historial (RF-17.2 · sp_eliminar_libro)' });
rutasExistencias.delete('/libros/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await eliminarLibro(id) });
});

documentar({ metodo: 'get', ruta: '/api/libros/:id/ejemplares', modulo: MODULO, params: ParametroId, resumen: 'Ejemplares del libro con su sucursal, ubicación y estado (RF-17.4)' });
rutasExistencias.get('/libros/:id/ejemplares', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await ejemplaresLibro(id) });
});

documentar({
  metodo: 'post', ruta: '/api/libros/:id/ejemplares', modulo: MODULO, params: ParametroId, cuerpo: NuevoEjemplar, codigoExito: 201,
  resumen: 'Agregar un ejemplar en la sucursal del empleado; suma 1 al stock (RF-17.4 · sp_registrar_ejemplar)',
});
rutasExistencias.post('/libros/:id/ejemplares', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.status(201).json({ ok: true, data: await agregarEjemplar(id, NuevoEjemplar.parse(req.body), empleadoDe(req)) });
});

documentar({
  metodo: 'patch', ruta: '/api/ejemplares/:id', modulo: MODULO, params: ParametroId, cuerpo: CambiarEstadoEjemplar,
  resumen: 'Cambiar el estado de un ejemplar (RF-17.4 · sp_cambiar_estado_ejemplar)',
});
rutasExistencias.patch('/ejemplares/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const { estado_ejemplar_id } = CambiarEstadoEjemplar.parse(req.body);
  res.json({ ok: true, data: await cambiarEstadoEjemplar(id, estado_ejemplar_id) });
});

documentar({ metodo: 'get', ruta: '/api/libros/:id/incidencias', modulo: MODULO, params: ParametroId, resumen: 'Incidencias de los ejemplares del libro (RF-17.5)' });
rutasExistencias.get('/libros/:id/incidencias', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await incidenciasLibro(id) });
});

documentar({ metodo: 'post', ruta: '/api/incidencias', modulo: MODULO, cuerpo: ReportarIncidencia, codigoExito: 201, resumen: 'Reportar una incidencia (RF-17.5 · sp_registrar_incidencia)' });
rutasExistencias.post('/incidencias', requiereRol(...ROLES), async (req, res) => {
  res.status(201).json({ ok: true, data: await reportarIncidencia(ReportarIncidencia.parse(req.body), empleadoDe(req)) });
});

documentar({
  metodo: 'patch', ruta: '/api/incidencias/:id', modulo: MODULO, params: ParametroId, cuerpo: CambiarEstadoIncidencia,
  resumen: 'Cambiar el estado de una incidencia (RF-17.5 · sp_actualizar_incidencia)',
});
rutasExistencias.patch('/incidencias/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const { estado } = CambiarEstadoIncidencia.parse(req.body);
  res.json({ ok: true, data: await cambiarEstadoIncidencia(id, estado) });
});

documentar({ metodo: 'get', ruta: '/api/libros/:id/movimientos', modulo: MODULO, params: ParametroId, resumen: 'Últimos movimientos de inventario del libro (RF-17.6)' });
rutasExistencias.get('/libros/:id/movimientos', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await movimientosLibro(id) });
});
