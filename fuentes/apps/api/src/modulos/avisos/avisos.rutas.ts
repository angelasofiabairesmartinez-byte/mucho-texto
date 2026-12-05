// Notificaciones (pantalla 07) y lista de deseos (pantalla 12) del cliente.
import { Router, type Request } from 'express';
import { CambiarAvisoDeseo, ParametroDeseo, ParametroNotificacion } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';
import {
  agregarDeseo,
  cambiarAviso,
  contadorNotificaciones,
  marcarLeida,
  marcarTodas,
  misDeseos,
  misNotificaciones,
  quitarDeseo,
} from './avisos.servicio.js';

export const rutasAvisos = Router();

const MODULO = 'Notificaciones y lista de deseos';

function clienteDe(req: Request): number {
  const clienteId = req.usuario?.clienteId;
  if (!clienteId) throw new ErrorApp(403, 'PERFIL_NO_CLIENTE', 'La cuenta no está vinculada a un cliente.');
  return clienteId;
}

// RF-07.1 Lista de avisos (antes crea los que falten con sp_generar_notificaciones).
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/notificaciones', modulo: MODULO, resumen: 'Mis notificaciones' });
rutasAvisos.get('/mi-cuenta/notificaciones', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await misNotificaciones(clienteDe(req)) });
});

// Contador de avisos sin leer para el menú.
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/notificaciones/no-leidas', modulo: MODULO, resumen: 'Cantidad de avisos sin leer' });
rutasAvisos.get('/mi-cuenta/notificaciones/no-leidas', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await contadorNotificaciones(clienteDe(req)) });
});

// RF-07.3 Marcar todo como leído.
documentar({ metodo: 'post', ruta: '/api/mi-cuenta/notificaciones/leer-todas', modulo: MODULO, resumen: 'Marcar todos los avisos como leídos' });
rutasAvisos.post('/mi-cuenta/notificaciones/leer-todas', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: { marcadas: await marcarTodas(clienteDe(req)) } });
});

// RF-07.2 Abrir un aviso.
documentar({
  metodo: 'patch',
  ruta: '/api/mi-cuenta/notificaciones/:notificacionId/leida',
  modulo: MODULO,
  resumen: 'Marcar un aviso como leído',
  params: ParametroNotificacion,
});
rutasAvisos.patch('/mi-cuenta/notificaciones/:notificacionId/leida', requiereRol('Cliente'), async (req, res) => {
  const { notificacionId } = ParametroNotificacion.parse(req.params);
  await marcarLeida(clienteDe(req), notificacionId);
  res.json({ ok: true, data: { notificacion_id: notificacionId, leida: true } });
});

// RF-12.1 Ver la lista de deseos.
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/deseos', modulo: MODULO, resumen: 'Mi lista de deseos con precios y descuentos' });
rutasAvisos.get('/mi-cuenta/deseos', requiereRol('Cliente'), async (req, res) => {
  res.json({ ok: true, data: await misDeseos(clienteDe(req)) });
});

// RF-03.8 Agregar a la lista de deseos.
documentar({ metodo: 'put', ruta: '/api/mi-cuenta/deseos/:libroId', modulo: MODULO, resumen: 'Agregar un libro a la lista de deseos', params: ParametroDeseo });
rutasAvisos.put('/mi-cuenta/deseos/:libroId', requiereRol('Cliente'), async (req, res) => {
  const { libroId } = ParametroDeseo.parse(req.params);
  await agregarDeseo(clienteDe(req), libroId);
  res.json({ ok: true, data: { en_lista_deseos: true } });
});

// RF-12.4 Quitar de la lista.
documentar({ metodo: 'delete', ruta: '/api/mi-cuenta/deseos/:libroId', modulo: MODULO, resumen: 'Quitar un libro de la lista de deseos', params: ParametroDeseo });
rutasAvisos.delete('/mi-cuenta/deseos/:libroId', requiereRol('Cliente'), async (req, res) => {
  const { libroId } = ParametroDeseo.parse(req.params);
  await quitarDeseo(clienteDe(req), libroId);
  res.json({ ok: true, data: { en_lista_deseos: false } });
});

// RF-12.2 Avisarme si baja de precio.
documentar({
  metodo: 'patch',
  ruta: '/api/mi-cuenta/deseos/:libroId',
  modulo: MODULO,
  resumen: 'Activar o quitar el aviso de descuento',
  params: ParametroDeseo,
  cuerpo: CambiarAvisoDeseo,
});
rutasAvisos.patch('/mi-cuenta/deseos/:libroId', requiereRol('Cliente'), async (req, res) => {
  const { libroId } = ParametroDeseo.parse(req.params);
  const { avisar } = CambiarAvisoDeseo.parse(req.body);
  await cambiarAviso(clienteDe(req), libroId, avisar);
  res.json({ ok: true, data: { libro_id: libroId, avisar_descuento: avisar } });
});
