// Texto de los libros digitales: pantalla 20 (subir texto) y pantalla 10 (lector).
import { Router, type Request } from 'express';
import { z } from 'zod';
import { ConsultaPaginas, CrearNota, ParametroNotaLectura, PublicarTexto } from '@muchotexto/shared';
import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';
import { borrarNota, crearNota, lectura, paginasLibro, publicarTexto } from './lectura.servicio.js';

export const rutasLectura = Router();

const MODULO = 'Biblioteca digital';
const ParametroLibro = z.object({ libroId: z.coerce.number().int().positive() });
const ParametroRecurso = z.object({ recursoId: z.coerce.number().int().positive() });

function clienteDe(req: Request): number {
  const clienteId = req.usuario?.clienteId;
  if (!clienteId) throw new ErrorApp(403, 'PERFIL_NO_CLIENTE', 'La cuenta no está vinculada a un cliente.');
  return clienteId;
}

// RF-20.2 Subir o reemplazar el texto de un libro (dbo.sp_publicar_texto_digital)
documentar({ metodo: 'post', ruta: '/api/admin/libros/:libroId/texto', modulo: MODULO, resumen: 'Subir o reemplazar el texto de un libro', params: ParametroLibro, cuerpo: PublicarTexto, codigoExito: 201 });
rutasLectura.post('/admin/libros/:libroId/texto', requiereRol('Administrador'), async (req, res) => {
  const { libroId } = ParametroLibro.parse(req.params);
  const datos = PublicarTexto.parse(req.body);
  res.status(201).json({ ok: true, data: await publicarTexto(libroId, datos) });
});

// RF-10.1, RF-10.3, RF-10.7, RF-10.8 Abrir un libro en el lector
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/biblioteca-digital/:recursoId/lectura', modulo: MODULO, resumen: 'Abrir un libro en el lector', params: ParametroRecurso });
rutasLectura.get('/mi-cuenta/biblioteca-digital/:recursoId/lectura', requiereRol('Cliente'), async (req, res) => {
  const { recursoId } = ParametroRecurso.parse(req.params);
  res.json({ ok: true, data: await lectura(clienteDe(req), recursoId) });
});

// RF-10.1 Páginas del libro
documentar({ metodo: 'get', ruta: '/api/mi-cuenta/biblioteca-digital/:recursoId/paginas', modulo: MODULO, resumen: 'Páginas del libro', params: ParametroRecurso });
rutasLectura.get('/mi-cuenta/biblioteca-digital/:recursoId/paginas', requiereRol('Cliente'), async (req, res) => {
  const { recursoId } = ParametroRecurso.parse(req.params);
  const { desde, hasta } = ConsultaPaginas.parse(req.query);
  res.json({ ok: true, data: await paginasLibro(recursoId, desde, hasta) });
});

// RF-10.5, RF-10.6 Subrayado, nota o marcador
documentar({ metodo: 'post', ruta: '/api/mi-cuenta/biblioteca-digital/:recursoId/notas', modulo: MODULO, resumen: 'Guardar un subrayado, nota o marcador', params: ParametroRecurso, cuerpo: CrearNota, codigoExito: 201 });
rutasLectura.post('/mi-cuenta/biblioteca-digital/:recursoId/notas', requiereRol('Cliente'), async (req, res) => {
  const { recursoId } = ParametroRecurso.parse(req.params);
  const nota = CrearNota.parse(req.body);
  res.status(201).json({ ok: true, data: await crearNota(clienteDe(req), recursoId, nota) });
});

documentar({ metodo: 'delete', ruta: '/api/mi-cuenta/biblioteca-digital/:recursoId/notas/:notaId', modulo: MODULO, resumen: 'Borrar una nota', params: ParametroNotaLectura });
rutasLectura.delete('/mi-cuenta/biblioteca-digital/:recursoId/notas/:notaId', requiereRol('Cliente'), async (req, res) => {
  const { recursoId, notaId } = ParametroNotaLectura.parse(req.params);
  await borrarNota(clienteDe(req), recursoId, notaId);
  res.json({ ok: true, data: null });
});
