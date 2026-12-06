// RF-20.2 Subir o reemplazar el texto (eBook) de un libro.
import { useMemo, useState } from 'react';
import { CARACTERES_POR_PAGINA, MAX_CARACTERES_TEXTO, type PanelDigital } from '@muchotexto/shared';
import { usePublicarTexto } from '../../api/digitalAdmin';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dividirCapitulos } from './capitulos';

type Libro = PanelDigital['libros'][number];
const campo = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm';

export function SubirTexto({ libro, alCerrar }: { libro: Libro; alCerrar: () => void }) {
  const [texto, setTexto] = useState('');
  const [autorizado, setAutorizado] = useState(false);
  const publicar = usePublicarTexto(libro.libro_id);

  const capitulos = useMemo(() => dividirCapitulos(texto, false), [texto]);
  const caracteres = capitulos.reduce((s, c) => s + c.texto.length, 0);
  const paginas = capitulos.reduce((s, c) => s + Math.max(1, Math.ceil(c.texto.length / CARACTERES_POR_PAGINA)), 0);
  const reemplaza = !!libro.texto?.activo;
  const puede = capitulos.length > 0 && caracteres <= MAX_CARACTERES_TEXTO && autorizado && !publicar.isPending;

  async function leerArchivo(archivo: File | undefined) {
    if (archivo) setTexto(await archivo.text());
  }

  if (publicar.isSuccess) {
    const r = publicar.data;
    return (
      <Tarjeta titulo={`Texto · ${libro.titulo}`}>
        <Mensaje tipo="exito">
          {r.reemplazado ? 'Texto reemplazado' : 'Texto publicado'}: {r.total_paginas} páginas y {r.capitulos}{' '}
          {r.capitulos === 1 ? 'capítulo' : 'capítulos'}. Los clientes ya pueden leerlo en "Mi biblioteca digital".
        </Mensaje>
        <button type="button" className="mt-3 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm" onClick={alCerrar}>Cerrar</button>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta titulo={`${reemplaza ? 'Reemplazar' : 'Subir'} texto · ${libro.titulo}`}>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-etiqueta">Archivo de texto (.txt)</span>
            <input type="file" accept=".txt,text/plain" className="text-sm" onChange={(e) => leerArchivo(e.target.files?.[0])} />
          </label>
          <textarea
            aria-label="Texto del libro"
            rows={8}
            className={`${campo} font-serif`}
            placeholder={'Pega el texto o carga un archivo .txt. Cada capítulo empieza con una línea como:\nCapítulo 1: La casa del río'}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </div>

        {capitulos.length > 0 && (
          <div className="rounded-xl bg-stone-50 p-3 text-sm">
            <p className="mb-1 font-medium">
              {capitulos.length} {capitulos.length === 1 ? 'capítulo' : 'capítulos'} · unas {paginas} páginas en el lector
            </p>
            <ol className="max-h-40 list-decimal space-y-0.5 overflow-y-auto pl-5 text-stone-600">
              {capitulos.map((c, i) => (
                <li key={i}>{c.titulo} <span className="text-xs text-stone-400">({c.texto.length.toLocaleString('es-HN')} letras)</span></li>
              ))}
            </ol>
            {caracteres > MAX_CARACTERES_TEXTO && (
              <p className="mt-1 text-red-700">El texto es muy largo: máximo {MAX_CARACTERES_TEXTO.toLocaleString('es-HN')} letras.</p>
            )}
          </div>
        )}

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={autorizado} onChange={(e) => setAutorizado(e.target.checked)} />
          <span>Confirmo que la editorial autorizó la versión digital de este libro.</span>
        </label>

        {reemplaza && <Mensaje>Este libro ya tiene texto: el nuevo lo reemplaza y los lectores conservan su página.</Mensaje>}
        {publicar.isError && <Mensaje tipo="error">{publicar.error.message}</Mensaje>}

        <div className="flex gap-2">
          <Boton disabled={!puede} onClick={() => publicar.mutate({ capitulos, autorizacionEditorial: true })}>
            {publicar.isPending ? 'Publicando…' : reemplaza ? 'Reemplazar texto' : 'Publicar texto'}
          </Boton>
          <button type="button" className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm" onClick={alCerrar}>Cancelar</button>
        </div>
      </div>
    </Tarjeta>
  );
}
