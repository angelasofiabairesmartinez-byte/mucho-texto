
// Solo rutas: validar con Zod + llamar al servicio. Nada de SQL aquí.
import { Router } from 'express';
import {
  BuscarLibros,
  EsquemaLibroResumen,
  EsquemaFiltrosCatalogo,
  EsquemaLibroRanking,
} from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import {
  buscarLibros,
  filtrosCatalogo,
  obtenerRankingLibros,
} from './catalogo.servicio.js';

export const rutasCatalogo = Router();

// GET /api/libros
documentar({
  metodo: 'get',
  ruta: '/api/libros',
  modulo: 'Catálogo',
  resumen: 'Buscar y filtrar libros (título, autor, ISBN, categoría, idioma, formato)',
  query: BuscarLibros,
  respuesta: EsquemaLibroResumen.array(),
});

rutasCatalogo.get('/libros', async (req, res) => {
  const filtros = BuscarLibros.parse(req.query);
  res.json({ ok: true, data: await buscarLibros(filtros) });
});

// GET /api/catalogos/filtros
documentar({
  metodo: 'get',
  ruta: '/api/catalogos/filtros',
  modulo: 'Catálogo',
  resumen: 'Categorías, idiomas y formatos para los filtros',
  respuesta: EsquemaFiltrosCatalogo,
});

rutasCatalogo.get('/catalogos/filtros', async (_req, res) => {
  res.json({ ok: true, data: await filtrosCatalogo() });
});

// GET /api/libros/ranking
documentar({
  metodo: 'get',
  ruta: '/api/libros/ranking',
  modulo: 'Catálogo',
  resumen: 'Consultar ranking de libros por préstamos, ventas, calificación y posición general',
  respuesta: EsquemaLibroRanking.array(),
});

rutasCatalogo.get('/libros/ranking', async (_req, res) => {
  res.json({
    ok: true,
    data: await obtenerRankingLibros(),
  });
});
