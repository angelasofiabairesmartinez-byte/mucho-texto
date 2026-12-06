import type { ReactNode } from 'react';

export function Tarjeta({ titulo, accion, children, className = '' }: { titulo?: string; accion?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-borde bg-tarjeta p-5 shadow-suave ${className}`}>
      {(titulo || accion) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          {titulo && <h2 className="text-lg font-semibold">{titulo}</h2>}
          {accion}
        </header>
      )}
      {children}
    </section>
  );
}
