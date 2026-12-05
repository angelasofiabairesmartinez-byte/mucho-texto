// Más información del libro en la web (SearXNG): se busca solo cuando el cliente lo pide.
import { useState } from 'react';
import { useBuscarEnLaWeb } from '../../api/ficha';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';

export function EnLaWeb({ libroId }: { libroId: number }) {
  const [buscar, setBuscar] = useState(false);
  const web = useBuscarEnLaWeb(libroId, buscar);

  return (
    <Tarjeta titulo="En la web">
      {!buscar ? (
        <button type="button" className="text-sm underline" onClick={() => setBuscar(true)}>
          🔎 Buscar reseñas e información de este libro
        </button>
      ) : web.isPending ? (
        <Mensaje>Buscando…</Mensaje>
      ) : web.isError ? (
        <Mensaje tipo="error">{web.error.message}</Mensaje>
      ) : web.data.length === 0 ? (
        <Mensaje>No encontramos resultados.</Mensaje>
      ) : (
        <ul className="space-y-3 text-sm">
          {web.data.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium underline">{r.titulo}</a>
              <p className="text-xs text-stone-500">{r.sitio}</p>
              {r.resumen && <p className="line-clamp-2 text-stone-600">{r.resumen}</p>}
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}
