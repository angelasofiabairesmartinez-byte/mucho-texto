// Pantalla 10 · Lector (Bloque 3) · estilo Kindle
// RF-10.1 Leer por páginas · RF-10.2 Guardar progreso · RF-10.3 Índice de capítulos
// RF-10.4 Ajustes de lectura · RF-10.5 Subrayar, nota y copiar · RF-10.6 Marcador
// RF-10.7 Panel de notas (escritorio) · RF-10.8 Restricción
// Datos reales: /api/mi-cuenta/biblioteca-digital/:recursoId (lectura, páginas, progreso y notas).
// El texto lo sube el administrador en la pantalla 20.
import { ArrowLeft, Bookmark, ChevronLeft, ChevronRight, List, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { Lectura } from '@muchotexto/shared';
import { useBorrarNota, useCrearNota, useGuardarProgreso, useLectura, usePaginas } from '../../api/cuenta';
import { Mensaje } from '../../ui/Mensaje';
import { PanelLateral } from './PanelLateral';
import { MenuSeleccion, type Seleccion } from './MenuSeleccion';
import { Pagina } from './Pagina';
import { useAjustesLectura } from './ajustes';

const BLOQUE = 10; // páginas que se piden a la vez
const MINUTOS_POR_PAGINA = 1.5;

export function Lector() {
  const recursoId = Number(useParams().recursoId);
  const lectura = useLectura(recursoId);

  if (!Number.isInteger(recursoId) || recursoId <= 0) return <Mensaje tipo="error">Libro no válido.</Mensaje>;
  if (lectura.isPending) return <Mensaje>Abriendo el libro…</Mensaje>;
  // RF-10.8 Restricción: la API rechaza libros sin permite_digital o sin sesión de cliente.
  if (lectura.isError) {
    return (
      <div className="space-y-3">
        <Mensaje tipo="error">{lectura.error.message}</Mensaje>
        <Link to="/mi-biblioteca" className="text-sm underline">← Volver a mis libros</Link>
      </div>
    );
  }
  if (!lectura.data.texto_disponible) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">{lectura.data.titulo}</h1>
        <Mensaje>Este libro todavía no tiene su texto cargado. Pronto podrás leerlo aquí.</Mensaje>
        <Link to="/mi-biblioteca" className="text-sm underline">← Volver a mis libros</Link>
      </div>
    );
  }
  return <LectorAbierto lectura={lectura.data} />;
}

