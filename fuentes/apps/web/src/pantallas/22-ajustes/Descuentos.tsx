// RF-22.2 Descuentos (dbo.descuento): agregar, editar, activar o desactivar.
// No se borran: las facturas viejas los usan; se desactivan.
import { useState } from 'react';
import { FilaDescuento, TIPOS_DESCUENTO, type FilaCatalogo, type FilaTipoCliente } from '@muchotexto/shared';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';
import { EtiquetaMarca, ErrorCampo, bordeMarca, entrada, erroresDe, marcaDe, nulo, numero } from './comun';

type Props = {
  filas: FilaDescuento[];
  original: FilaDescuento[];
  tiposCliente: FilaTipoCliente[];
  categorias: FilaCatalogo[];
  cambiar: (filas: FilaDescuento[]) => void;
};

const hoy = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local

export function Descuentos({ filas, original, tiposCliente, categorias, cambiar }: Props) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [verInactivos, setVerInactivos] = useState(false);
  const poner = (id: number | null, parte: Partial<FilaDescuento>) => cambiar(filas.map((f) => (f.id === id ? { ...f, ...parte } : f)));

  function nuevo() {
    const id = Math.min(0, ...filas.map((f) => f.id ?? 0)) - 1; // id negativo = nuevo, sin guardar
    cambiar([{ id, nombre: '', descripcion: null, tipo_descuento: 'PORCENTAJE', valor: 10, fecha_inicio: hoy(), fecha_fin: null, estado: 1, tipo_cliente_id: null, categoria_id: null }, ...filas]);
    setAbierta(id);
  }

  const visibles = filas.filter((f) => verInactivos || f.estado === 1 || marcaDe(f, original) !== null);
  const inactivos = filas.filter((f) => f.estado === 0).length;
  const valorTexto = (f: FilaDescuento) => (f.tipo_descuento === 'PORCENTAJE' ? `${f.valor}%` : dinero(f.valor));
  const aQuien = (f: FilaDescuento) =>
    [
      f.tipo_cliente_id ? tiposCliente.find((t) => t.id === f.tipo_cliente_id)?.nombre : 'Todo cliente',
      f.categoria_id ? `libros de ${categorias.find((c) => c.id === f.categoria_id)?.nombre}` : 'todo libro',
    ].join(' · ');

  return (
    <Tarjeta titulo={`Descuentos (${filas.length})`} accion={<Boton type="button" onClick={nuevo}>+ Nuevo descuento</Boton>}>
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={verInactivos} onChange={(e) => setVerInactivos(e.target.checked)} />
        Mostrar también los inactivos ({inactivos})
      </label>
      <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
        {visibles.map((f) => {
          const marca = marcaDe(f, original);
          const e = marca ? erroresDe(FilaDescuento, f) : {};
          const conError = Object.keys(e).length > 0;
          const abierto = abierta === f.id || conError;
          return (
            <li key={f.id} className={`${bordeMarca(marca)} ${conError ? 'bg-red-50/50' : ''}`}>
              <button type="button" onClick={() => setAbierta(abierto ? null : f.id)} aria-expanded={abierto} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-stone-50">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`font-medium ${f.estado ? '' : 'text-stone-400'}`}>{f.nombre || 'Descuento sin nombre'}</p>
                    <EtiquetaMarca marca={marca} />
                  </div>
                  <p className="truncate text-xs text-stone-500">
                    {aQuien(f)} · desde {fecha(f.fecha_inicio)}{f.fecha_fin ? ` hasta ${fecha(f.fecha_fin)}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-semibold">{valorTexto(f)}</span>
                  <Etiqueta tono={f.estado ? 'exito' : 'neutro'}>{f.estado ? 'Activo' : 'Inactivo'}</Etiqueta>
                </div>
              </button>

              {abierto && (
                <div className="grid gap-3 border-t border-stone-100 px-3 py-3 sm:grid-cols-2">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-sm font-medium">Nombre</span>
                    <input className={entrada} value={f.nombre} maxLength={80} aria-invalid={!!e.nombre} onChange={(ev) => poner(f.id, { nombre: ev.target.value })} />
                    <ErrorCampo>{e.nombre}</ErrorCampo>
                  </label>
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-sm font-medium">Descripción (opcional)</span>
                    <input className={entrada} value={f.descripcion ?? ''} maxLength={250} onChange={(ev) => poner(f.id, { descripcion: nulo(ev.target.value) })} />
                    <ErrorCampo>{e.descripcion}</ErrorCampo>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Tipo</span>
                    <select className={entrada} value={f.tipo_descuento} onChange={(ev) => poner(f.id, { tipo_descuento: ev.target.value as FilaDescuento['tipo_descuento'] })}>
                      {Object.entries(TIPOS_DESCUENTO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">{f.tipo_descuento === 'PORCENTAJE' ? 'Porcentaje (%)' : 'Monto (L)'}</span>
                    <input type="number" min={0} step="0.01" className={entrada} aria-invalid={!!e.valor} value={Number.isNaN(f.valor) ? '' : f.valor} onChange={(ev) => poner(f.id, { valor: numero(ev.target.value) })} />
                    <ErrorCampo>{e.valor}</ErrorCampo>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Para qué clientes</span>
                    <select className={entrada} value={f.tipo_cliente_id ?? ''} onChange={(ev) => poner(f.id, { tipo_cliente_id: Number(ev.target.value) || null })}>
                      <option value="">Cualquier tipo de cliente</option>
                      {tiposCliente.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Para qué libros</span>
                    <select className={entrada} value={f.categoria_id ?? ''} onChange={(ev) => poner(f.id, { categoria_id: Number(ev.target.value) || null })}>
                      <option value="">Cualquier categoría</option>
                      {categorias.map((c) => <option key={c.id} value={c.id!}>{c.nombre}</option>)}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Empieza</span>
                    <input type="date" className={entrada} aria-invalid={!!e.fecha_inicio} value={f.fecha_inicio} onChange={(ev) => poner(f.id, { fecha_inicio: ev.target.value })} />
                    <ErrorCampo>{e.fecha_inicio}</ErrorCampo>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-medium">Termina (vacío = sin fecha)</span>
                    <input type="date" className={entrada} aria-invalid={!!e.fecha_fin} value={f.fecha_fin ?? ''} onChange={(ev) => poner(f.id, { fecha_fin: ev.target.value || null })} />
                    <ErrorCampo>{e.fecha_fin}</ErrorCampo>
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={f.estado === 1} onChange={(ev) => poner(f.id, { estado: ev.target.checked ? 1 : 0 })} />
                      Activo (se puede aplicar en caja y en compras en línea)
                    </label>
                    {marca === 'nueva' && (
                      <button type="button" className="text-sm text-red-700 underline" onClick={() => cambiar(filas.filter((x) => x.id !== f.id))}>Quitar</button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Tarjeta>
  );
}
