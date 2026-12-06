import type { ReactNode } from 'react';
import { LetrasFlotantes } from './LetrasFlotantes';
import { SelectorTema } from './tema';

export function FondoEntrada({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-fondo p-4">
      <LetrasFlotantes />
      <SelectorTema className="absolute top-5 right-5 z-10" />
      <section className="relative z-10 w-full max-w-[440px] rounded-[28px] border border-borde bg-tarjeta px-6 py-8 shadow-suave sm:px-10 sm:py-10">
        {children}
      </section>
    </main>
  );
}
