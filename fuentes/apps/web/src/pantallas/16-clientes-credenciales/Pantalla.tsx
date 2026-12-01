// Pantalla 16 · Clientes y credenciales (Bloque 4)
// RF-16.1 Registro de clientes · RF-16.2 Búsqueda y filtros · RF-16.3 Edición de clientes
// RF-16.4 Eliminación de clientes · RF-16.5 Credenciales · RF-16.6 Historial del cliente
// MOCK por ahora: ver src/api/clientes.ts (cada hook dice cómo conectarlo).
import { useEffect, useRef, useState } from 'react';
import { ESTADOS_CREDENCIAL, type FiltrosClientes } from '@muchotexto/shared';
import { useBuscarPorCarnet, useClientes, useTiposCliente } from '../../api/clientes';
import { Boton } from '../../ui/Boton';
import { EscanerCodigo, leerCarnet } from '../../ui/EscanerCodigo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero } from '../../ui/formato';
import { DetalleCliente, tonoCredencial } from './DetalleCliente';
import { FormularioCliente } from './FormularioCliente';

const sinFiltros: FiltrosClientes = { texto: '', tipo_cliente_id: null, credencial: null };
const selector = 'rounded-md border border-stone-300 bg-white px-2 py-2 text-sm';

export function ClientesCredenciales() {
  const [filtros, setFiltros] = useState(sinFiltros);
  const [elegido, setElegido] = useState<number | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  // En el teléfono el panel queda abajo de la lista: se baja hasta él al abrir algo
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if ((elegido !== null || nuevo) && window.innerWidth < 1024) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [elegido, nuevo]);

  const tipos = useTiposCliente();
  const clientes = useClientes(filtros);
  const buscarCarnet = useBuscarPorCarnet();
  const hayFiltros = JSON.stringify(filtros) !== JSON.stringify(sinFiltros);
  const cambiar = (parte: Partial<FiltrosClientes>) => setFiltros((f) => ({ ...f, ...parte }));

  function abrir(id: number) {
    setNuevo(false);
    setAviso(null);
    setExito(null);
    setElegido(id);
  }

  // También se puede abrir un cliente con el QR de su carnet (MT-CRED-15) o su número
  function porCarnet(codigo: string) {
    const carnet = leerCarnet(codigo);
    if (!carnet) return setAviso(`"${codigo}" no es un carnet válido.`);
    buscarCarnet.mutate(carnet, { onSuccess: abrir, onError: (e) => setAviso(e.message) });
  }

  return (
    <div className="max-w-5xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Clientes y credenciales</h1>
        <Boton type="button" onClick={() => { setNuevo(true); setElegido(null); setExito(null); }}>+ Nuevo cliente</Boton>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
        {/* RF-16.2 Búsqueda y filtros */}
        <div className="space-y-4">
          <Tarjeta titulo="Buscar cliente">
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-sm font-medium">Nombre, correo, teléfono o número</span>
                <input
                  type="search"
                  value={filtros.texto}
                  onChange={(e) => cambiar({ texto: e.target.value })}
                  placeholder="Ej. María, 9876 o 2"
                  className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Tipo de cliente" className={selector} value={filtros.tipo_cliente_id ?? ''} onChange={(e) => cambiar({ tipo_cliente_id: Number(e.target.value) || null })}>
                  <option value="">Todos los tipos</option>
                  {tipos.data?.map((t) => <option key={t.tipo_cliente_id} value={t.tipo_cliente_id}>{t.nombre}</option>)}
                </select>
                <select aria-label="Estado de la credencial" className={selector} value={filtros.credencial ?? ''} onChange={(e) => cambiar({ credencial: (e.target.value || null) as FiltrosClientes['credencial'] })}>
                  <option value="">Toda credencial</option>
                  {ESTADOS_CREDENCIAL.map((e) => <option key={e} value={e}>{e.charAt(0) + e.slice(1).toLowerCase()}</option>)}
                  <option value="SIN">Sin credencial</option>
                </select>
              </div>
              <EscanerCodigo etiqueta="O escanea su carnet" placeholder="QR del carnet o número del cliente" textoBoton="Abrir" ocupado={buscarCarnet.isPending} onCodigo={porCarnet} />
              {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
            </div>
          </Tarjeta>

          <Tarjeta
            titulo={clientes.data ? `${clientes.data.length} ${clientes.data.length === 1 ? 'cliente' : 'clientes'}` : 'Clientes'}
            accion={hayFiltros && <button type="button" className="text-sm underline" onClick={() => setFiltros(sinFiltros)}>Quitar filtros</button>}
          >
            {clientes.isPending && <p className="text-sm text-stone-500">Cargando…</p>}
            {clientes.isError && <Mensaje tipo="error">{clientes.error.message}</Mensaje>}
            {clientes.data?.length === 0 && <p className="text-sm text-stone-500">Ningún cliente coincide con la búsqueda.</p>}
            {!!clientes.data?.length && (
              <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
                {clientes.data.map((c) => (
                  <li key={c.cliente_id}>
                    <button
                      type="button"
                      onClick={() => abrir(c.cliente_id)}
                      aria-current={elegido === c.cliente_id}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${elegido === c.cliente_id ? 'bg-stone-100' : 'hover:bg-stone-50'}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{c.nombre_completo}</p>
                        <p className="truncate text-xs text-stone-500">#{c.cliente_id} · {c.tipo_cliente} · {c.correo}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <Etiqueta tono={tonoCredencial(c.credencial?.estado)}>{c.credencial?.estado ?? 'SIN CREDENCIAL'}</Etiqueta>
                        {c.multas_pendientes > 0 && <span className="text-xs font-medium text-red-700">Multa {dinero(c.multas_pendientes)}</span>}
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
          {nuevo ? (
            <FormularioCliente
              alTerminar={(r) => {
                setNuevo(false);
                if (!r) return;
                setElegido(r.id);
                setExito(r.mensaje);
              }}
            />
          ) : elegido !== null ? (
            <DetalleCliente key={elegido} id={elegido} alEliminar={() => setElegido(null)} />
          ) : (
            <Mensaje>Elige un cliente de la lista o registra uno nuevo.</Mensaje>
          )}
        </div>
      </div>
    </div>
  );
}
