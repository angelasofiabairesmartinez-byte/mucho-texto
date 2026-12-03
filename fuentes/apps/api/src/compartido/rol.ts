import type { RequestHandler } from 'express';
import { ErrorApp } from './errores.js';
import { prisma } from './db.js';
import { auth } from './auth.js';
import { fromNodeHeaders } from 'better-auth/node';

export type UsuarioSesion = { usuarioId: number; rol: string; empleadoId?: number; clienteId?: number };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      usuario?: UsuarioSesion;
      identidad?: IdentidadSesion;
    }
  }
}

export type IdentidadSesion = {
  authUserId: string;
  nombre: string;
  correo: string;
  correoVerificado: boolean;
};

export function requiereRol(..._roles: string[]): RequestHandler {
  return async (req, _res, next) => {
    try {
      const sesion = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!sesion) return next(new ErrorApp(401, 'SIN_SESION', 'Inicia sesión para continuar'));

      const au = await prisma.auth_user.findUnique({
        where: { id: sesion.user.id },
        include: { usuario: { include: { rol: true, persona: { include: { empleado: true, cliente: true } } } } },
      });
      const u = au?.usuario;
      if (!u) return next(new ErrorApp(403, 'SIN_USUARIO', 'Cuenta no vinculada'));
      if (u.estado !== 1) return next(new ErrorApp(403, 'CUENTA_INACTIVA', 'Cuenta inactiva'));
      if (_roles.length && !_roles.includes(u.rol.nombre))
        return next(new ErrorApp(403, 'SIN_PERMISO', 'No tienes permiso'));

      req.usuario = {
        usuarioId: u.id,
        rol: u.rol.nombre,
        empleadoId: u.persona.empleado?.id,
        clienteId: u.persona.cliente?.id,
      };
      next();
    } catch (e) {
      next(e);
    }
  };
}

export function requiereSesion(): RequestHandler {
  return async (req, _res, next) => {
    try {
      const sesion = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });

      if (!sesion) {
        return next(
          new ErrorApp(401, 'SIN_SESION', 'Inicia sesión para continuar'),
        );
      }

      req.identidad = {
        authUserId: sesion.user.id,
        nombre: sesion.user.name,
        correo: sesion.user.email,
        correoVerificado: sesion.user.emailVerified,
      };

      next();
    } catch (e) {
      next(e);
    }
  };
}