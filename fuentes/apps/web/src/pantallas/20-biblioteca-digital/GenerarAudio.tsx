// RF-20.3 Generar audiolibro con IA · RF-20.4 Progreso de generación.
import { useMemo, useState } from 'react';
import { MAX_CARACTERES_LIBRO, VOCES, VOZ_PREDETERMINADA, type PanelDigital } from '@muchotexto/shared';
import { useGenerarAudiolibro, useTrabajo } from '../../api/digitalAdmin';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dividirCapitulos, minutosEstimados } from './capitulos';

type Libro = PanelDigital['libros'][number];
const campo = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm';

export function GenerarAudio({ libro, alCerrar }: { libro: Libro; alCerrar: () => void }) {
  const [texto, setTexto] = useState('');
  const [voz, setVoz] = useState<(typeof VOCES)[number]['id']>(VOZ_PREDETERMINADA);
  const [velocidad, setVelocidad] = useState(1);
  const [autorizado, setAutorizado] = useState(false);
  const [trabajoId, setTrabajoId] = useState<string | null>(null);
  const generar = useGenerarAudiolibro(libro.libro_id);
  const trabajo = useTrabajo(trabajoId);

  const capitulos = useMemo(() => dividirCapitulos(texto), [texto]);
  const caracteres = capitulos.reduce((s, c) => s + c.texto.length, 0);
  const reemplaza = !!libro.audio?.activo;
  const t = trabajo.data;
  const ocupado = generar.isPending || (t !== undefined && (t.estado === 'EN_COLA' || t.estado === 'GENERANDO'));
  const puedeGenerar = capitulos.length > 0 && caracteres <= MAX_CARACTERES_LIBRO && autorizado && !ocupado;

  async function leerArchivo(archivo: File | undefined) {
    if (!archivo) return;
    setTexto(await archivo.text());
  }

  function iniciar() {
    generar.mutate(
      { capitulos, voz, velocidad, autorizacionEditorial: true, reemplazar: reemplaza },
      { onSuccess: (r) => setTrabajoId(r.trabajo_id) },
    );
  }

  return (
    <Tarjeta titulo={`Generar audiolibro · ${libro.titulo}`}>
      {/* RF-20.4 Progreso de generación */}
      {t ? (
        <div className="space-y-3">
          {t.estado === 'ERROR' ? (
            <Mensaje tipo="error">{t.mensaje ?? 'No se pudo generar el audiolibro.'}</Mensaje>
          ) : t.estado === 'LISTO' && t.resultado ? (
            <Mensaje tipo="exito">
              ¡Audiolibro publicado! {t.resultado.capitulos} capítulos, {Math.round(t.resultado.duracion_segundos / 60)} minutos.
            </Mensaje>
          ) : (
            <>
              <p className="text-sm">
                {t.estado === 'EN_COLA'
                  ? 'En cola: empieza cuando termine el audiolibro anterior…'
                  : `Narrando capítulo ${t.capitulo_actual} de ${t.total_capitulos}: ${capitulos[t.capitulo_actual - 1]?.titulo ?? ''}`}
              </p>
              <div className="h-2 rounded-full bg-stone-200" role="progressbar" aria-valuenow={t.porcentaje} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-2 rounded-full bg-amber-500 transition-all" style={{ width: `${Math.max(3, t.porcentaje)}%` }} />
              </div>
              <p className="text-xs text-stone-500">{t.porcentaje} % · Puedes salir de esta pantalla: la generación sigue en el servidor.</p>
            </>
          )}
          {!ocupado && (
            <div className="flex gap-2">
              {t.estado === 'ERROR' && <Boton onClick={() => setTrabajoId(null)}>Intentar de nuevo</Boton>}
              <button type="button" className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm" onClick={alCerrar}>Cerrar</button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-etiqueta">Texto del libro</span>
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
                {capitulos.length} {capitulos.length === 1 ? 'capítulo' : 'capítulos'} · unos {minutosEstimados(caracteres, velocidad)} minutos de audio
              </p>
              <ol className="max-h-40 list-decimal space-y-0.5 overflow-y-auto pl-5 text-stone-600">
                {capitulos.map((c, i) => (
                  <li key={i}>{c.titulo} <span className="text-xs text-stone-400">({c.texto.length.toLocaleString('es-HN')} letras)</span></li>
                ))}
              </ol>
              {caracteres > MAX_CARACTERES_LIBRO && <p className="mt-1 text-red-700">El texto es muy largo: máximo {MAX_CARACTERES_LIBRO.toLocaleString('es-HN')} letras.</p>}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-etiqueta">Voz</span>
              <select className={campo} value={voz} onChange={(e) => setVoz(e.target.value as typeof voz)}>
                {VOCES.map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-semibold text-etiqueta">Velocidad: {velocidad.toFixed(1)}×</span>
              <input type="range" min={0.8} max={1.2} step={0.1} value={velocidad} onChange={(e) => setVelocidad(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
          </div>

          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={autorizado} onChange={(e) => setAutorizado(e.target.checked)} />
            <span>Confirmo que la editorial autorizó la versión en audio de este libro.</span>
          </label>

          {reemplaza && <Mensaje>Este libro ya tiene audiolibro: al terminar, el nuevo reemplaza al anterior.</Mensaje>}
          {generar.isError && <Mensaje tipo="error">{generar.error.message}</Mensaje>}

          <div className="flex gap-2">
            <Boton disabled={!puedeGenerar} onClick={iniciar}>{generar.isPending ? 'Enviando…' : 'Generar con IA'}</Boton>
            <button type="button" className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm" onClick={alCerrar}>Cancelar</button>
          </div>
        </div>
      )}
    </Tarjeta>
  );
}
