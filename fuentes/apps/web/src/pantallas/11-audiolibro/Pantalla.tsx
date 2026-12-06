// Pantalla 11 · Audiolibro (Bloque 3)
// RF-11.1 Reproducir y pausar · RF-11.2 Retroceder y adelantar · RF-11.3 Velocidad y temporizador
// RF-11.4 Capítulos · RF-11.5 Origen del audio · RF-11.6 Guardar posición
import { ArrowLeft, Pause, Play, RotateCcw, RotateCw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { nombreVoz, type Escucha } from '@muchotexto/shared';
import { useEscucha, useGuardarPosicion } from '../../api/escucha';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Portada } from '../../ui/Portada';

const VELOCIDADES = [0.75, 1, 1.25, 1.5, 1.75, 2];
const TEMPORIZADORES = [15, 30, 60];

// Si el título ya dice "Capítulo 2…", no se repite el número.
const nombreCapitulo = (c: { numero: number; titulo: string }) => (/^\s*cap[ií]tulo\b/i.test(c.titulo) ? c.titulo : `Capítulo ${c.numero} · ${c.titulo}`);

const reloj = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const seg = String(t % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${seg}` : `${m}:${seg}`;
};

export function Audiolibro() {
  const recursoId = Number(useParams().recursoId);
  const escucha = useEscucha(recursoId);

  if (!Number.isInteger(recursoId) || recursoId <= 0) return <Mensaje tipo="error">Audiolibro no válido.</Mensaje>;
  if (escucha.isPending) return <Cargando tipo="audiolibro" />;
  if (escucha.isError) {
    return (
      <div className="space-y-3">
        <Mensaje tipo="error">{escucha.error.message}</Mensaje>
        <Link to="/mi-biblioteca" className="inline-flex items-center gap-1.5 text-sm font-semibold text-dorado hover:underline"><ArrowLeft size={15} /> Volver a mis libros</Link>
      </div>
    );
  }
  return <Reproductor datos={escucha.data} />;
}

function Reproductor({ datos }: { datos: Escucha }) {
  const audio = useRef<HTMLAudioElement>(null);
  const guardar = useGuardarPosicion(datos.recurso_id);
  const guardarRef = useRef(guardar.mutate);
  guardarRef.current = guardar.mutate;
  const ultimoGuardado = useRef(datos.posicion_actual);

  const [sonando, setSonando] = useState(false);
  const [segundo, setSegundo] = useState(datos.posicion_actual);
  const [duracion, setDuracion] = useState(datos.duracion_segundos);
  const [velocidad, setVelocidad] = useState(1);
  const [apagarEn, setApagarEn] = useState<number | null>(null); // hora (ms) en que se detiene
  const [errorAudio, setErrorAudio] = useState(false);

  // Empieza donde se quedó (RF-11.6).
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const alCargar = () => {
      if (datos.posicion_actual > 0 && datos.posicion_actual < a.duration - 2) a.currentTime = datos.posicion_actual;
    };
    a.addEventListener('loadedmetadata', alCargar, { once: true });
    return () => a.removeEventListener('loadedmetadata', alCargar);
  }, [datos.posicion_actual]);

  // RF-11.6 Guardar posición: cada 15 s mientras suena, al pausar y al salir.
  const guardarAhora = () => {
    const s = audio.current?.currentTime ?? 0;
    if (Math.abs(s - ultimoGuardado.current) >= 1) {
      ultimoGuardado.current = s;
      guardarRef.current(s);
    }
  };
  useEffect(() => {
    if (!sonando) return;
    const t = setInterval(guardarAhora, 15_000);
    return () => clearInterval(t);
  }, [sonando]);
  useEffect(() => {
    window.addEventListener('pagehide', guardarAhora);
    return () => {
      window.removeEventListener('pagehide', guardarAhora);
      guardarAhora();
    };
  }, []);

  // RF-11.3 Temporizador: pausa cuando se cumple el tiempo.
  useEffect(() => {
    if (apagarEn === null) return;
    const t = setTimeout(() => {
      audio.current?.pause();
      setApagarEn(null);
    }, Math.max(0, apagarEn - Date.now()));
    return () => clearTimeout(t);
  }, [apagarEn]);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = velocidad;
  }, [velocidad]);

  const mover = (s: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.min(Math.max(0, s), duracion || a.duration || 0);
    setSegundo(a.currentTime);
  };
  const alternar = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => setErrorAudio(true));
    else a.pause();
  };

  // Controles en la pantalla bloqueada y en los auriculares (Media Session, PWA).
  const capituloActual = [...datos.capitulos].reverse().find((c) => c.posicion_inicio <= segundo + 0.5)?.titulo;
  const controles = useRef({ alternar, mover, segundo });
  controles.current = { alternar, mover, segundo };
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: datos.titulo,
      artist: datos.autores ?? 'Mucho Texto',
      album: capituloActual ?? 'Audiolibro',
      artwork: [{ src: '/icono-512.png', sizes: '512x512', type: 'image/png' }],
    });
  }, [datos.titulo, datos.autores, capituloActual]);
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => controles.current.alternar());
    ms.setActionHandler('pause', () => controles.current.alternar());
    ms.setActionHandler('seekbackward', () => controles.current.mover(controles.current.segundo - 15));
    ms.setActionHandler('seekforward', () => controles.current.mover(controles.current.segundo + 15));
    return () => {
      for (const accion of ['play', 'pause', 'seekbackward', 'seekforward'] as const) ms.setActionHandler(accion, null);
    };
  }, []);

  // Teclado: espacio reproduce o pausa; flechas mueven 15 s.
  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLButtonElement) return;
      if (e.code === 'Space') { e.preventDefault(); alternar(); }
      if (e.key === 'ArrowRight') mover(segundo + 15);
      if (e.key === 'ArrowLeft') mover(segundo - 15);
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  });

  const capitulos = datos.capitulos;
  const actual = [...capitulos].reverse().find((c) => c.posicion_inicio <= segundo + 0.5) ?? null;
  const finDe = (i: number) => capitulos[i + 1]?.posicion_inicio ?? duracion;
  const restanteTemporizador = apagarEn ? Math.ceil((apagarEn - Date.now()) / 60_000) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link to="/mi-biblioteca" className="inline-flex items-center gap-1.5 text-sm font-semibold text-dorado hover:underline"><ArrowLeft size={15} /> Mis libros</Link>

      <audio
        ref={audio}
        src={datos.ruta_archivo}
        preload="metadata"
        onPlay={() => setSonando(true)}
        onPause={() => { setSonando(false); guardarAhora(); }}
        onEnded={() => { setSonando(false); guardarAhora(); }}
        onTimeUpdate={(e) => setSegundo(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => { if (Number.isFinite(e.currentTarget.duration)) setDuracion(e.currentTarget.duration); }}
        onError={() => setErrorAudio(true)}
      />

      <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
        <section className="space-y-5 rounded-2xl border border-borde bg-tarjeta p-6 shadow-suave">
          <div className="flex gap-4">
            <Portada titulo={datos.titulo} autor={datos.autores ?? undefined} className="h-40 w-28" />
            <div className="min-w-0 space-y-1">
              <h1 className="leading-tight">{datos.titulo}</h1>
              <p className="text-sm text-sub">{datos.autores ?? 'Autor desconocido'}</p>
              {/* RF-11.5 Origen del audio */}
              {datos.generado_ia ? (
                <Etiqueta tono="info"><Sparkles size={12} /> Narrado con IA · {nombreVoz(datos.voz_narracion)}</Etiqueta>
              ) : (
                <Etiqueta>Narrado por {datos.voz_narracion ?? 'un narrador'}</Etiqueta>
              )}
              {actual && (
                <p className="flex items-center gap-2 pt-2 text-sm font-semibold text-dorado">
                  <span aria-hidden className="flex h-4 items-end gap-[3px]">
                    {[0, 0.25, 0.5, 0.15].map((d, i) => (
                      <span
                        key={i}
                        className={`w-[3px] rounded-full bg-dorado ${sonando ? 'barrita' : ''}`}
                        style={{ height: '100%', animationDelay: `${d}s`, transform: sonando ? undefined : 'scaleY(0.3)', transformOrigin: 'bottom' }}
                      />
                    ))}
                  </span>
                  {nombreCapitulo(actual)}
                </p>
              )}
            </div>
          </div>

          {errorAudio && (
            <Mensaje tipo="error">
              No se encontró el archivo de audio de este libro. Si es de los datos de ejemplo, genera su audiolibro en la pantalla 20.
            </Mensaje>
          )}

          {/* RF-11.2 Barra de posición con tiempo transcurrido y restante */}
          <div>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(duracion))}
              value={Math.floor(segundo)}
              onChange={(e) => mover(Number(e.target.value))}
              aria-label="Posición del audio"
              className="w-full accent-dorado"
            />
            <div className="flex justify-between text-xs text-sub">
              <span>{reloj(segundo)}</span>
              <span>−{reloj(duracion - segundo)}</span>
            </div>
          </div>

          {/* RF-11.1 y RF-11.2 Controles */}
          <div className="flex items-center justify-center gap-6">
            <button type="button" aria-label="Retroceder 15 segundos" className="grid h-12 w-12 place-items-center rounded-full border border-borde hover:bg-stone-50" onClick={() => mover(segundo - 15)}><RotateCcw size={19} /></button>
            <button
              type="button"
              aria-label={sonando ? 'Pausar' : 'Reproducir'}
              className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-boton text-boton-texto shadow-suave hover:bg-stone-800"
              onClick={alternar}
            >
              {sonando ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
            </button>
            <button type="button" aria-label="Adelantar 15 segundos" className="grid h-12 w-12 place-items-center rounded-full border border-borde hover:bg-stone-50" onClick={() => mover(segundo + 15)}><RotateCw size={19} /></button>
          </div>

          {/* RF-11.3 Velocidad y temporizador */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              <span className="text-sub">Velocidad</span>
              <select className="h-9 rounded-xl border border-borde bg-campo px-2" value={velocidad} onChange={(e) => setVelocidad(Number(e.target.value))}>
                {VELOCIDADES.map((v) => <option key={v} value={v}>{v}×</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="text-sub">Apagar en</span>
              <select
                className="h-9 rounded-xl border border-borde bg-campo px-2"
                value={apagarEn ? 'activo' : ''}
                onChange={(e) => setApagarEn(e.target.value ? Date.now() + Number(e.target.value) * 60_000 : null)}
              >
                <option value="">No</option>
                {apagarEn && <option value="activo" disabled>{restanteTemporizador} min</option>}
                {TEMPORIZADORES.map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </label>
          </div>
          {guardar.isError && <p className="text-center text-xs text-amber-700">No se pudo guardar la posición; se intentará otra vez.</p>}
        </section>

        {/* RF-11.4 Capítulos */}
        <section className="rounded-2xl border border-borde bg-tarjeta p-5 shadow-suave">
          <h2 className="mb-2 font-semibold">Capítulos</h2>
          {capitulos.length === 0 ? (
            <p className="text-sm text-stone-500">Este audiolibro no tiene capítulos.</p>
          ) : (
            <ol className="space-y-0.5 text-sm">
              {capitulos.map((c, i) => (
                <li key={c.numero}>
                  <button
                    type="button"
                    onClick={() => { mover(c.posicion_inicio); if (audio.current?.paused) alternar(); }}
                    className={`flex w-full justify-between gap-2 rounded-lg px-2 py-2 text-left ${actual?.numero === c.numero ? 'bg-stone-50 font-semibold text-cafe' : 'hover:bg-stone-50'}`}
                  >
                    <span>{/^\s*cap[ií]tulo\b/i.test(c.titulo) ? c.titulo : `${c.numero}. ${c.titulo}`}</span>
                    <span className="shrink-0 text-xs text-stone-500">{reloj(finDe(i) - c.posicion_inicio)}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
