import { Link } from 'react-router';
import type { LibroResumen } from '@muchotexto/shared';
import { Etiqueta } from '../../ui/Etiqueta';
import { Portada } from '../../ui/Portada';
import { dinero, lista } from '../../ui/formato';

// Un libro en el catálogo o en novedades (RF-01.5)
export function TarjetaLibro({ libro }: { libro: LibroResumen }) {
  return (
    <Link to={`/libros/${libro.libro_id}`} className="flex gap-4 rounded-2xl border border-borde bg-tarjeta p-3.5 shadow-suave transition hover:-translate-y-0.5 hover:border-cafe">
      <Portada titulo={libro.titulo} autor={libro.autores ?? undefined} className="h-28 w-[4.75rem]" />
      <div className="min-w-0 space-y-1">
        <p className="font-serif text-[15.5px] leading-snug font-semibold">{libro.titulo}</p>
        <p className="truncate text-sm text-stone-600">{libro.autores ?? 'Autor desconocido'}</p>
        <p className="text-xs text-stone-500">{lista(libro.categorias).slice(0, 2).join(' · ')}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold">{dinero(libro.precio_venta)}</span>
          {libro.tiene_texto && <Etiqueta tono="info">Digital</Etiqueta>}
          {libro.tiene_audio && <Etiqueta tono="exito">Audiolibro</Etiqueta>}
        </div>
      </div>
    </Link>
  );
}
