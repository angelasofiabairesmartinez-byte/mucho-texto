// Rutas de las pantallas del empleado (Bloque 4): 13 Inicio, 14 Préstamos
// y devoluciones, 15 Caja y 16 Clientes y credenciales.
import { Router, type Request } from 'express';
import { z } from 'zod';
import { CambiarCredencial, DatosCliente, PagarMulta, RegistrarCliente } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  buscarEjemplar,
  cambiarCredencial,
  clienteCaja,
  clienteMostrador,
  clientePorCredencial,
  consultarFactura,
  detalleCliente,
  editarCliente,
  eliminarCliente,
  historialCliente,
  inicioEmpleado,
  librosCaja,
  listarClientes,
  multasCliente,
  opcionesCaja,
  pagarMulta,
  registrarCliente,
  tiposCliente,
} from './mostrador.servicio.js';

export const rutasMostrador = Router();

// Roles de cada pantalla (los mismos del menú); el Administrador ve todas
const PRESTAMOS = ['Bibliotecario', 'Operador de préstamos', 'Administrador'];
const CAJA = ['Cajero', 'Vendedor', 'Administrador'];
const CLIENTES = ['Bibliotecario', 'Atención al cliente', 'Administrador'];
const MOSTRADOR = [...new Set([...PRESTAMOS, ...CAJA, ...CLIENTES])];

const ParametroId = z.object({ id: z.coerce.number().int().positive() });
const ParametroCodigo = z.object({ codigo: z.string().trim().min(1).max(40) });
const ParametroMulta = z.object({ multaId: z.coerce.number().int().positive() });
const ConsultaLibros = z.object({ buscar: z.string().trim().max(100).default('') });
const ConsultaClientes = z.object({
  texto: z.string().trim().max(100).optional(),
  tipo: z.coerce.number().int().positive().optional(),
  credencial: z.enum(['ACTIVA', 'VENCIDA', 'SUSPENDIDA', 'SIN']).optional(),
});
const CuerpoPagoMulta = PagarMulta.omit({ multaId: true });

function empleadoDe(req: Request) {
  const empleadoId = req.usuario?.empleadoId;
  if (!empleadoId) throw new ErrorApp(403, 'SIN_EMPLEADO', 'La cuenta no tiene un empleado vinculado');
  return empleadoId;
}

// ------------------------------------------------------------
// Pantalla 13 · Inicio del empleado
// ------------------------------------------------------------
documentar({
  metodo: 'get', ruta: '/api/empleados/yo/inicio', modulo: 'Empleado',
  resumen: 'Datos del empleado, pendientes del día y casos por atender (RF-13.1, RF-13.3, RF-13.4)',
});
rutasMostrador.get('/empleados/yo/inicio', requiereRol(), async (req, res) => {
  const empleadoId = empleadoDe(req);
  res.json({ ok: true, data: await inicioEmpleado(empleadoId, req.usuario!.usuarioId) });
});

// ------------------------------------------------------------
// Pantalla 14 · Préstamos y devoluciones
// ------------------------------------------------------------
documentar({
  metodo: 'get', ruta: '/api/clientes/:id/mostrador', modulo: 'Préstamos', params: ParametroId,
  resumen: 'Cliente en el mostrador: credencial, préstamos, multas y si puede prestar (RF-14.1, RF-14.2)',
});
rutasMostrador.get('/clientes/:id/mostrador', requiereRol(...PRESTAMOS), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await clienteMostrador(id) });
});

documentar({
  metodo: 'get', ruta: '/api/credenciales/:id/cliente', modulo: 'Préstamos', params: ParametroId,
  resumen: 'Cliente dueño del carnet escaneado (pantallas 14, 15 y 16)',
});
rutasMostrador.get('/credenciales/:id/cliente', requiereRol(...MOSTRADOR), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await clientePorCredencial(id) });
});

documentar({
  metodo: 'get', ruta: '/api/ejemplares/:codigo', modulo: 'Préstamos', params: ParametroCodigo,
  resumen: 'Ejemplar por código de barras o número, con su préstamo si está prestado (RF-14.3)',
});
rutasMostrador.get('/ejemplares/:codigo', requiereRol(...PRESTAMOS), async (req, res) => {
  const { codigo } = ParametroCodigo.parse(req.params);
  res.json({ ok: true, data: await buscarEjemplar(codigo) });
});

// ------------------------------------------------------------
// Pantalla 15 · Caja
// ------------------------------------------------------------
documentar({
  metodo: 'get', ruta: '/api/caja/opciones', modulo: 'Caja',
  resumen: 'Sucursal del empleado, formas de pago, impuestos y descuentos vigentes (RF-15.3, RF-15.4)',
});
rutasMostrador.get('/caja/opciones', requiereRol(...CAJA), async (req, res) => {
  res.json({ ok: true, data: await opcionesCaja(empleadoDe(req)) });
});

documentar({
  metodo: 'get', ruta: '/api/caja/libros', modulo: 'Caja', query: ConsultaLibros,
  resumen: 'Buscar libros por título, ISBN o número con sus existencias en la sucursal (RF-15.1)',
});
rutasMostrador.get('/caja/libros', requiereRol(...CAJA), async (req, res) => {
  const { buscar } = ConsultaLibros.parse(req.query);
  res.json({ ok: true, data: await librosCaja(empleadoDe(req), buscar) });
});

