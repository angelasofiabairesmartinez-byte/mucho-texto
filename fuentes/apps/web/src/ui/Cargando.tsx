import { useState } from 'react';

// Frases de espera: sale una distinta cada vez para que el chiste no canse.
const FRASES = {
  general: ['Buscando en el estante de atrás…', 'Soplándole el polvo a las páginas…', 'Acomodando los libros por color…', 'Pidiéndole silencio a la sala de lectura…'],
  libro: ['Buscando el libro en el estante de atrás…', 'Soplándole el polvo a la portada…', 'Pasándole un trapito al lomo…'],
  cliente: ['Desempolvando la ficha del cliente…', 'Buscando la credencial en el fichero…'],
  indicadores: ['Contando libros con los dedos…', 'Sacando cuentas con la calculadora de la abuela…', 'Ordenando las barritas de la gráfica…'],
  audiolibro: ['Calentando la voz del narrador…', 'Afinando la garganta de Dora…'],
  sesion: ['Revisando que seas tú y no tu gemelo malvado…', 'Preguntándole al jefe qué te dejamos tocar…'],
};

export type TipoEspera = keyof typeof FRASES;

export function textoEspera(tipo: TipoEspera = 'general') {
  const lista = FRASES[tipo];
  return lista[Math.floor(Math.random() * lista.length)]!;
}

export function Cargando({ tipo = 'general', className = '' }: { tipo?: TipoEspera; className?: string }) {
  const [frase] = useState(() => textoEspera(tipo));
  return (
    <div role="status" className={`flex flex-col items-center gap-3 px-4 py-10 text-center text-sm text-stone-500 ${className}`}>
      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-borde border-t-dorado" />
      <span className="font-medium text-stone-700">{frase}</span>
    </div>
  );
}
