// Pantalla 22 · Ajustes (Bloque 4)
// RF-22.1 Límites por tipo de cliente · RF-22.2 Descuentos · RF-22.3 Impuestos
// RF-22.4 Catálogos · RF-22.5 Sucursales · RF-22.6 Guardar cambios
// Todo se edita en un BORRADOR (como un documento sin guardar): nada cambia en la
// base de datos hasta pulsar "Guardar cambios", que manda todo junto.
// MOCK por ahora: ver src/api/ajustes.ts (cada hook dice cómo conectarlo).
import { useEffect, useState } from 'react';
import {
  CATALOGOS,
  FilaCatalogo,
  FilaDescuento,
  FilaImpuesto,
  FilaSucursal,
  FilaTipoCliente,
  type Ajustes,
  type Catalogo,
  type GuardarAjustes,
} from '@muchotexto/shared';
import type { ZodType } from 'zod';
import { useAjustes, useGuardarAjustes } from '../../api/ajustes';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Catalogos } from './Catalogos';
import { Descuentos } from './Descuentos';
import { Impuestos } from './Impuestos';
import { Limites } from './Limites';
import { Sucursales } from './Sucursales';
import { erroresDe, marcaDe } from './comun';

const secciones = [
  { id: 'limites', texto: 'Límites' },
  { id: 'descuentos', texto: 'Descuentos' },
  { id: 'impuestos', texto: 'Impuestos' },
  { id: 'catalogos', texto: 'Catálogos' },
  { id: 'sucursales', texto: 'Sucursales' },
] as const;
type Seccion = (typeof secciones)[number]['id'];

// Filas nuevas o cambiadas de una lista (las nuevas van con id null)
function cambiadas<T extends { id: number | null }>(borrador: T[], original: T[]): T[] {
  return borrador.filter((f) => marcaDe(f, original) !== null).map((f) => (f.id !== null && f.id < 0 ? { ...f, id: null } : f));
}

function cambiosDe(b: Ajustes, o: Ajustes): GuardarAjustes {
  return {
    tipos_cliente: cambiadas(b.tipos_cliente, o.tipos_cliente),
    descuentos: cambiadas(b.descuentos, o.descuentos),
    impuestos: cambiadas(b.impuestos, o.impuestos),
    catalogos: (Object.keys(CATALOGOS) as Catalogo[]).flatMap((c) => cambiadas(b.catalogos[c], o.catalogos[c]).map((f) => ({ ...f, catalogo: c }))),
    sucursales: cambiadas(b.sucursales, o.sucursales),
  };
}

const esquemas: Record<Exclude<keyof GuardarAjustes, 'catalogos'>, ZodType> = {
  tipos_cliente: FilaTipoCliente,
  descuentos: FilaDescuento,
  impuestos: FilaImpuesto,
  sucursales: FilaSucursal,
};
// Nombres repetidos (igual que los UNIQUE de las tablas, sin importar mayúsculas ni tildes)
const clave = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
const repetida = (f: { id: number | null; nombre: string }, lista: { id: number | null; nombre: string }[]) =>
  lista.some((x) => x.id !== f.id && clave(x.nombre) === clave(f.nombre));

function contarErrores(c: GuardarAjustes, b: Ajustes, o: Ajustes) {
  let n = 0;
  // Los repetidos se buscan en el borrador (ahí las filas nuevas todavía tienen su id negativo)
  n += b.sucursales.filter((f) => marcaDe(f, o.sucursales) && repetida(f, b.sucursales)).length;
  for (const cat of Object.keys(CATALOGOS) as Catalogo[]) n += b.catalogos[cat].filter((f) => marcaDe(f, o.catalogos[cat]) && repetida(f, b.catalogos[cat])).length;
  for (const k of Object.keys(esquemas) as (keyof typeof esquemas)[]) n += c[k].filter((f) => Object.keys(erroresDe(esquemas[k], f)).length).length;
  n += c.catalogos.filter((f) => Object.keys(erroresDe(FilaCatalogo, f)).length || f.nombre.trim().length > CATALOGOS[f.catalogo].max).length;
  return n;
}

