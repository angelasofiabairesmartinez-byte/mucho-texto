
import { Router } from 'express';
import {
  GuardarProgresoLectura,
  EsquemaProgresoLectura,
  RegistrarAudiolibro,
  EsquemaAudiolibroRegistrado,
  EsquemaRecursoDigitalRetirado,
  ParametroRecursoDigital,
  ParametroLibro,
} from '@muchotexto/shared';

import { documentar } from '../../compartido/docs.js';
import { ErrorApp } from '../../compartido/errores.js';
import { requiereRol } from '../../compartido/rol.js';

import {
  guardarProgresoLectura,
  registrarAudiolibro,
  retirarRecursoDigital,
} from './digital.servicio.js';

export const rutasDigital = Router();

// ============================================================
// PATCH /api/mi-cuenta/biblioteca-digital/:recursoDigitalId/progreso
// Guardar el progreso de lectura del cliente autenticado.
// ============================================================

documentar({
  metodo: 'patch',
  ruta: '/api/mi-cuenta/biblioteca-digital/:recursoDigitalId/progreso',
  modulo: 'Biblioteca digital',
  resumen: 'Guardar el progreso de lectura de un recurso digital',
  params: ParametroRecursoDigital,
  cuerpo: GuardarProgresoLectura,
  respuesta: EsquemaProgresoLectura,
  mock: true,
});

rutasDigital.patch(
  '/mi-cuenta/biblioteca-digital/:recursoDigitalId/progreso',
  requiereRol(),
  async (req, res) => {
    const { recursoDigitalId } = ParametroRecursoDigital.parse(req.params);
    const clienteId = req.usuario?.clienteId;

    if (!clienteId) {
      throw new ErrorApp(
        403,
        'PERFIL_NO_CLIENTE',
        'La cuenta no está vinculada a un cliente'
      );
    }

    const datos = GuardarProgresoLectura.parse(req.body);

    const resultado = await guardarProgresoLectura(
      clienteId,
      recursoDigitalId,
      datos
    );

    res.json({ ok: true, data: resultado });
  }
);

// ============================================================
// POST /api/admin/libros/:libroId/audiolibro
// Registrar un audiolibro.
// ============================================================

documentar({
  metodo: 'post',
  ruta: '/api/admin/libros/:libroId/audiolibro',
  modulo: 'Biblioteca digital',
  resumen: 'Registrar un audiolibro para un libro',
  params: ParametroLibro,
  cuerpo: RegistrarAudiolibro,
  respuesta: EsquemaAudiolibroRegistrado,
  mock: true,
});

rutasDigital.post(
  '/admin/libros/:libroId/audiolibro',
  requiereRol('Administrador'),
  async (req, res) => {
    const { libroId } = ParametroLibro.parse(req.params);
    const datos = RegistrarAudiolibro.parse(req.body);

    const resultado = await registrarAudiolibro(libroId, datos);

    res.json({ ok: true, data: resultado });
  }
);

// ============================================================
// PATCH /api/admin/recursos-digitales/:recursoDigitalId/retirar
// Retirar un recurso digital.
// ============================================================

documentar({
  metodo: 'patch',
  ruta: '/api/admin/recursos-digitales/:recursoDigitalId/retirar',
  modulo: 'Biblioteca digital',
  resumen: 'Retirar un recurso digital',
  params: ParametroRecursoDigital,
  respuesta: EsquemaRecursoDigitalRetirado,
  mock: true,
});

rutasDigital.patch(
  '/admin/recursos-digitales/:recursoDigitalId/retirar',
  requiereRol('Administrador'),
  async (req, res) => {
    const { recursoDigitalId } = ParametroRecursoDigital.parse(req.params);

    const resultado = await retirarRecursoDigital(recursoDigitalId);

    res.json({ ok: true, data: resultado });
  }
);