documentar({
  metodo: 'get', ruta: '/api/caja/clientes/:id', modulo: 'Caja', params: ParametroId,
  resumen: 'Cliente de la venta con su tipo y saldo de multas (RF-15.2)',
});
rutasMostrador.get('/caja/clientes/:id', requiereRol(...CAJA), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await clienteCaja(id) });
});

documentar({
  metodo: 'get', ruta: '/api/caja/clientes/:id/multas', modulo: 'Caja', params: ParametroId,
  resumen: 'Multas pendientes del cliente, una por fila (RF-15.6)',
});
rutasMostrador.get('/caja/clientes/:id/multas', requiereRol(...CAJA), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await multasCliente(id) });
});

documentar({
  metodo: 'get', ruta: '/api/facturas/:id', modulo: 'Caja', params: ParametroId,
  resumen: 'Consultar una factura por su número: detalle, descuentos, impuestos y pagos (RF-15.7 · vw_facturas)',
});
rutasMostrador.get('/facturas/:id', requiereRol(...CAJA), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await consultarFactura(id) });
});

documentar({
  metodo: 'post', ruta: '/api/multas/:multaId/pagos', modulo: 'Caja', params: ParametroMulta, cuerpo: CuerpoPagoMulta,
  resumen: 'Cobrar una multa en caja, total o parcial (RF-15.6 · sp_registrar_pago_multa)', codigoExito: 201,
});
rutasMostrador.post('/multas/:multaId/pagos', requiereRol(...CAJA), async (req, res) => {
  const { multaId } = ParametroMulta.parse(req.params);
  const { monto, formaPagoId } = CuerpoPagoMulta.parse(req.body);
  res.status(201).json({ ok: true, data: await pagarMulta(multaId, monto, formaPagoId) });
});

// ------------------------------------------------------------
// Pantalla 16 · Clientes y credenciales
// ------------------------------------------------------------
documentar({ metodo: 'get', ruta: '/api/tipos-cliente', modulo: 'Clientes del mostrador', resumen: 'Tipos de cliente con su límite de préstamos' });
rutasMostrador.get('/tipos-cliente', requiereRol(...CLIENTES), async (_req, res) => {
  res.json({ ok: true, data: await tiposCliente() });
});

documentar({
  metodo: 'get', ruta: '/api/clientes', modulo: 'Clientes del mostrador', query: ConsultaClientes,
  resumen: 'Buscar clientes por nombre, correo, teléfono o número; filtrar por tipo y credencial (RF-16.2)',
});
rutasMostrador.get('/clientes', requiereRol(...CLIENTES), async (req, res) => {
  res.json({ ok: true, data: await listarClientes(ConsultaClientes.parse(req.query)) });
});

documentar({
  metodo: 'post', ruta: '/api/clientes', modulo: 'Clientes del mostrador', cuerpo: RegistrarCliente,
  resumen: 'Registrar un cliente con credencial y acceso a la app (RF-16.1 · sp_registrar_cliente)', codigoExito: 201,
});
rutasMostrador.post('/clientes', requiereRol(...CLIENTES), async (req, res) => {
  const datos = RegistrarCliente.parse(req.body);
  res.status(201).json({ ok: true, data: await registrarCliente(datos, empleadoDe(req)) });
});

documentar({
  metodo: 'get', ruta: '/api/clientes/:id', modulo: 'Clientes del mostrador', params: ParametroId,
  resumen: 'Datos completos de un cliente (RF-16.3, RF-16.5)',
});
rutasMostrador.get('/clientes/:id', requiereRol(...CLIENTES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await detalleCliente(id) });
});

documentar({
  metodo: 'put', ruta: '/api/clientes/:id', modulo: 'Clientes del mostrador', params: ParametroId, cuerpo: DatosCliente,
  resumen: 'Editar los datos de un cliente (RF-16.3)',
});
rutasMostrador.put('/clientes/:id', requiereRol(...CLIENTES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const datos = DatosCliente.parse(req.body);
  res.json({ ok: true, data: await editarCliente(id, datos, empleadoDe(req)) });
});

documentar({
  metodo: 'delete', ruta: '/api/clientes/:id', modulo: 'Clientes del mostrador', params: ParametroId,
  resumen: 'Dar de baja a un cliente sin borrar su historial (RF-16.4)',
});
rutasMostrador.delete('/clientes/:id', requiereRol(...CLIENTES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await eliminarCliente(id, empleadoDe(req)) });
});

documentar({
  metodo: 'post', ruta: '/api/clientes/:id/credencial', modulo: 'Clientes del mostrador', params: ParametroId, cuerpo: CambiarCredencial,
  resumen: 'Renovar, suspender o reactivar la credencial (RF-16.5 · sp_renovar_credencial)',
});
rutasMostrador.post('/clientes/:id/credencial', requiereRol(...CLIENTES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  const datos = CambiarCredencial.parse(req.body);
  res.json({ ok: true, data: await cambiarCredencial(id, datos, empleadoDe(req)) });
});

documentar({
  metodo: 'get', ruta: '/api/clientes/:id/historial', modulo: 'Clientes del mostrador', params: ParametroId,
  resumen: 'Compras y préstamos del cliente (RF-16.6 · fn_historial_cliente)',
});
rutasMostrador.get('/clientes/:id/historial', requiereRol(...CLIENTES), async (req, res) => {
  const { id } = ParametroId.parse(req.params);
  res.json({ ok: true, data: await historialCliente(id) });
});
