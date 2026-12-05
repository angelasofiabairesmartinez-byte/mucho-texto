// Rutas de las pantallas del cliente (Bloque 3): 01, 03, 04, 05, 06 y 08.
import { Router, type Request, type RequestHandler } from 'express';
import { z } from 'zod';
import { CompraEnLinea, CrearResena, EditarPerfil, SolicitarPrestamo } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  comprar,
  crearResena,
  editarPerfil,
  fichaLibro,
  inicioCliente,
  misPrestamos,
  misReservas,
  opcionesCompra,
  perfil,
  renovarPrestamo,
  solicitarPrestamo,
} from './cuenta.servicio.js';
import { buscarEnLaWeb } from './buscador.js';

export const rutasCuenta = Router();

const MODULO = 'Cuenta del cliente';
const ParametroLibroId = z.object({ id: z.coerce.number().int().positive() });
const ParametroPrestamoId = z.object({ prestamoId: z.coerce.number().int().positive() });
const ConsultaOpciones = z.object({
  libros: z
    .string()
    .regex(/^\d+(,\d+)*$/, 'Indica los libros separados por coma')
    .transform((t) => [...new Set(t.split(',').map(Number))].slice(0, 50)),
});

function clienteDe(req: Request): number {
  const clienteId = req.usuario?.clienteId;
  if (!clienteId) throw new ErrorApp(403, 'PERFIL_NO_CLIENTE', 'La cuenta no está vinculada a un cliente.');
  return clienteId;
}

// Sesión opcional: si hay un cliente con sesión se llena req.usuario; si no, sigue sin error.
const sesionOpcional: RequestHandler = (req, res, next) => {
  requiereRol()(req, res, () => next());
};

// RF-01.3, RF-01.4, RF-01.7 Inicio del cliente
documentar({ metodo: 'get', ruta: '/api/clientes/yo/inicio', modulo: MODULO, resumen: 'Inicio del cliente: préstamos, continuar leyendo y recomendaciones' });
rutasCuenta.get('/clientes/yo/inicio', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await inicioCliente(clienteDe(req)) });
});

// RF-03.1 a RF-03.9 Ficha del libro (con o sin sesión)
documentar({ metodo: 'get', ruta: '/api/libros/:id', modulo: MODULO, resumen: 'Ficha completa de un libro', params: ParametroLibroId });
rutasCuenta.get('/libros/:id', sesionOpcional, async (req, res, next) => {
  const p = ParametroLibroId.safeParse(req.params);
  if (!p.success) return next();
  const clienteId = req.usuario?.rol === 'Cliente' ? (req.usuario.clienteId ?? null) : null;
  res.json({ ok: true, data: await fichaLibro(p.data.id, clienteId) });
});

// Más información del libro en la web (SearXNG)
documentar({ metodo: 'get', ruta: '/api/libros/:id/web', modulo: MODULO, resumen: 'Buscar el libro en la web (SearXNG)', params: ParametroLibroId });
rutasCuenta.get('/libros/:id/web', requiereRol(), async (req, res) => {
  const { id } = ParametroLibroId.parse(req.params);
  res.json({ ok: true, data: await buscarEnLaWeb(id) });
});

// RF-03.9 Escribir una reseña
documentar({ metodo: 'post', ruta: '/api/libros/:id/resenas', modulo: MODULO, resumen: 'Escribir una reseña', params: ParametroLibroId, cuerpo: CrearResena, codigoExito: 201 });
rutasCuenta.post('/libros/:id/resenas', requiereRol('Cliente'), async (req, res) => {
  const { id } = ParametroLibroId.parse(req.params);
  const datos = CrearResena.parse(req.body);
  res.status(201).json({ ok: true, data: await crearResena(clienteDe(req), id, datos) });
});

// RF-03.3 Solicitar un préstamo en línea (dbo.sp_solicitar_prestamo)
documentar({ metodo: 'post', ruta: '/api/prestamos/solicitudes', modulo: MODULO, resumen: 'Solicitar un préstamo en línea', cuerpo: SolicitarPrestamo, codigoExito: 201 });
rutasCuenta.post('/prestamos/solicitudes', requiereRol('Cliente'), async (req, res) => {
  const { libroId, sucursalId } = SolicitarPrestamo.parse(req.body);
  res.status(201).json({ ok: true, data: await solicitarPrestamo(clienteDe(req), libroId, sucursalId ?? null) });
});

// RF-04.2, RF-04.4, RF-04.5 Opciones de compra del carrito
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/compra/opciones', modulo: MODULO, resumen: 'Descuentos, impuesto, formas de pago y sucursales para el carrito', query: ConsultaOpciones });
rutasCuenta.get('/mi-cuenta/compra/opciones', requiereRol('Cliente'), async (req, res) => {
  const { libros } = ConsultaOpciones.parse(req.query);
  res.json({ ok: true, data: await opcionesCompra(clienteDe(req), libros) });
});

// RF-04.6 Comprar en línea (dbo.sp_registrar_venta, canal L)
documentar({ metodo: 'post', ruta: '/api/mi-cuenta/compras', modulo: MODULO, resumen: 'Comprar en línea', cuerpo: CompraEnLinea, codigoExito: 201 });
rutasCuenta.post('/mi-cuenta/compras', requiereRol('Cliente'), async (req, res) => {
  const compra = CompraEnLinea.parse(req.body);
  res.status(201).json({ ok: true, data: await comprar(clienteDe(req), compra) });
});

// RF-05.1 a RF-05.5 Mis préstamos
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/prestamos', modulo: MODULO, resumen: 'Préstamos activos e historial del cliente' });
rutasCuenta.get('/mi-cuenta/prestamos', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await misPrestamos(clienteDe(req)) });
});

// RF-05.3 Renovar un préstamo propio (dbo.sp_renovar_prestamo)
documentar({ metodo: 'post', ruta: '/api/mi-cuenta/prestamos/:prestamoId/renovar', modulo: MODULO, resumen: 'Renovar un préstamo', params: ParametroPrestamoId });
rutasCuenta.post('/mi-cuenta/prestamos/:prestamoId/renovar', requiereRol('Cliente'), async (req, res) => {
  const { prestamoId } = ParametroPrestamoId.parse(req.params);
  res.json({ ok: true, data: await renovarPrestamo(clienteDe(req), prestamoId) });
});

// RF-06.1 a RF-06.5 Mis reservas (cancelar: DELETE /api/mi-cuenta/reservas/:reservaId)
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/reservas', modulo: MODULO, resumen: 'Reservas y solicitudes del cliente' });
rutasCuenta.get('/mi-cuenta/reservas', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await misReservas(clienteDe(req)) });
});

// RF-08.1 a RF-08.4 Perfil
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/perfil', modulo: MODULO, resumen: 'Perfil, credencial y resumen del cliente' });
rutasCuenta.get('/mi-cuenta/perfil', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await perfil(clienteDe(req)) });
});

// RF-08.5 Editar correo y teléfonos
documentar({ metodo: 'patch', ruta: '/api/mi-cuenta/perfil', modulo: MODULO, resumen: 'Editar correo y teléfonos', cuerpo: EditarPerfil });
rutasCuenta.patch('/mi-cuenta/perfil', requiereRol('Cliente'), async (req, res) => {
  const cambios = EditarPerfil.parse(req.body);
  res.json({ ok: true, data: await editarPerfil(clienteDe(req), cambios) });
});
