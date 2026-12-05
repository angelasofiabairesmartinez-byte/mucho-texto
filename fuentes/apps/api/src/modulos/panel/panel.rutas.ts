// Rutas de la pantalla 18 · Panel de reportes del gerente. Las unidades por
// sucursal y el ranking usan las rutas que ya existen:
// GET /api/reportes/inventario-sucursales y GET /api/libros/ranking.
import { Router } from 'express';
import { z } from 'zod';
import { documentar } from '../../compartido/docs.js';
import { requiereRol } from '../../compartido/rol.js';
import { indicadores, reporte } from './panel.servicio.js';

export const rutasPanel = Router();

const MODULO = 'Reportes';
const ROLES = ['Gerente', 'Administrador'];
const mes = z.string().regex(/^\d{4}-\d{2}$/, 'Use AAAA-MM');
const FiltroPanel = z
  .object({
    desde: mes.default('2000-01'),
    hasta: mes.default('2999-12'),
    canal: z.enum(['TODOS', 'TIENDA', 'EN LÍNEA']).default('TODOS'),
  })
  .refine((f) => f.desde <= f.hasta, { message: 'El mes inicial va antes del final', path: ['hasta'] });
const ParametroReporte = z.object({
  id: z.enum(['ventas-por-canal', 'libros-mas-prestados-vendidos', 'prestamos-retrasados-multas', 'inventario-sucursales', 'biblioteca-digital']),
});

documentar({
  metodo: 'get', ruta: '/api/reportes/panel/indicadores', modulo: MODULO, query: FiltroPanel,
  resumen: 'Indicadores del panel: ventas del período y situación de hoy (RF-18.1)',
});
rutasPanel.get('/reportes/panel/indicadores', requiereRol(...ROLES), async (req, res) => {
  res.json({ ok: true, data: await indicadores(FiltroPanel.parse(req.query)) });
});

documentar({
  metodo: 'get', ruta: '/api/reportes/panel/:id', modulo: MODULO, params: ParametroReporte, query: FiltroPanel,
  resumen: 'Uno de los 5 reportes en forma de tabla (RF-18.5)',
});
rutasPanel.get('/reportes/panel/:id', requiereRol(...ROLES), async (req, res) => {
  const { id } = ParametroReporte.parse(req.params);
  res.json({ ok: true, data: await reporte(id, FiltroPanel.parse(req.query)) });
});
