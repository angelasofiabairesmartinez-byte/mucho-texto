import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string; icono?: ReactNode; extra?: ReactNode };

// Campo de formulario con etiqueta, ícono opcional y mensaje de error (para React Hook Form)
export const Campo = forwardRef<HTMLInputElement, Props>(function Campo({ etiqueta, error, icono, extra, id, className = '', ...props }, ref) {
  const idCampo = id ?? props.name;
  return (
    <label htmlFor={idCampo} className="block space-y-1.5">
      <span className="text-sm font-semibold text-etiqueta">{etiqueta}</span>
      <span className="relative flex items-center">
        {icono && <span className="pointer-events-none absolute left-3.5 text-icono">{icono}</span>}
        <input
          ref={ref}
          id={idCampo}
          className={`h-11 w-full rounded-xl border border-borde bg-campo px-3.5 text-sm ${icono ? 'pl-10' : ''} ${extra ? 'pr-11' : ''} ${
            error ? 'border-red-500' : ''
          } ${className}`}
          aria-invalid={!!error}
          {...props}
        />
        {extra && <span className="absolute right-2">{extra}</span>}
      </span>
      {error && <span className="block text-sm text-red-700">{error}</span>}
    </label>
  );
});
