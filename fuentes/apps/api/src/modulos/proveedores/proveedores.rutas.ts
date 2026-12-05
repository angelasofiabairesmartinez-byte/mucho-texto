// Rutas de la pantalla 19 · Compras y proveedores (Bloque 4).
import { Router, type Request } from 'express';
import { z } from 'zod';
import { DatosProveedor } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  detalleCompra,
  editarProveedor,
  eliminarProveedor,
  librosCompra,
  listarCompras,
  listarProveedores,
  opcionesCompras,
  registrarProveedor,
} from './proveedores.servicio.js';

export const rutasProveedores = Router();

const MODULO = 'Compras y proveedores';
const ROLES = ['Compras', 'Gerente', 'Administrador'];
const ParametroId = z.object({ id: z.coerce.number().int().positive() });
const ConsultaTexto = z.object({ texto: z.string().trim().max(100).optional() });
const ConsultaLibros = z.object({ buscar: z.string().trim().max(100).default(''), sucursal_id: z.coerce.number().int().positive() });
const ConsultaCompras = z.object({
  proveedor_id: z.coerce.number().int().positive().optional(),
  texto: z.string().trim().max(40).optional(),
});

function empleadoDe(req: Request) {
  const empleadoId = req.usuario?.empleadoId;
  if (!empleadoId) throw new ErrorApp(403, 'SIN_EMPLEADO', 'La cuenta no tiene un empleado vinculado');
  return empleadoId;
}

documentar({ metodo: 'get', ruta: '/api/compras/opciones', modulo: MODULO, resumen: 'Sucursal del empleado y lista de sucursales' });
rutasProveedores.get('/compras/opciones', requiereRol(...ROLES), async (req, res) => {
  res.json({ ok: true, data: await opcionesCompras(empleadoDe(req)) });
});

documentar({ metodo: 'get', ruta: '/api/compras/libros', modulo: MODULO, query: ConsultaLibros, resumen: 'Libros para comprar con su último costo y existencia en la sucursal (RF-19.2)' });
rutasProveedores.get('/compras/libros', requiereRol(...ROLES), async (req, res) => {
  const { buscar, sucursal_id } = ConsultaLibros.parse(req.query);
  res.json({ ok: true, data: await librosCompra(buscar, sucursal_id) });
});

documentar({ metodo: 'get', ruta: '/api/compras', modulo: MODULO, query: ConsultaCompras, resumen: 'Compras recientes por proveedor, número de compra o factura (RF-19.4 · vw_compras_proveedor)' });
rutasProveedores.get('/compras', requiereRol(...ROLES), async (req, res) => {
  res.json({ ok: true, data: await listarCompras(ConsultaCompras.parse(req.query)) });
});

documentar({ metodo: 'get', ruta: '/api/compras/:id', modulo: MODULO, params: ParametroId, resumen: 'Detalle de una compra con sus libros (RF-19.4)' });
rutasProveedores.get('/compras/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await detalleCompra(id) });
});

documentar({ metodo: 'get', ruta: '/api/proveedores', modulo: MODULO, query: ConsultaTexto, resumen: 'Proveedores con sus compras (RF-19.1 · vw_proveedores)' });
rutasProveedores.get('/proveedores', requiereRol(...ROLES), async (req, res) => {
  const { texto } = ConsultaTexto.parse(req.query);
  res.json({ ok: true, data: await listarProveedores(texto) });
});

documentar({ metodo: 'post', ruta: '/api/proveedores', modulo: MODULO, cuerpo: DatosProveedor, codigoExito: 201, resumen: 'Registrar un proveedor (sp_registrar_proveedor)' });
rutasProveedores.post('/proveedores', requiereRol(...ROLES), async (req, res) => {
  res.status(201).json({ ok: true, data: await registrarProveedor(DatosProveedor.parse(req.body)) });
});

documentar({ metodo: 'put', ruta: '/api/proveedores/:id', modulo: MODULO, params: ParametroId, cuerpo: DatosProveedor, resumen: 'Editar un proveedor (sp_editar_proveedor)' });
rutasProveedores.put('/proveedores/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await editarProveedor(id, DatosProveedor.parse(req.body)) });
});

documentar({ metodo: 'delete', ruta: '/api/proveedores/:id', modulo: MODULO, params: ParametroId, resumen: 'Eliminar un proveedor sin compras (sp_eliminar_proveedor)' });
rutasProveedores.delete('/proveedores/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await eliminarProveedor(id) });
});
