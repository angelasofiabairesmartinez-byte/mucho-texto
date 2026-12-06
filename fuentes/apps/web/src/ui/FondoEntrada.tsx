import type { ReactNode } from 'react';
import { SelectorTema } from './tema';

// Letras que flotan detrás de la tarjeta en el inicio de sesión y el registro.
const LETRAS: [string, number, number, number, number][] = [
  ['A', 6, 4, 90, -12], ['B', 38, -4, 110, 8], ['Z', 84, 20, 100, 14], ['F', 90, 38, 130, -6], ['L', 16, 52, 140, -8],
  ['V', 26, 58, 100, 10], ['G', 25, 40, 80, 0], ['C', 70, 28, 70, 4], ['N', 72, 62, 120, -10], ['B', 84, 54, 120, 12],
  ['A', 86, 70, 110, -14], ['I', 76, 80, 130, 6], ['R', 28, 74, 60, 0], ['A', 12, 82, 110, 16], ['Q', 4, 14, 70, 8],
  ['T', 60, 8, 60, -4], ['J', 40, 86, 90, 0], ['X', 80, 4, 90, 30],
];

export function FondoEntrada({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-fondo p-4">
      <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
        {LETRAS.map(([letra, x, y, tam, giro], i) => (
          <span
            key={i}
            className="letra-flotante absolute font-serif font-bold opacity-[0.16]"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              fontSize: tam,
              color: i % 2 ? 'var(--leche)' : 'var(--medio)',
              ['--giro' as string]: `${giro}deg`,
              animationDelay: `${(i % 6) * -1.5}s`,
            }}
          >
            {letra}
          </span>
        ))}
      </div>
      <SelectorTema className="absolute top-5 right-5 z-10" />
      <section className="relative z-10 w-full max-w-[440px] rounded-[28px] border border-borde bg-tarjeta px-6 py-8 shadow-suave sm:px-10 sm:py-10">
        {children}
      </section>
    </main>
  );
}
