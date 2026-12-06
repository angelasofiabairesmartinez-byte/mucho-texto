// Portada del libro; si no hay imagen o no carga, dibuja una tapa con el título.
import { useState } from 'react';

const TONOS = ['#23385a', '#7a5539', '#4e6b4a', '#7b2e3a', '#2f5d62', '#8b6a4f', '#5a3e6b', '#a0662b', '#3d4f6b', '#6b4a2f'];

function tono(titulo: string, salto = 0) {
  let h = 0;
  for (const c of titulo) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONOS[(h + salto) % TONOS.length]!;
}

export function Portada({ titulo, ruta, autor, className = '' }: { titulo: string; ruta?: string | null; autor?: string; className?: string }) {
  const [fallo, setFallo] = useState(false);
  if (ruta && !fallo) {
    return <img src={ruta} alt={`Portada de ${titulo}`} onError={() => setFallo(true)} className={`rounded-md object-cover ${className}`} />;
  }
  return (
    <div
      aria-hidden
      className={`@container relative flex shrink-0 flex-col justify-between overflow-hidden rounded-l-md rounded-r-lg p-2 pl-3 text-[#f7ebda] shadow-[inset_5px_0_0_rgb(0_0_0/0.18),0_4px_12px_rgb(0_0_0/0.12)] ${className}`}
      style={{ background: `linear-gradient(150deg, ${tono(titulo)} 0%, ${tono(titulo)} 55%, ${tono(titulo, 3)} 140%)` }}
    >
      <span className="hidden font-serif text-[length:max(8px,17cqw)] leading-tight font-semibold @min-[2.5rem]:block">{titulo}</span>
      {autor && <span className="hidden text-[length:max(7px,10cqw)] opacity-80 @min-[6rem]:block">{autor}</span>}
      <span className="absolute inset-x-0 bottom-[16%] h-px bg-white/20" />
    </div>
  );
}
