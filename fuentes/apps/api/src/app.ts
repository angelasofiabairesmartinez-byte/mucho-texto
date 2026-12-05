import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { prisma } from './compartido/db.js';
import { especificacion } from './compartido/docs.js';
import { toNodeHandler } from 'better-auth/node';
import { manejarErrores, noEncontrado } from './compartido/errores.js';
import { rutasCatalogo } from './modulos/catalogo/catalogo.rutas.js';
import { rutasPrestamos } from './modulos/prestamos/prestamos.rutas.js';
import { auth, googleActivo } from './compartido/auth.js';
import { rutasClientes } from './modulos/clientes/clientes.rutas.js';
import { rutasDigital } from './modulos/digital/digital.rutas.js';
import { requiereRol, requiereSesion } from './compartido/rol.js';
import { rutasCompras } from './modulos/compras/compras.rutas.js';
import { rutasVentas } from './modulos/ventas/ventas.rutas.js';
import { rutasInventario } from './modulos/inventario/inventario.rutas.js';
import { rutasAudiolibros } from './modulos/audiolibros/audiolibros.rutas.js';
import { rutasAvisos } from './modulos/avisos/avisos.rutas.js';
import { rutasCuenta } from './modulos/cuenta/cuenta.rutas.js';
import { rutasLectura } from './modulos/lectura/lectura.rutas.js';
import { rutasMostrador } from './modulos/mostrador/mostrador.rutas.js';
import { rutasExistencias } from './modulos/existencias/existencias.rutas.js';
import { rutasProveedores } from './modulos/proveedores/proveedores.rutas.js';
import { rutasPanel } from './modulos/panel/panel.rutas.js';
import { rutasUsuarios } from './modulos/usuarios/usuarios.rutas.js';
import { rutasAjustes } from './modulos/ajustes/ajustes.rutas.js';

export const app = express();
app.use(cors({ origin: [process.env.WEB_URL ?? 'http://localhost:5173', 'http://localhost:4173'], credentials: true }));
app.all('/api/auth/{*any}', toNodeHandler(auth));
app.use(express.json({ limit: '5mb' }));

// Estado del servicio (lo usa Uptime Kuma)
app.get('/api/salud', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1 AS ok`;
    res.json({ ok: true, data: { api: 'ok', db: 'ok' } });
  } catch {
    res.status(503).json({ ok: false, error: { codigo: 'DB_CAIDA', mensaje: 'Sin conexión a la base de datos' } });
  }
});

// Comprueba si la identidad autenticada ya tiene un perfil interno.
// Qué formas de iniciar sesión hay (la pantalla 02 esconde Google si no está configurado)
app.get('/api/sesion/proveedores', (_req, res) => {
  res.json({ ok: true, data: { google: googleActivo } });
});

app.get('/api/registro/estado', requiereSesion(), async (req, res) => {
  const cuenta = await prisma.auth_user.findUnique({
    where: { id: req.identidad!.authUserId },
    select: { usuarioId: true },
  });

  if (!cuenta) {
    return res.status(404).json({
      ok: false,
      error: {
        codigo: 'CUENTA_NO_ENCONTRADA',
        mensaje: 'No se encontró la cuenta autenticada',
      },
    });
  }

  res.json({
    ok: true,
    data: {
      registroPendiente: cuenta.usuarioId === null,
    },
  });
});

// Devuelve los datos del usuario autenticado y su rol real.
app.get('/api/sesion', requiereRol(), (req, res) => {
  res.json({
    ok: true,
    data: req.usuario,
  });
});

// Módulos: agregar aquí cada nuevo Router
app.use('/api', rutasCatalogo);
app.use('/api', rutasPrestamos);
app.use('/api', rutasClientes);
app.use('/api', rutasDigital);
app.use('/api', rutasCompras);
app.use('/api', rutasInventario);
app.use('/api', rutasVentas);
app.use('/api', rutasAudiolibros);
app.use('/api', rutasAvisos);
app.use('/api', rutasCuenta);
app.use('/api', rutasLectura);
app.use('/api', rutasMostrador);
app.use('/api', rutasExistencias);
app.use('/api', rutasProveedores);
app.use('/api', rutasPanel);
app.use('/api', rutasUsuarios);
app.use('/api', rutasAjustes);

// Swagger en /api/docs (después de registrar los módulos)
app.get('/api/docs.json', (_req, res) => res.json(especificacion()));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(undefined, { swaggerOptions: { url: '/api/docs.json' } }));

app.use(noEncontrado);
app.use(manejarErrores);

