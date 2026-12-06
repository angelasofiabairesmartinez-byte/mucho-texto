import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// Modo claro u oscuro. Se guarda en este navegador; si nunca se eligió,
// se usa el del sistema. index.html lo aplica antes de pintar la página.
export type Tema = 'claro' | 'oscuro';

function temaInicial(): Tema {
  return document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro';
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(temaInicial);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'oscuro' ? '#17120f' : '#faf3e8');
    try {
      localStorage.setItem('tema', tema);
    } catch {
      // Sin almacenamiento (modo privado): el tema dura mientras la página esté abierta.
    }
  }, [tema]);

  return [tema, setTema] as const;
}

export function SelectorTema({ className = '' }: { className?: string }) {
  const [tema, setTema] = useTema();
  const opcion = (valor: Tema, etiqueta: string, Icono: typeof Sun) => (
    <button
      type="button"
      onClick={() => setTema(valor)}
      aria-label={etiqueta}
      aria-pressed={tema === valor}
      title={etiqueta}
      className={`grid h-8 w-8 place-items-center rounded-full transition ${
        tema === valor ? 'bg-boton text-boton-texto shadow-sm' : 'text-sub hover:text-texto'
      }`}
    >
      <Icono size={16} />
    </button>
  );
  return (
    <div className={`inline-flex gap-0.5 rounded-full border border-borde bg-tarjeta p-1 ${className}`}>
      {opcion('claro', 'Modo claro', Sun)}
      {opcion('oscuro', 'Modo oscuro', Moon)}
    </div>
  );
}
