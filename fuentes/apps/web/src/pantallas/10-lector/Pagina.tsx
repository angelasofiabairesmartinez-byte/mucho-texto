// Texto de una página con sus subrayados y notas resaltados.
import type { ReactNode } from 'react';
import type { NotaLectura } from '@muchotexto/shared';
import type { Seleccion } from './MenuSeleccion';

const tamanos = ['text-base leading-7', 'text-lg leading-8', 'text-xl leading-9'];

// Envuelve en <mark> cada fragmento subrayado o anotado que aparece en el párrafo.
function resaltar(parrafo: string, notas: NotaLectura[], noche: boolean): ReactNode[] {
  const marcas = notas.filter((n) => n.tipo !== 'M' && n.texto_seleccionado && parrafo.includes(n.texto_seleccionado));
  if (marcas.length === 0) return [parrafo];
  const partes: ReactNode[] = [];
  let resto = parrafo;
  let clave = 0;
  while (resto.length > 0) {
    let primera: { nota: NotaLectura; indice: number } | null = null;
    for (const nota of marcas) {
      const indice = resto.indexOf(nota.texto_seleccionado!);
      if (indice >= 0 && (primera === null || indice < primera.indice)) primera = { nota, indice };
    }
    if (!primera) {
      partes.push(resto);
      break;
    }
    const { nota, indice } = primera;
    const fragmento = nota.texto_seleccionado!;
    if (indice > 0) partes.push(resto.slice(0, indice));
    partes.push(
      <mark
        key={clave++}
        title={nota.nota ?? undefined}
        className={`rounded-sm px-0.5 ${noche ? 'text-[#1a1d24]' : ''} ${nota.tipo === 'N' ? 'underline decoration-sky-600 decoration-2' : ''}`}
        style={{ backgroundColor: nota.color ?? '#FDE68A' }}
      >
        {fragmento}
      </mark>,
    );
    resto = resto.slice(indice + fragmento.length);
  }
  return partes;
}

type Props = {
  texto: string;
  notas: NotaLectura[];
  tamano: 0 | 1 | 2;
  noche: boolean;
  alSeleccionar: (s: Seleccion | null) => void;
};

export function Pagina({ texto, notas, tamano, noche, alSeleccionar }: Props) {
  // RF-10.5 Al seleccionar texto aparece el menú de subrayar, nota y copiar.
  function revisarSeleccion() {
    const sel = window.getSelection();
    const elegido = sel?.toString().trim() ?? '';
    if (!sel || sel.rangeCount === 0 || elegido.length < 2) return alSeleccionar(null);
    const caja = sel.getRangeAt(0).getBoundingClientRect();
    alSeleccionar({ texto: elegido.slice(0, 500), x: caja.left + caja.width / 2, y: caja.top });
  }

  return (
    <article
      className={`mx-auto max-w-prose font-serif ${tamanos[tamano]} space-y-5`}
      onMouseUp={revisarSeleccion}
      onTouchEnd={() => setTimeout(revisarSeleccion, 50)}
    >
      {texto.split('\n\n').map((parrafo, i) => (
        <p key={i}>{resaltar(parrafo, notas, noche)}</p>
      ))}
    </article>
  );
}
