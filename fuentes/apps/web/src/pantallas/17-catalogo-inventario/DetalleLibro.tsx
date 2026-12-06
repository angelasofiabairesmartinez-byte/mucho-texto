// Ficha del libro elegido: datos (RF-17.2), stock por sucursal (RF-17.3),
// ejemplares (RF-17.4), incidencias (RF-17.5) y movimientos (RF-17.6).
import { useState } from 'react';
import type { LibroDetalle } from '@muchotexto/shared';
import { useEliminarLibro, useLibroDetalle } from '../../api/inventario';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero } from '../../ui/formato';
import { Ejemplares, Incidencias } from './Ejemplares';
import { Movimientos, Stock } from './Existencias';
import { FormularioLibro } from './FormularioLibro';

const pestanas = [
  { id: 'datos', texto: 'Datos' },
  { id: 'stock', texto: 'Stock' },
  { id: 'ejemplares', texto: 'Ejemplares' },
  { id: 'incidencias', texto: 'Incidencias' },
  { id: 'movimientos', texto: 'Movimientos' },
] as const;

type Props = { id: number; alEliminar: (mensaje: string) => void };

export function DetalleLibro({ id, alEliminar }: Props) {
  const libro = useLibroDetalle(id);
  const eliminar = useEliminarLibro();
  const [activa, setActiva] = useState<(typeof pestanas)[number]['id']>('stock');
  const [editando, setEditando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [exito, setExito] = useState<string | null>(null);

  if (libro.isPending) return <Cargando tipo="libro" />;
  if (libro.isError) return <Mensaje tipo="error">{libro.error.message}</Mensaje>;
  const l = libro.data;

  if (editando) {
    return (
      <FormularioLibro
        libro={l}
        alTerminar={(r) => {
          setEditando(false);
          setExito(r?.mensaje ?? null);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
      <Tarjeta
        titulo={l.titulo}
        accion={<button type="button" className="text-sm underline" onClick={() => { setExito(null); setEditando(true); }}>Editar</button>}
      >
        <div className="space-y-3">
          <p className="text-sm text-stone-600">Libro #{l.libro_id} · {l.autores} · {l.categoria}</p>

          <div role="tablist" aria-label="Información del libro" className="flex flex-wrap gap-1 rounded-xl border border-stone-300 bg-white p-1">
            {pestanas.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={activa === p.id}
                onClick={() => setActiva(p.id)}
                className={`rounded px-3 py-1.5 text-sm ${activa === p.id ? 'bg-boton text-boton-texto' : 'text-stone-700'}`}
              >
                {p.texto}
              </button>
            ))}
          </div>

          {activa === 'datos' && <Datos l={l} />}
          {activa === 'stock' && <Stock l={l} />}
          {activa === 'ejemplares' && <Ejemplares libroId={l.libro_id} />}
          {activa === 'incidencias' && <Incidencias libroId={l.libro_id} />}
          {activa === 'movimientos' && <Movimientos l={l} />}
        </div>
      </Tarjeta>

      {/* RF-17.2 Eliminación: pide confirmar; no deja borrar si quedan existencias o ejemplares */}
      <Tarjeta>
        {!confirmar ? (
          <button type="button" className="text-sm text-red-700 underline" onClick={() => { eliminar.reset(); setConfirmar(true); }}>
            Eliminar libro
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm">
              ¿Eliminar <strong>{l.titulo}</strong> del catálogo? Ya no aparecerá para vender ni prestar. Su historial se conserva.
            </p>
            <div className="flex gap-2">
              <Boton
                type="button"
                variante="confirmarPeligro"
                disabled={eliminar.isPending}
                onClick={() => eliminar.mutate(l.libro_id, { onSuccess: () => alEliminar(`"${l.titulo}" se eliminó del catálogo.`) })}
              >
                {eliminar.isPending ? 'Eliminando…' : 'Sí, eliminar'}
              </Boton>
              <button type="button" className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm" onClick={() => setConfirmar(false)}>
                No, volver
              </button>
            </div>
            {eliminar.isError && <Mensaje tipo="error">{eliminar.error.message}</Mensaje>}
          </div>
        )}
      </Tarjeta>
    </div>
  );
}

function Datos({ l }: { l: LibroDetalle }) {
  const filas: [string, string][] = [
    ['ISBN', l.isbn ?? 'Sin ISBN'],
    ['Edición', [l.numero_edicion, l.anio_publicacion].filter(Boolean).join(' · ') || 'Sin indicar'],
    ['Editorial', l.editorial],
    ['Idioma', l.idioma],
    ['Formato', l.formato],
    ['Precio de venta', l.precio_venta === undefined ? 'Sin precio (no se puede vender)' : dinero(l.precio_venta)],
    ['Biblioteca digital', l.permite_digital ? 'Sí' : 'No, solo físico'],
  ];
  return (
    <div className="space-y-2">
      <dl className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
        {filas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 px-3 py-2">
            <dt className="text-stone-500">{k}</dt>
            <dd className="truncate text-right">{v}</dd>
          </div>
        ))}
      </dl>
      {l.descripcion && <p className="text-sm text-stone-600">{l.descripcion}</p>}
    </div>
  );
}
