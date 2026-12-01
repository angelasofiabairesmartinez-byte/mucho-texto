
// Documentación Swagger generada desde los esquemas Zod.
// Cada módulo llama a documentar(...) junto a su ruta.
import { z } from 'zod';

type Ruta = {
  metodo: 'get' | 'post' | 'put' | 'patch' | 'delete';
  ruta: string;
  modulo: string;
  resumen: string;
  query?: z.ZodObject;
  params?: z.ZodObject;
  cuerpo?: z.ZodType;
  respuesta?: z.ZodType;
  mock?: boolean;
  codigoExito?: 200 | 201;
};

const rutas: Ruta[] = [];

export const documentar = (r: Ruta) => rutas.push(r);

export function especificacion() {
  const paths: Record<string, Record<string, unknown>> = {};

  for (const r of rutas) {
    const parametrosQuery = r.query
      ? Object.entries(r.query.shape).map(([nombre, esquema]) => ({
          name: nombre,
          in: 'query',
          required: !(esquema as z.ZodType).safeParse(undefined).success,
          schema: z.toJSONSchema(esquema as z.ZodType, {
            io: 'input',
            unrepresentable: 'any',
          }),
        }))
      : [];

    const parametrosRuta = r.params
      ? Object.entries(r.params.shape).map(([nombre, esquema]) => ({
          name: nombre,
          in: 'path',
          required: true,
          schema: z.toJSONSchema(esquema as z.ZodType, {
            io: 'input',
            unrepresentable: 'any',
          }),
        }))
      : [];

    // OpenAPI usa {parametro}; Express usa :parametro.
    const rutaOpenApi = r.ruta.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');

    paths[rutaOpenApi] ??= {};

    paths[rutaOpenApi]![r.metodo] = {
      tags: [r.modulo],
      summary: r.mock ? `[MOCK] ${r.resumen}` : r.resumen,
      parameters: [...parametrosRuta, ...parametrosQuery],

      ...(r.cuerpo && {
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: z.toJSONSchema(r.cuerpo, {
                io: 'input',
                unrepresentable: 'any',
              }),
            },
          },
        },
      }),

responses: {
  [r.codigoExito ?? 200]: {
    description: '{ ok: true, data }',
    ...(r.respuesta && {
      content: {
        'application/json': {
          schema: z.toJSONSchema(r.respuesta, {
            io: 'output',
            unrepresentable: 'any',
          }),
        },
      },
    }),
  },
        400: {
          description: '{ ok: false, error }',
        },
      },
    };
  }

  return {
    openapi: '3.1.0',
    info: {
      title: 'API Mucho Texto',
      version: '0.1.0',
    },
    paths,
  };
}
