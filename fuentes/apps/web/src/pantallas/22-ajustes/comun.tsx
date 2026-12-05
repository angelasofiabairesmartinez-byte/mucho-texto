// Piezas que comparten las secciones de Ajustes.
import type { ReactNode } from 'react';
import type { ZodType } from 'zod';
import { Etiqueta } from '../../ui/Etiqueta';

export const entrada = 'w-full rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm aria-[invalid=true]:border-red-500';

// Cómo está una fila del borrador comparada con lo guardado
export type Marca = 'nueva' | 'cambiada' | null;

export function marcaDe<T extends { id: number | null }>(fila: T, original: T[]): Marca {
  if (fila.id === null || fila.id < 0) return 'nueva';
  const antes = original.find((o) => o.id === fila.id);
  return antes && JSON.stringify(antes) !== JSON.stringify(fila) ? 'cambiada' : null;
}

export function EtiquetaMarca({ marca }: { marca: Marca }) {
  if (marca === 'nueva') return <Etiqueta tono="exito">Nueva · sin guardar</Etiqueta>;
  if (marca === 'cambiada') return <Etiqueta tono="aviso">Cambiada · sin guardar</Etiqueta>;
  return null;
}

// Borde de color a la izquierda para ver de un vistazo qué cambió
export const bordeMarca = (m: Marca) => (m === 'nueva' ? 'border-l-4 border-l-green-500' : m === 'cambiada' ? 'border-l-4 border-l-amber-500' : 'border-l-4 border-l-transparent');

// Errores de una fila según su esquema Zod: { campo: mensaje }
export function erroresDe(esquema: ZodType, fila: unknown): Record<string, string> {
  const r = esquema.safeParse(fila);
  if (r.success) return {};
  const errores: Record<string, string> = {};
  for (const i of r.error.issues) {
    const campo = String(i.path[0] ?? '_');
    errores[campo] ??= i.message;
  }
  return errores;
}

export function ErrorCampo({ children }: { children?: ReactNode }) {
  return children ? <span className="block text-xs text-red-700">{children}</span> : null;
}

// Texto vacío = null (columnas NULL de la BD)
export const nulo = (v: string) => (v.trim() === '' ? null : v);
// Número vacío = NaN, para que Zod diga "Escribe un número"
export const numero = (v: string) => (v === '' ? Number.NaN : Number(v));
