// Rutas de la pantalla 22 · Ajustes (solo Administrador).
import { Router } from 'express';
import { GuardarAjustes } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { guardarAjustes, obtenerAjustes } from './ajustes.servicio.js';

export const rutasAjustes = Router();

const MODULO = 'Ajustes';
const soloAdmin = requiereRol('Administrador');

documentar({ metodo: 'get', ruta: '/api/ajustes', modulo: MODULO, resumen: 'Límites por tipo de cliente, descuentos, impuestos, catálogos y sucursales' });
rutasAjustes.get('/ajustes', soloAdmin, async (_req, res) => {
  res.json({ ok: true, data: await obtenerAjustes() });
});

documentar({
  metodo: 'put', ruta: '/api/ajustes', modulo: MODULO, cuerpo: GuardarAjustes,
  resumen: 'Guardar las filas nuevas o cambiadas en una sola transacción; cada cambio queda en la bitácora (RF-22.6)',
});
rutasAjustes.put('/ajustes', soloAdmin, async (req, res) => {
  res.json({ ok: true, data: await guardarAjustes(GuardarAjustes.parse(req.body), req.usuario!.usuarioId) });
});
