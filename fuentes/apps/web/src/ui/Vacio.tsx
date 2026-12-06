import type { ReactNode } from 'react';

// Lo que se muestra cuando no hay nada: un emoji, una frase y, si hace falta, una acción.
export function Vacio({ emoji = '📚', children, accion }: { emoji?: string; children: ReactNode; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-stone-500">
      <span className="text-3xl" aria-hidden>
        {emoji}
      </span>
      <p className="max-w-sm font-medium text-stone-700">{children}</p>
      {accion}
    </div>
  );
}
