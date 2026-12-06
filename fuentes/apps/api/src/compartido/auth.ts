
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './db.js';
import { registrarAuditoria } from './auditoria.js';

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

// Sin las dos claves en el .env no se ofrece el inicio con Google
export const googleActivo = Boolean(googleClientId && googleClientSecret);


export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  // 4173: versión compilada de la web (vite preview, PWA).
  // *.trycloudflare.com: túnel para abrir la app desde un celular (solo fuera de producción).
  trustedOrigins: [
    process.env.WEB_URL ?? 'http://localhost:5173',
    'http://localhost:4173',
    ...(process.env.NODE_ENV === 'production' ? [] : ['https://*.trycloudflare.com']),
  ],

  database: prismaAdapter(prisma, { provider: 'sqlserver' }),

  emailAndPassword: { enabled: true },

  socialProviders:
  googleClientId && googleClientSecret
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
    : {},

  user: {
    modelName: 'auth_user',
    additionalFields: {
      usuarioId: { type: 'number', required: false, input: false },
    },
  },

  session: { modelName: 'auth_session' },
  account: { modelName: 'auth_account' },
  verification: { modelName: 'auth_verification' },

databaseHooks: {
  session: {
    create: {
      after: async (session, context) => {
        if (!context) return;

        try {
          const usuario = (await context.context.internalAdapter.findUserById(
            session.userId,
          )) as { usuarioId?: unknown } | null;

          await registrarAuditoria({
            usuarioId:
              typeof usuario?.usuarioId === 'number'
                ? usuario.usuarioId
                : null,
            accion: 'LOGIN',
            tablaAfectada: 'auth_session',
            registroId: session.id,
            detalle: 'Inicio de sesión',
          });
        } catch (error) {
          console.error('Error al registrar auditoría de LOGIN:', error);
        }
      },
    },
    delete: {
      after: async (session, context) => {
        if (!context || context.path !== '/sign-out') return;

        try {
          const usuario = (await context.context.internalAdapter.findUserById(
            session.userId,
          )) as { usuarioId?: unknown } | null;

          await registrarAuditoria({
            usuarioId:
              typeof usuario?.usuarioId === 'number'
                ? usuario.usuarioId
                : null,
            accion: 'LOGOUT',
            tablaAfectada: 'auth_session',
            registroId: session.id,
            detalle: 'Cierre de sesión',
          });
        } catch (error) {
          console.error('Error al registrar auditoría de LOGOUT:', error);
        }
      },
    },
  },
},
});
