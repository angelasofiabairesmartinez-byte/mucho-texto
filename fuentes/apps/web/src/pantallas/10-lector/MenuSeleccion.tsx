// RF-10.5 Menú que aparece al seleccionar texto: subrayar con color, nota o copiar.
import { useState } from 'react';

export type Seleccion = { texto: string; x: number; y: number };

const colores = [
  { nombre: 'Amarillo', valor: '#FDE68A' },
  { nombre: 'Verde', valor: '#BBF7D0' },
  { nombre: 'Rosado', valor: '#FBCFE8' },
];

type Props = {
  seleccion: Seleccion;
  noche: boolean;
  alSubrayar: (color: string) => void;
  alAnotar: (nota: string) => void;
  alCopiar: () => void;
  alCerrar: () => void;
};

export function MenuSeleccion({ seleccion, noche, alSubrayar, alAnotar, alCopiar, alCerrar }: Props) {
  const [escribiendo, setEscribiendo] = useState(false);
  const [nota, setNota] = useState('');
  const fondo = noche ? 'bg-[#2a211b] text-[#f1e6d6]' : 'bg-boton text-boton-texto';
  // Arriba de la selección, sin salirse de la pantalla.
  const izquierda = Math.min(Math.max(seleccion.x, 140), window.innerWidth - 140);
  const arriba = Math.max(seleccion.y - 52, 8);

  return (
    <div
      role="dialog"
      aria-label="Opciones del texto seleccionado"
      className={`fixed z-20 -translate-x-1/2 rounded-lg shadow-lg ${fondo}`}
      style={{ left: izquierda, top: escribiendo ? Math.max(arriba - 90, 8) : arriba }}
      onMouseUp={(e) => e.stopPropagation()}
    >
      {escribiendo ? (
        <form
          className="w-64 space-y-2 p-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (nota.trim()) alAnotar(nota.trim());
          }}
        >
          <textarea
            autoFocus
            maxLength={500}
            rows={3}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Escribe tu nota…"
            className="w-full rounded-xl bg-[#fffdf8] p-2 text-sm text-[#1a1d24]"
          />
          <div className="flex justify-end gap-2 text-sm">
            <button type="button" className="px-2 py-1 opacity-80" onClick={alCerrar}>Cancelar</button>
            <button type="submit" className="rounded-xl bg-[#c9963a] px-3 py-1 font-semibold text-[#1d1611]" disabled={!nota.trim()}>Guardar</button>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-1 px-2 py-1.5 text-sm">
          {colores.map((c) => (
            <button
              key={c.valor}
              type="button"
              aria-label={`Subrayar en ${c.nombre.toLowerCase()}`}
              className="h-5 w-5 rounded-full border border-white/40"
              style={{ backgroundColor: c.valor }}
              onClick={() => alSubrayar(c.valor)}
            />
          ))}
          <span className="mx-1 h-4 w-px bg-white/30" />
          <button type="button" className="px-2 py-0.5 hover:underline" onClick={() => setEscribiendo(true)}>Nota</button>
          <button type="button" className="px-2 py-0.5 hover:underline" onClick={alCopiar}>Copiar</button>
          <button type="button" aria-label="Cerrar" className="px-1.5 py-0.5 opacity-70" onClick={alCerrar}>✕</button>
        </div>
      )}
    </div>
  );
}
