// RF-21.1 Listar cuentas (búsqueda y filtros) y panel de la cuenta elegida
// o de una cuenta nueva (RF-21.2).
import { useEffect, useRef, useState } from 'react';
import { TIPOS_CUENTA, type FiltrosCuentas, type OpcionesUsuarios, type TipoCuenta } from '@muchotexto/shared';
import { useCuentas } from '../../api/usuariosBitacora';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { DetalleCuenta } from './DetalleCuenta';
import { NuevaCuenta } from './NuevaCuenta';
import type { Salto } from './Pantalla';

const sinFiltros: FiltrosCuentas = { texto: '', rol_id: null, estado: null, tipo: null };
const selector = 'rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm';

type Props = {
  opciones: OpcionesUsuarios;
  abrir: Salto<number>; // usuario_id a abrir (viene de la pestaña Empleados)
  crearPara: Salto<number>; // empleado_id al que se le crea la cuenta (viene de Empleados)
  verBitacora: (nombreUsuario: string) => void;
};

export function Cuentas({ opciones, abrir, crearPara, verBitacora }: Props) {
  const [filtros, setFiltros] = useState(sinFiltros);
  const [elegida, setElegida] = useState<number | null>(null);
  const [nueva, setNueva] = useState<{ empleadoId?: number; vez: number } | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const cuentas = useCuentas(filtros);
  const hayFiltros = JSON.stringify(filtros) !== JSON.stringify(sinFiltros);
  const cambiar = (parte: Partial<FiltrosCuentas>) => setFiltros((f) => ({ ...f, ...parte }));

  // En el teléfono el panel queda abajo de la lista: se baja hasta él al abrir algo
  const panel = useRef<HTMLDivElement>(null);
  const bajar = () => {
    if (window.innerWidth < 1024) setTimeout(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  function verCuenta(id: number) {
    setNueva(null);
    setExito(null);
    setElegida(id);
    bajar();
  }
  function nuevaCuenta(empleadoId?: number) {
    setElegida(null);
    setExito(null);
    setNueva((n) => ({ empleadoId, vez: (n?.vez ?? 0) + 1 }));
    bajar();
  }

  // Saltos que llegan desde la pestaña Empleados
  useEffect(() => {
    if (abrir) verCuenta(abrir.valor);
  }, [abrir?.vez]);
  useEffect(() => {
    if (crearPara) nuevaCuenta(crearPara.valor);
  }, [crearPara?.vez]);

  const total = cuentas.data?.length ?? 0;
  const inactivas = cuentas.data?.filter((c) => c.estado === 0).length ?? 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <div className="space-y-4">
        <Tarjeta titulo="Buscar cuenta" accion={<Boton type="button" onClick={() => nuevaCuenta()}>+ Nueva cuenta</Boton>}>
          <div className="space-y-3">
            <input
              type="search"
              aria-label="Buscar cuenta"
              value={filtros.texto}
              onChange={(e) => cambiar({ texto: e.target.value })}
              placeholder="Usuario, nombre, correo o código (EMP-010)"
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <select aria-label="Rol" className={`${selector} col-span-2 sm:col-span-1`} value={filtros.rol_id ?? ''} onChange={(e) => cambiar({ rol_id: Number(e.target.value) || null })}>
                <option value="">Todos los roles</option>
                {opciones.roles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
              <select aria-label="Tipo de cuenta" className={selector} value={filtros.tipo ?? ''} onChange={(e) => cambiar({ tipo: (e.target.value || null) as TipoCuenta | null })}>
                <option value="">Todo tipo</option>
                {Object.entries(TIPOS_CUENTA).map(([k, v]) => <option key={k} value={k}>{v}s</option>)}
              </select>
              <select aria-label="Estado" className={selector} value={filtros.estado ?? ''} onChange={(e) => cambiar({ estado: e.target.value === '' ? null : (Number(e.target.value) as 0 | 1) })}>
                <option value="">Activas e inactivas</option>
                <option value="1">Activas</option>
                <option value="0">Inactivas</option>
              </select>
            </div>
          </div>
        </Tarjeta>

        <Tarjeta
          titulo={cuentas.data ? `${total} ${total === 1 ? 'cuenta' : 'cuentas'}${inactivas ? ` · ${inactivas} inactiva${inactivas > 1 ? 's' : ''}` : ''}` : 'Cuentas'}
          accion={hayFiltros && <button type="button" className="text-sm underline" onClick={() => setFiltros(sinFiltros)}>Quitar filtros</button>}
        >
          {cuentas.isPending && <Cargando />}
          {cuentas.isError && <Mensaje tipo="error">{cuentas.error.message}</Mensaje>}
          {cuentas.data?.length === 0 && <p className="text-sm text-stone-500">Ninguna cuenta coincide con la búsqueda.</p>}
          {!!cuentas.data?.length && (
            <ul className="max-h-[32rem] divide-y divide-stone-100 overflow-y-auto rounded-xl border border-stone-200">
              {cuentas.data.map((c) => (
                <li key={c.usuario_id}>
                  <button
                    type="button"
                    onClick={() => verCuenta(c.usuario_id)}
                    aria-current={elegida === c.usuario_id}
                    className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${elegida === c.usuario_id ? 'bg-stone-100' : 'hover:bg-stone-50'}`}
                  >
                    <div className="min-w-0">
                      <p className={`truncate font-medium ${c.estado === 0 ? 'text-stone-400 line-through' : ''}`}>{c.nombre_usuario}</p>
                      <p className="truncate text-xs text-stone-500">{c.nombre_completo}{c.codigo_empleado ? ` · ${c.codigo_empleado}` : ''}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Etiqueta tono={c.tipo === 'CLIENTE' ? 'neutro' : 'info'}>{c.rol}</Etiqueta>
                      {c.estado === 0 && <span className="text-xs font-medium text-red-700">Inactiva</span>}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      {/* Panel de la derecha (abajo en el teléfono) */}
      <div ref={panel} className="scroll-mt-4 space-y-4">
        {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
        {nueva ? (
          <NuevaCuenta
            key={nueva.vez}
            opciones={opciones}
            empleadoInicial={nueva.empleadoId}
            alTerminar={(creada) => {
              setNueva(null);
              if (creada) setElegida(creada);
            }}
          />
        ) : elegida !== null ? (
          <DetalleCuenta key={elegida} id={elegida} opciones={opciones} verBitacora={verBitacora} cerrar={() => setElegida(null)} />
        ) : (
          <Mensaje>Elige una cuenta para ver sus datos, cambiar su rol, activarla o desactivarla, o crea una nueva para un empleado.</Mensaje>
        )}
      </div>
    </div>
  );
}
