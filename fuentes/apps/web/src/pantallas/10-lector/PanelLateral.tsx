// RF-10.3 Índice de capítulos · RF-10.7 Panel de notas.
// En escritorio queda fijo al lado del texto; en móvil se abre como cajón.
import type { Lectura } from '@muchotexto/shared';

const tipoNota = { S: 'Subrayado', N: 'Nota', M: 'Marcador' } as const;

type Props = {
  lectura: Lectura;
  paginaActual: number;
  abierto: boolean;
  noche: boolean;
  alIr: (pagina: number) => void;
  alBorrar: (notaId: number) => void;
  alCerrar: () => void;
};

export function PanelLateral({ lectura, paginaActual, abierto, noche, alIr, alBorrar, alCerrar }: Props) {
  const actual = [...lectura.capitulos].reverse().find((c) => c.posicion_inicio <= paginaActual);
  const notas = [...lectura.notas].sort((a, b) => a.posicion - b.posicion);
  const borde = noche ? 'border-[#3d3129] bg-[#17120f]' : 'border-[#eadbc6] bg-[#fffdf8] text-[#1a1d24]';

  return (
    <>
      {abierto && <button type="button" aria-label="Cerrar panel" className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={alCerrar} />}
      <aside
        className={`${abierto ? 'fixed inset-y-0 right-0 z-30 block w-80 max-w-[85vw] overflow-y-auto shadow-xl' : 'hidden'} border-l p-4 text-sm lg:static lg:block lg:w-72 lg:shadow-none ${borde}`}
        aria-label="Capítulos y notas"
      >
        <h2 className="mb-2 font-semibold">Capítulos</h2>
        <ol className="space-y-0.5">
          {lectura.capitulos.map((c) => (
            <li key={c.numero}>
              <button
                type="button"
                onClick={() => alIr(c.posicion_inicio)}
                className={`w-full rounded px-2 py-1 text-left ${c.numero === actual?.numero ? 'font-semibold text-amber-600' : 'hover:underline'}`}
              >
                {c.numero}. {c.titulo}
              </button>
            </li>
          ))}
        </ol>

        <h2 className="mt-5 mb-2 font-semibold">Mis notas</h2>
        {notas.length === 0 ? (
          <p className="opacity-60">Selecciona texto para subrayar o escribir una nota.</p>
        ) : (
          <ul className="space-y-2">
            {notas.map((n) => (
              <li key={n.nota_id} className="rounded-xl border-l-4 py-1 pl-2" style={{ borderColor: n.color ?? '#D6D3D1' }}>
                <button type="button" className="block w-full text-left" onClick={() => alIr(n.posicion)}>
                  {n.texto_seleccionado && <span className="line-clamp-2 italic">«{n.texto_seleccionado}»</span>}
                  {n.nota && <span className="block">{n.nota}</span>}
                  <span className="block text-xs opacity-60">Pág. {n.posicion} · {tipoNota[n.tipo]}</span>
                </button>
                <button type="button" className="text-xs text-red-600 underline" onClick={() => alBorrar(n.nota_id)}>Borrar</button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
