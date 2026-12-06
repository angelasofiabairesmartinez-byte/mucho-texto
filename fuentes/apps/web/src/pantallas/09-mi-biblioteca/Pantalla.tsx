// Pantalla 09 · Mi biblioteca digital (Bloque 3)
// RF-09.1 Pestañas · RF-09.2 Progreso por libro · RF-09.3 Continuar
// RF-09.4 Sincronización · RF-09.5 Disponibles en digital · RF-09.6 Resumen de notas
// GET /api/mi-cuenta/mis-libros (contrato en packages/shared/src/cuenta.ts).
import { useState } from 'react';
import { Link } from 'react-router';
import type { MiBiblioteca as Datos } from '@muchotexto/shared';
import { useMiBiblioteca } from '../../api/cuenta';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';

type Recurso = Datos['recursos'][number];
type Pestana = 'leyendo' | 'audio' | 'terminados';

const duracion = (segundos: number) => {
  if (segundos < 60) return `${Math.max(0, Math.round(segundos))} s`;
  const h = Math.floor(segundos / 3600);
  const m = Math.round((segundos % 3600) / 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};

// RF-09.2 Progreso: página actual (eBook) o tiempo restante (audiolibro).
function avance(r: Recurso) {
  if (r.porcentaje >= 100) return 'Terminado';
  return r.tipo === 'T'
    ? `Página ${r.posicion_actual} de ${r.total} · ${Math.round(r.porcentaje)} %`
    : `Quedan ${duracion(r.total - r.posicion_actual)} · ${Math.round(r.porcentaje)} %`;
}

// RF-09.3 Continuar en la posición guardada (el lector y el reproductor la leen de la base).
const destino = (r: Recurso) => (r.tipo === 'T' ? `/leer/${r.recurso_id}` : `/escuchar/${r.recurso_id}`);

function TarjetaRecurso({ r }: { r: Recurso }) {
  return (
    <Link to={destino(r)} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-3 hover:border-stone-400">
      <Portada titulo={r.titulo} className="h-20 w-14 shrink-0 text-sm" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs text-stone-500">{r.tipo === 'T' ? '📖 eBook' : '🎧 Audiolibro'}</p>
        <p className="truncate font-medium leading-tight">{r.titulo}</p>
        <p className="truncate text-sm text-stone-600">{r.autores ?? 'Autor desconocido'}</p>
        <div className="h-1.5 rounded-full bg-stone-200" role="progressbar" aria-valuenow={r.porcentaje} aria-valuemin={0} aria-valuemax={100} aria-label={`Avance de ${r.titulo}`}>
          <div className="h-1.5 rounded-full bg-amber-500" style={{ width: `${Math.min(100, r.porcentaje)}%` }} />
        </div>
        <p className="text-xs text-stone-500">{avance(r)}</p>
      </div>
      <span aria-hidden className="self-center text-xl">{r.tipo === 'T' ? '›' : '▶\uFE0E'}</span>
    </Link>
  );
}

export function MiBiblioteca() {
  const biblioteca = useMiBiblioteca();
  const [pestana, setPestana] = useState<Pestana>('leyendo');

  if (biblioteca.isPending) return <Cargando tipo="libro" />;
  if (biblioteca.isError) return <Mensaje tipo="error">{biblioteca.error.message}</Mensaje>;
  const { recursos, disponibles, notas } = biblioteca.data;

  // RF-09.1 Pestañas: Leyendo, Audiolibros y Terminados.
  const grupos: Record<Pestana, Recurso[]> = {
    leyendo: recursos.filter((r) => r.tipo === 'T' && r.porcentaje < 100),
    audio: recursos.filter((r) => r.tipo === 'A' && r.porcentaje < 100),
    terminados: recursos.filter((r) => r.porcentaje >= 100),
  };
  const nombres: Record<Pestana, string> = { leyendo: 'Leyendo', audio: 'Audiolibros', terminados: 'Terminados' };
  const lista = grupos[pestana];

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Mis libros</h1>
        {/* RF-09.4 Sincronización */}
        <p className="text-sm text-stone-600">Lo que estás leyendo y escuchando, sincronizado entre teléfono y computadora.</p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist">
        {(Object.keys(nombres) as Pestana[]).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pestana === p}
            className={`rounded-full px-3 py-1 text-sm ${pestana === p ? 'bg-boton text-boton-texto' : 'border border-stone-300 bg-white'}`}
            onClick={() => setPestana(p)}
          >
            {nombres[p]} ({grupos[p].length})
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <Vacio emoji={pestana === 'terminados' ? '🏁' : '📖'}>
          {pestana === 'terminados' ? 'Todavía no has terminado ningún libro. ¡La meta te espera!' : 'Nada por aquí. Abre un libro digital desde su ficha para empezar.'}
        </Vacio>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((r) => <TarjetaRecurso key={r.recurso_id} r={r} />)}
        </div>
      )}

      {/* RF-09.6 Resumen de notas */}
      {notas.subrayados + notas.notas > 0 && (
        <section className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Tus notas guardadas</p>
          <p>
            {notas.subrayados} {notas.subrayados === 1 ? 'subrayado' : 'subrayados'} y {notas.notas} {notas.notas === 1 ? 'nota' : 'notas'} en{' '}
            {notas.libros} {notas.libros === 1 ? 'libro' : 'libros'}. Las encuentras en el panel de notas del lector.
          </p>
        </section>
      )}

      {/* RF-09.5 Disponibles en digital */}
      {disponibles.length > 0 && (
        <Tarjeta titulo="Disponibles en digital">
          <ul className="grid grid-cols-3 gap-4 lg:grid-cols-5 xl:grid-cols-6">
            {disponibles.map((l) => (
              <li key={l.libro_id} className="space-y-1">
                <Link to={`/libros/${l.libro_id}`} className="block space-y-1 hover:underline">
                  <Portada titulo={l.titulo} className="aspect-[2/3] w-full max-w-36 text-xl" />
                  <p className="text-sm font-medium leading-tight">{l.titulo}</p>
                  <p className="text-xs text-stone-500">{l.autores ?? 'Autor desconocido'}</p>
                </Link>
                <div className="flex gap-3 text-xs">
                  {l.recurso_texto_id && <Link to={`/leer/${l.recurso_texto_id}`} className="underline">📖 Leer</Link>}
                  {l.recurso_audio_id && <Link to={`/escuchar/${l.recurso_audio_id}`} className="underline">🎧 Escuchar</Link>}
                </div>
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}
    </div>
  );
}