function LectorAbierto({ lectura }: { lectura: Lectura }) {
  const { recurso_id: recursoId, total_paginas: total } = lectura;
  const [pagina, setPagina] = useState(() => Math.min(Math.max(1, lectura.posicion_actual), total));
  const [panel, setPanel] = useState(false);
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  const [copiado, setCopiado] = useState(false);
  const ajustes = useAjustesLectura();
  const guardar = useGuardarProgreso(recursoId);
  const crearNota = useCrearNota(recursoId);
  const borrarNota = useBorrarNota(recursoId);

  const desde = Math.floor((pagina - 1) / BLOQUE) * BLOQUE + 1;
  const paginas = usePaginas(recursoId, desde, Math.min(total, desde + BLOQUE - 1));
  usePaginas(recursoId, desde + BLOQUE, Math.min(total, desde + 2 * BLOQUE - 1)); // la siguiente tanda, por adelantado
  const texto = paginas.data?.find((p) => p.numero === pagina)?.texto;

  // RF-10.2 Guardar progreso: espera a que el lector se quede en una página.
  const guardarRef = useRef(guardar.mutate);
  guardarRef.current = guardar.mutate;
  useEffect(() => {
    const t = setTimeout(() => guardarRef.current(pagina), 800);
    return () => clearTimeout(t);
  }, [pagina]);

  const ir = (n: number) => {
    setSeleccion(null);
    setPagina(Math.min(total, Math.max(1, n)));
  };

  // Teclado: flechas para pasar de página.
  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') ir(pagina + 1);
      if (e.key === 'ArrowLeft') ir(pagina - 1);
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  });

  // Deslizar con el dedo (RF-10.1).
  const inicioToque = useRef<number | null>(null);

  const capitulo = [...lectura.capitulos].reverse().find((c) => c.posicion_inicio <= pagina) ?? null;
  const notasPagina = lectura.notas.filter((n) => n.posicion === pagina);
  const marcador = notasPagina.find((n) => n.tipo === 'M');
  const restante = Math.round((total - pagina) * MINUTOS_POR_PAGINA);
  const porcentaje = Math.round((pagina * 100) / total);

  // RF-10.6 Marcador: guarda o quita la página actual.
  function alternarMarcador() {
    if (marcador) borrarNota.mutate(marcador.nota_id);
    else crearNota.mutate({ tipo: 'M', posicion: pagina, textoSeleccionado: null, nota: null, color: null });
  }

  // RF-10.5 Subrayar, nota y copiar.
  function subrayar(color: string) {
    if (!seleccion) return;
    crearNota.mutate({ tipo: 'S', posicion: pagina, textoSeleccionado: seleccion.texto, nota: null, color });
    limpiarSeleccion();
  }
  function anotar(nota: string) {
    if (!seleccion) return;
    crearNota.mutate({ tipo: 'N', posicion: pagina, textoSeleccionado: seleccion.texto, nota, color: '#BFDBFE' });
    limpiarSeleccion();
  }
  async function copiar() {
    if (!seleccion) return;
    try {
      await navigator.clipboard.writeText(seleccion.texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {
      // Sin permiso del portapapeles: el texto sigue seleccionado para copiarlo a mano.
    }
    limpiarSeleccion();
  }
  function limpiarSeleccion() {
    window.getSelection()?.removeAllRanges();
    setSeleccion(null);
  }

  const noche = ajustes.noche;
  const boton = `rounded-xl px-2.5 py-1.5 text-sm ${noche ? 'hover:bg-[#2a211b]' : 'hover:bg-[#f3e7d5]'}`;

  return (
    <div className={`-mx-4 -mt-4 flex min-h-[calc(100dvh-6rem)] flex-col md:-m-8 md:min-h-dvh ${noche ? 'bg-[#17120f] text-[#f1e6d6]' : 'bg-[#fbf8f1] text-[#1a1d24]'}`}>
      {/* Barra superior */}
      <header className={`sticky top-0 z-10 flex items-center gap-1 border-b px-3 py-2 ${noche ? 'border-[#3d3129] bg-[#17120f]' : 'border-[#eadbc6] bg-[#fbf8f1]'}`}>
        <Link to="/mi-biblioteca" aria-label="Volver a mis libros" className={boton}><ArrowLeft size={17} /></Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{lectura.titulo}</p>
          {capitulo && <p className="truncate text-xs opacity-70">Capítulo {capitulo.numero} · {capitulo.titulo}</p>}
        </div>
        {/* RF-10.4 Ajustes de lectura */}
        <button type="button" className={boton} aria-label="Letra más pequeña" disabled={ajustes.tamano === 0} onClick={() => ajustes.cambiarTamano(-1)}>A−</button>
        <button type="button" className={boton} aria-label="Letra más grande" disabled={ajustes.tamano === 2} onClick={() => ajustes.cambiarTamano(1)}>A+</button>
        <button type="button" className={boton} aria-pressed={noche} aria-label="Modo noche" onClick={ajustes.alternarNoche}>{noche ? <Sun size={17} /> : <Moon size={17} />}</button>
        <button type="button" className={boton} aria-pressed={!!marcador} aria-label={marcador ? 'Quitar marcador' : 'Poner marcador'} onClick={alternarMarcador}>
          <Bookmark size={17} className={marcador ? 'fill-[#c9963a] text-[#c9963a]' : ''} />
        </button>
        <button type="button" className={`${boton} lg:hidden`} aria-expanded={panel} aria-label="Capítulos y notas" onClick={() => setPanel((v) => !v)}><List size={17} /></button>
      </header>

      <div className="flex flex-1">
        {/* RF-10.1 Texto por páginas */}
        <main
          className="relative flex-1 px-5 py-8 md:px-12"
          onTouchStart={(e) => { inicioToque.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={(e) => {
            const inicio = inicioToque.current;
            const fin = e.changedTouches[0]?.clientX;
            inicioToque.current = null;
            if (inicio === null || fin === undefined || window.getSelection()?.toString()) return;
            if (fin - inicio < -60) ir(pagina + 1);
            if (fin - inicio > 60) ir(pagina - 1);
          }}
        >
          {texto === undefined ? (
            <p className="text-center text-sm opacity-60">{paginas.isError ? 'No se pudo cargar la página.' : 'Pasando la página con cuidado…'}</p>
          ) : (
            <Pagina texto={texto} notas={notasPagina} tamano={ajustes.tamano} noche={noche} alSeleccionar={setSeleccion} />
          )}
          {seleccion && <MenuSeleccion seleccion={seleccion} noche={noche} alSubrayar={subrayar} alAnotar={anotar} alCopiar={copiar} alCerrar={limpiarSeleccion} />}
          {copiado && <p role="status" className="fixed bottom-24 left-1/2 -translate-x-1/2 rounded-xl bg-[#2a211b] px-3 py-1.5 text-sm text-[#f1e6d6]">Texto copiado</p>}
        </main>

        {/* RF-10.3 Capítulos · RF-10.7 Panel de notas (en móvil se abre con ☰) */}
        <PanelLateral
          lectura={lectura}
          paginaActual={pagina}
          abierto={panel}
          noche={noche}
          alIr={(n) => { ir(n); setPanel(false); }}
          alBorrar={(id) => borrarNota.mutate(id)}
          alCerrar={() => setPanel(false)}
        />
      </div>

      {/* Barra de páginas y progreso */}
      <footer className={`sticky bottom-0 border-t py-3 pl-4 pr-20 md:bottom-0 ${noche ? 'border-[#3d3129] bg-[#17120f]' : 'border-[#eadbc6] bg-[#fbf8f1]'}`}>
        <div className="flex items-center gap-3">
          <button type="button" className={boton} aria-label="Página anterior" disabled={pagina <= 1} onClick={() => ir(pagina - 1)}><ChevronLeft size={18} /></button>
          <input
            type="range"
            min={1}
            max={total}
            value={pagina}
            onChange={(e) => ir(Number(e.target.value))}
            aria-label="Ir a la página"
            className="flex-1 accent-[#c9963a]"
          />
          <button type="button" className={boton} aria-label="Página siguiente" disabled={pagina >= total} onClick={() => ir(pagina + 1)}><ChevronRight size={18} /></button>
        </div>
        <p className="mt-1 flex justify-between text-xs opacity-70">
          <span>Página {pagina} de {total}</span>
          <span>
            {porcentaje} % · {restante >= 60 ? `${Math.floor(restante / 60)} h ${restante % 60} min` : `${restante} min`} restantes
            {guardar.isError && ' · sin conexión, se guardará al volver'}
          </span>
        </p>
      </footer>
    </div>
  );
}
