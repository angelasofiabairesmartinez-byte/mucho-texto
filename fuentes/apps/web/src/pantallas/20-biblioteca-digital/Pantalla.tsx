// Pantalla 20 · Biblioteca digital (Bloque 3, Administrador)
// RF-20.1 Libros con derechos digitales · RF-20.2 Subir o reemplazar texto · RF-20.3 Generar audiolibro con IA
// RF-20.4 Progreso de generación · RF-20.5 Retirar contenido · RF-20.6 Indicadores
import { useState } from 'react';
import { nombreVoz, type PanelDigital } from '@muchotexto/shared';
import { usePanelDigital, useRetirarRecurso } from '../../api/digitalAdmin';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { GenerarAudio } from './GenerarAudio';
import { SubirTexto } from './SubirTexto';

type Libro = PanelDigital['libros'][number];

const duracion = (s: number | null) => (s ? (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.max(1, Math.round(s / 60))} min`) : '');

export function BibliotecaDigital() {
  const panel = usePanelDigital();
  const retirar = useRetirarRecurso();
  const [elegido, setElegido] = useState<Libro | null>(null);
  const [paraTexto, setParaTexto] = useState<Libro | null>(null);
  const [confirmar, setConfirmar] = useState<number | null>(null);
  const [buscar, setBuscar] = useState('');

  if (panel.isPending) return <Cargando />;
  if (panel.isError) return <Mensaje tipo="error">{panel.error.message}</Mensaje>;
  const { indicadores: ind, libros } = panel.data;
  const filtro = buscar.trim().toLowerCase();
  const lista = filtro ? libros.filter((l) => `${l.titulo} ${l.autores ?? ''}`.toLowerCase().includes(filtro)) : libros;

  function botonRetirar(recursoId: number, que: string) {
    if (confirmar === recursoId) {
      return (
        <span className="inline-flex items-center gap-2">
          <button type="button" className="text-red-700 underline" disabled={retirar.isPending} onClick={() => retirar.mutate(recursoId, { onSettled: () => setConfirmar(null) })}>
            {retirar.isPending ? 'Retirando…' : `Sí, retirar ${que}`}
          </button>
          <button type="button" className="text-stone-500 underline" onClick={() => setConfirmar(null)}>No</button>
        </span>
      );
    }
    return <button type="button" className="text-red-700 underline" onClick={() => setConfirmar(recursoId)}>Retirar {que}</button>;
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Biblioteca digital</h1>
        <p className="text-sm text-stone-600">Libros con derechos digitales y audiolibros narrados con inteligencia artificial.</p>
      </header>

      {/* RF-20.6 Indicadores */}
      <section className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {[
          [ind.libros_con_derechos, 'Libros con derechos digitales'],
          [ind.audiolibros, 'Audiolibros activos'],
          [ind.audiolibros_ia, 'Narrados con IA'],
          [ind.clientes_con_progreso, 'Clientes leyendo o escuchando'],
        ].map(([valor, texto]) => (
          <div key={texto} className="rounded-2xl border border-stone-200 bg-white p-3">
            <p className="text-2xl font-semibold">{valor}</p>
            <p className="text-xs text-stone-500">{texto}</p>
          </div>
        ))}
      </section>

      {elegido && <GenerarAudio key={elegido.libro_id} libro={elegido} alCerrar={() => setElegido(null)} />}
      {paraTexto && <SubirTexto key={paraTexto.libro_id} libro={paraTexto} alCerrar={() => setParaTexto(null)} />}
      {retirar.isError && <Mensaje tipo="error">{retirar.error.message}</Mensaje>}

      {/* RF-20.1 Libros con derechos digitales */}
      <Tarjeta>
        <input
          type="search"
          aria-label="Buscar libro"
          placeholder="Buscar por título o autor"
          className="mb-3 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-stone-500">
              <tr>
                <th className="py-2 pr-3">Libro</th>
                <th className="pr-3">Texto</th>
                <th className="pr-3">Audiolibro</th>
                <th className="pr-3">Lectores</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {lista.map((l) => (
                <tr key={l.libro_id} className="align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{l.titulo}</p>
                    <p className="text-xs text-stone-500">{l.autores ?? 'Autor desconocido'}</p>
                  </td>
                  <td className="py-2 pr-3">
                    {l.texto?.activo ? (
                      <Etiqueta tono="exito">eBook{l.texto.total_paginas ? ` · ${l.texto.total_paginas} págs.` : ''}</Etiqueta>
                    ) : (
                      <Etiqueta>{l.texto ? 'Retirado' : 'Sin texto'}</Etiqueta>
                    )}
                  </td>
                  <td className="py-2 pr-3">
                    {l.audio?.activo ? (
                      <div className="space-y-0.5">
                        <Etiqueta tono={l.audio.generado_ia ? 'info' : 'exito'}>
                          {l.audio.generado_ia ? `IA · ${nombreVoz(l.audio.voz_narracion)}` : 'Grabado'}
                        </Etiqueta>
                        <p className="text-xs text-stone-500">{duracion(l.audio.duracion_segundos)} · N.º {l.audio.recurso_id}</p>
                      </div>
                    ) : (
                      <Etiqueta>{l.audio ? 'Retirado' : 'Sin audio'}</Etiqueta>
                    )}
                  </td>
                  <td className="py-2 pr-3">{l.lectores}</td>
                  <td className="space-y-1 py-2">
                    <button type="button" className="block underline disabled:text-stone-400" disabled={!!paraTexto || !!elegido} onClick={() => setParaTexto(l)}>
                      {l.texto?.activo ? 'Reemplazar texto' : 'Subir texto'}
                    </button>
                    <button type="button" className="block underline disabled:text-stone-400" disabled={!!elegido || !!paraTexto} onClick={() => setElegido(l)}>
                      {l.audio?.activo ? 'Reemplazar audio' : 'Generar audio con IA'}
                    </button>
                    {l.audio?.activo && <div>{botonRetirar(l.audio.recurso_id, 'audio')}</div>}
                    {l.texto?.activo && <div>{botonRetirar(l.texto.recurso_id, 'eBook')}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </div>
  );
}