export function AjustesPantalla() {
  const ajustes = useAjustes();
  const guardar = useGuardarAjustes();
  const [activa, setActiva] = useState<Seccion>('limites');
  const [borrador, setBorrador] = useState<Ajustes | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const original = ajustes.data;
  const b = borrador ?? original;
  const cambios = b && original ? cambiosDe(b, original) : null;
  const porSeccion: Record<Seccion, number> = {
    limites: cambios?.tipos_cliente.length ?? 0,
    descuentos: cambios?.descuentos.length ?? 0,
    impuestos: cambios?.impuestos.length ?? 0,
    catalogos: cambios?.catalogos.length ?? 0,
    sucursales: cambios?.sucursales.length ?? 0,
  };
  const total = Object.values(porSeccion).reduce((s, n) => s + n, 0);
  const errores = cambios && b && original ? contarErrores(cambios, b, original) : 0;

  // Aviso del navegador si se intenta cerrar o recargar con cambios sin guardar
  useEffect(() => {
    if (!total) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [total]);

  if (ajustes.isPending) return <Mensaje>Cargando…</Mensaje>;
  if (ajustes.isError) return <Mensaje tipo="error">{ajustes.error.message}</Mensaje>;
  const o = ajustes.data;
  const a = b!;

  // Cada sección cambia solo su parte del borrador
  const editar = (cambio: (actual: Ajustes) => Ajustes) => {
    setExito(null);
    guardar.reset();
    setBorrador((actual) => cambio(actual ?? o));
  };

  function guardarTodo() {
    if (!cambios) return;
    guardar.mutate(cambios, {
      onSuccess: (r) => {
        setBorrador(null); // el borrador vuelve a ser igual a lo guardado
        setExito(`Se ${r.cambios === 1 ? 'guardó 1 cambio' : `guardaron ${r.cambios} cambios`}. Quedaron anotados en la bitácora.`);
      },
    });
  }

  return (
    <div className="max-w-5xl space-y-6 pb-4">
      <header className="space-y-3">
        <h1 className="text-xl font-semibold">Ajustes</h1>
        <div role="tablist" aria-label="Sección" className="flex w-full overflow-x-auto rounded-md border border-stone-300 bg-white p-1 sm:inline-flex sm:w-auto">
          {secciones.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={activa === s.id}
              onClick={() => setActiva(s.id)}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-3 py-1.5 text-sm ${activa === s.id ? 'bg-stone-900 text-white' : 'text-stone-700'}`}
            >
              {s.texto}
              {/* Puntito con cuántos cambios sin guardar tiene la sección */}
              {porSeccion[s.id] > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-stone-900">{porSeccion[s.id]}</span>}
            </button>
          ))}
        </div>
      </header>

      {exito && <Mensaje tipo="exito">{exito}</Mensaje>}

      {activa === 'limites' && (
        <Limites filas={a.tipos_cliente} original={o.tipos_cliente} reglas={o.reglas} cambiar={(filas) => editar((x) => ({ ...x, tipos_cliente: filas }))} />
      )}
      {activa === 'descuentos' && (
        <Descuentos
          filas={a.descuentos}
          original={o.descuentos}
          tiposCliente={a.tipos_cliente}
          categorias={a.catalogos.categoria}
          cambiar={(filas) => editar((x) => ({ ...x, descuentos: filas }))}
        />
      )}
      {activa === 'impuestos' && <Impuestos filas={a.impuestos} original={o.impuestos} cambiar={(filas) => editar((x) => ({ ...x, impuestos: filas }))} />}
      {activa === 'catalogos' && (
        <Catalogos
          catalogos={a.catalogos}
          original={o.catalogos}
          cambiar={(catalogo, filas) => editar((x) => ({ ...x, catalogos: { ...x.catalogos, [catalogo]: filas } }))}
        />
      )}
      {activa === 'sucursales' && <Sucursales filas={a.sucursales} original={o.sucursales} cambiar={(filas) => editar((x) => ({ ...x, sucursales: filas }))} />}

      {/* RF-22.6 Barra fija abajo mientras haya cambios sin guardar */}
      {total > 0 && (
        <div className="sticky bottom-0 z-10 -mx-1 rounded-lg border border-stone-300 bg-white p-3 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <p className="font-medium">{total === 1 ? '1 cambio sin guardar' : `${total} cambios sin guardar`}</p>
              {errores > 0 ? (
                <p className="text-red-700">Corrige {errores === 1 ? 'la fila marcada en rojo' : `las ${errores} filas marcadas en rojo`} para poder guardar.</p>
              ) : (
                <p className="text-stone-500">Se guardan todos juntos: si uno falla, no se guarda ninguno.</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button type="button" className="text-sm underline" disabled={guardar.isPending} onClick={() => { setBorrador(null); guardar.reset(); }}>
                Descartar
              </button>
              <Boton type="button" disabled={errores > 0 || guardar.isPending} onClick={guardarTodo}>
                {guardar.isPending ? 'Guardando…' : 'Guardar cambios'}
              </Boton>
            </div>
          </div>
          {guardar.isError && <div className="mt-2"><Mensaje tipo="error">{guardar.error.message}</Mensaje></div>}
        </div>
      )}
    </div>
  );
}
