// RF-17.4 Ejemplares (cada copia física con su código de barras)
// RF-17.5 Incidencias (daños, humedad, pérdidas… de un ejemplar)
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NuevoEjemplar, ReportarIncidencia, TIPOS_INCIDENCIA, type EstadoIncidencia } from '@muchotexto/shared';
import {
  useAgregarEjemplar,
  useCambiarEstadoEjemplar,
  useCambiarEstadoIncidencia,
  useEjemplares,
  useIncidencias,
  useOpcionesInventario,
  useReportarIncidencia,
} from '../../api/inventario';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { dinero, fecha } from '../../ui/formato';

const selector = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm';
const botonClaro = 'rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm';
const tonoEstado = (estado: string) => (estado === 'Disponible' ? 'exito' : ['Dañado', 'Perdido', 'Descartado'].includes(estado) ? 'aviso' : 'info');

export function Ejemplares({ libroId }: { libroId: number }) {
  const opciones = useOpcionesInventario();
  const ejemplares = useEjemplares(libroId);
  const cambiar = useCambiarEstadoEjemplar();
  const agregar = useAgregarEjemplar(libroId);
  const [abierto, setAbierto] = useState(false);
  const [exito, setExito] = useState<string | null>(null);

  const form = useForm<NuevoEjemplar>({ resolver: zodResolver(NuevoEjemplar) });
  const e = form.formState.errors;
  const enviar = form.handleSubmit((datos) =>
    agregar.mutate(datos, {
      onSuccess: () => {
        setExito(`Ejemplar ${datos.codigo_barras} agregado. Se sumó 1 unidad al stock de esta sucursal.`);
        setAbierto(false);
        form.reset();
      },
    }),
  );

  return (
    <div className="space-y-3">
      {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
      {ejemplares.isPending && <Cargando tipo="libro" />}
      {ejemplares.isError && <Mensaje tipo="error">{ejemplares.error.message}</Mensaje>}
      {ejemplares.data?.length === 0 && <p className="text-sm text-stone-500">Este libro no tiene ejemplares registrados.</p>}
      {!!ejemplares.data?.length && (
        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
          {ejemplares.data.map((x) => (
            <li key={x.ejemplar_id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
              <div className="min-w-0">
                <p className="font-mono font-medium">{x.codigo_barras}</p>
                <p className="text-xs text-stone-500">
                  {x.sucursal}
                  {x.ubicacion && ` · ${x.ubicacion}`}
                  {x.fecha_adquisicion && ` · desde ${fecha(x.fecha_adquisicion)}`}
                  {x.precio_adquisicion !== null && ` · costó ${dinero(x.precio_adquisicion)}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Etiqueta tono={tonoEstado(x.estado)}>{x.estado}</Etiqueta>
                <select
                  aria-label={`Cambiar estado del ejemplar ${x.codigo_barras}`}
                  className="rounded-xl border border-stone-300 bg-white px-2 py-1 text-xs"
                  value={x.estado_ejemplar_id}
                  disabled={cambiar.isPending}
                  onChange={(ev) => cambiar.mutate({ ejemplar_id: x.ejemplar_id, estado_ejemplar_id: Number(ev.target.value) })}
                >
                  {opciones.data?.estados_ejemplar.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </div>
            </li>
          ))}
        </ul>
      )}
      {cambiar.isError && <Mensaje tipo="error">{cambiar.error.message}</Mensaje>}

      {!abierto ? (
        <button type="button" className={botonClaro} onClick={() => { setExito(null); agregar.reset(); setAbierto(true); }}>
          + Agregar ejemplar
        </button>
      ) : (
        <form onSubmit={enviar} noValidate className="space-y-3 rounded-xl border border-stone-200 p-3">
          <p className="text-sm font-medium">Nuevo ejemplar en {opciones.data?.sucursal.nombre}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo etiqueta="Código de barras" inputMode="numeric" maxLength={40} placeholder="7500000000099" error={e.codigo_barras?.message} {...form.register('codigo_barras')} />
            <Campo etiqueta="Ubicación (opcional)" maxLength={40} list="ubicaciones-sucursal" placeholder={opciones.data?.ubicaciones[0]?.nombre ?? 'EST-01 · C-01'} error={e.ubicacion?.message} {...form.register('ubicacion', { setValueAs: (v: string) => v?.trim() || undefined })} />
            <Campo etiqueta="Costo (opcional)" type="number" min={0} step="0.01" inputMode="decimal" error={e.precio_adquisicion?.message} {...form.register('precio_adquisicion', { setValueAs: (v: string) => (v === '' ? undefined : Number(v)) })} />
          </div>
          <datalist id="ubicaciones-sucursal">
            {opciones.data?.ubicaciones.map((u) => <option key={u.id} value={u.nombre} />)}
          </datalist>
          {agregar.isError && <Mensaje tipo="error">{agregar.error.message}</Mensaje>}
          <div className="flex gap-2">
            <Boton type="submit" disabled={agregar.isPending}>{agregar.isPending ? 'Agregando…' : 'Agregar'}</Boton>
            <button type="button" className={botonClaro} onClick={() => setAbierto(false)}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}

const tonoIncidencia: Record<EstadoIncidencia, 'aviso' | 'info' | 'exito'> = { ABIERTA: 'aviso', 'EN PROCESO': 'info', RESUELTA: 'exito' };

export function Incidencias({ libroId }: { libroId: number }) {
  const ejemplares = useEjemplares(libroId);
  const incidencias = useIncidencias(libroId);
  const reportar = useReportarIncidencia();
  const cambiar = useCambiarEstadoIncidencia();
  const [abierto, setAbierto] = useState(false);
  const [exito, setExito] = useState<string | null>(null);

  const form = useForm<ReportarIncidencia>({ resolver: zodResolver(ReportarIncidencia) });
  const e = form.formState.errors;
  const enviar = form.handleSubmit((datos) =>
    reportar.mutate(datos, {
      onSuccess: (id) => {
        setExito(`Incidencia #${id} reportada.`);
        setAbierto(false);
        form.reset();
      },
    }),
  );

  if (ejemplares.data?.length === 0) return <Mensaje>Las incidencias se reportan sobre un ejemplar, y este libro todavía no tiene ninguno.</Mensaje>;

  return (
    <div className="space-y-3">
      {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
      {incidencias.isPending && <Cargando tipo="libro" />}
      {incidencias.isError && <Mensaje tipo="error">{incidencias.error.message}</Mensaje>}
      {incidencias.data?.length === 0 && <Vacio emoji="✨">Todos los ejemplares están sanos. Ni una página doblada.</Vacio>}
      {!!incidencias.data?.length && (
        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
          {incidencias.data.map((i) => (
            <li key={i.incidencia_id} className="space-y-1 px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{i.tipo_incidencia} · <span className="font-mono">{i.codigo_barras}</span></span>
                <Etiqueta tono={tonoIncidencia[i.estado]}>{i.estado}</Etiqueta>
              </div>
              <p className="text-stone-700">{i.descripcion}</p>
              <p className="text-xs text-stone-500">
                Reportada el {fecha(i.fecha_reporte)} por {i.empleado}
                {i.fecha_resolucion && ` · resuelta el ${fecha(i.fecha_resolucion)}`}
              </p>
              {i.estado !== 'RESUELTA' && (
                <div className="flex gap-2 pt-1">
                  {i.estado === 'ABIERTA' && (
                    <button type="button" className={botonClaro} disabled={cambiar.isPending} onClick={() => cambiar.mutate({ incidencia_id: i.incidencia_id, estado: 'EN PROCESO' })}>
                      Atender
                    </button>
                  )}
                  <button type="button" className={botonClaro} disabled={cambiar.isPending} onClick={() => cambiar.mutate({ incidencia_id: i.incidencia_id, estado: 'RESUELTA' })}>
                    Marcar resuelta
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {cambiar.isError && <Mensaje tipo="error">{cambiar.error.message}</Mensaje>}

      {!abierto ? (
        <button type="button" className={botonClaro} onClick={() => { setExito(null); reportar.reset(); setAbierto(true); }}>
          + Reportar incidencia
        </button>
      ) : (
        <form onSubmit={enviar} noValidate className="space-y-3 rounded-xl border border-stone-200 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-sm font-medium">Ejemplar</span>
              <select className={selector} {...form.register('ejemplar_id', { setValueAs: (v: string) => Number(v) || undefined })}>
                <option value="">Elige uno…</option>
                {ejemplares.data?.map((x) => <option key={x.ejemplar_id} value={x.ejemplar_id}>{x.codigo_barras} · {x.estado}</option>)}
              </select>
              {e.ejemplar_id && <span className="text-sm text-red-700">{e.ejemplar_id.message}</span>}
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">Tipo</span>
              <select className={selector} {...form.register('tipo_incidencia', { setValueAs: (v: string) => v || undefined })}>
                <option value="">Elige uno…</option>
                {TIPOS_INCIDENCIA.map((t) => <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>)}
              </select>
              {e.tipo_incidencia && <span className="text-sm text-red-700">{e.tipo_incidencia.message}</span>}
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm font-medium">¿Qué pasó?</span>
              <textarea rows={2} maxLength={250} className={selector} placeholder="Ej. Tiene la portada rota." {...form.register('descripcion')} />
              {e.descripcion && <span className="text-sm text-red-700">{e.descripcion.message}</span>}
            </label>
          </div>
          {reportar.isError && <Mensaje tipo="error">{reportar.error.message}</Mensaje>}
          <div className="flex gap-2">
            <Boton type="submit" disabled={reportar.isPending}>{reportar.isPending ? 'Reportando…' : 'Reportar'}</Boton>
            <button type="button" className={botonClaro} onClick={() => setAbierto(false)}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
