// Audiolibros con IA (Bloque 3): generar desde el texto y servir los MP3.
import path from 'node:path';
import express, { Router } from 'express';
import {
  EsquemaTrabajoAudiolibro,
  EsquemaTrabajoCreado,
  GenerarAudiolibro,
  ParametroLibro,
  ParametroRecurso,
  ParametroTrabajo,
  RUTA_ARCHIVOS_AUDIO,
} from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { ErrorApp } from '../../compartido/errores.js';
import { CARPETA_AUDIO, consultarTrabajo, crearTrabajo, escucha, misLibros, panelDigital } from './audiolibros.servicio.js';

export const rutasAudiolibros = Router();

// RF-20.1 y RF-20.6 Panel de la biblioteca digital.
documentar({ metodo: 'get', ruta: '/api/admin/digital', modulo: 'Audiolibros con IA', resumen: 'Libros con derechos digitales e indicadores' });
rutasAudiolibros.get('/admin/digital', requiereRol('Administrador'), async (_req, res) => {
  res.json({ ok: true, data: await panelDigital() });
});

// RF-20.3 Generar audiolibro con IA: responde de inmediato con el número de trabajo.
documentar({
  metodo: 'post',
  ruta: '/api/admin/libros/:libroId/audiolibro/generar',
  modulo: 'Audiolibros con IA',
  resumen: 'Narrar los capítulos con IA y publicar el audiolibro',
  params: ParametroLibro,
  cuerpo: GenerarAudiolibro,
  respuesta: EsquemaTrabajoCreado,
  codigoExito: 201,
});
rutasAudiolibros.post(
  '/admin/libros/:libroId/audiolibro/generar',
  requiereRol('Administrador'),
  async (req, res) => {
    const { libroId } = ParametroLibro.parse(req.params);
    const datos = GenerarAudiolibro.parse(req.body);
    const trabajoId = await crearTrabajo(libroId, datos);
    res.status(201).json({ ok: true, data: { trabajo_id: trabajoId } });
  },
);

// RF-20.4 Ver el progreso de la generación.
documentar({
  metodo: 'get',
  ruta: '/api/admin/audiolibros/trabajos/:trabajoId',
  modulo: 'Audiolibros con IA',
  resumen: 'Progreso de un audiolibro en generación',
  params: ParametroTrabajo,
  respuesta: EsquemaTrabajoAudiolibro,
});
rutasAudiolibros.get('/admin/audiolibros/trabajos/:trabajoId', requiereRol('Administrador'), (req, res) => {
  const { trabajoId } = ParametroTrabajo.parse(req.params);
  res.json({ ok: true, data: consultarTrabajo(trabajoId) });
});

// Pantalla 11: audiolibro con capítulos y el segundo donde se quedó el cliente.
documentar({
  metodo: 'get',
  ruta: '/api/mi-cuenta/audiolibros/:recursoId',
  modulo: 'Audiolibros con IA',
  resumen: 'Datos del audiolibro para el reproductor',
  params: ParametroRecurso,
});
rutasAudiolibros.get('/mi-cuenta/audiolibros/:recursoId', requiereRol('Cliente'), async (req, res) => {
  const { recursoId } = ParametroRecurso.parse(req.params);
  const clienteId = req.usuario?.clienteId;
  if (!clienteId) throw new ErrorApp(403, 'PERFIL_NO_CLIENTE', 'La cuenta no está vinculada a un cliente.');
  res.json({ ok: true, data: await escucha(clienteId, recursoId) });
});

// Pantalla 09: libros que el cliente lee o escucha, con su avance.
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/mis-libros', modulo: 'Audiolibros con IA', resumen: 'Mi biblioteca digital' });
rutasAudiolibros.get('/mi-cuenta/mis-libros', requiereRol('Cliente'), async (req, res) => {
  const clienteId = req.usuario?.clienteId;
  if (!clienteId) throw new ErrorApp(403, 'PERFIL_NO_CLIENTE', 'La cuenta no está vinculada a un cliente.');
  res.json({ ok: true, data: await misLibros(clienteId) });
});

// MP3 de los audiolibros para el reproductor (permite adelantar: Range).
rutasAudiolibros.use(
  RUTA_ARCHIVOS_AUDIO.replace('/api', ''),
  requiereRol(),
  express.static(path.resolve(CARPETA_AUDIO), { fallthrough: false, index: false, maxAge: '7d', immutable: true }),
);
