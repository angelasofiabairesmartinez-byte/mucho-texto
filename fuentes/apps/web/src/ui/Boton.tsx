import type { ButtonHTMLAttributes } from 'react';

type Variante = 'principal' | 'secundario' | 'peligro' | 'confirmarPeligro' | 'texto';

const variantes: Record<Variante, string> = {
  principal: 'border border-boton bg-boton text-boton-texto hover:bg-stone-800 hover:border-stone-800 shadow-sm',
  secundario: 'border border-borde bg-tarjeta text-texto hover:bg-stone-50',
  peligro: 'border border-transparent bg-red-50 text-red-700 hover:bg-red-100',
  confirmarPeligro: 'border border-red-700 bg-red-700 text-white hover:bg-red-800 hover:border-red-800',
  texto: 'border border-transparent bg-transparent text-cafe hover:bg-stone-50',
};

export function Boton({
  className = '',
  variante = 'principal',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variantes[variante]} ${className}`}
      {...props}
    />
  );
}
