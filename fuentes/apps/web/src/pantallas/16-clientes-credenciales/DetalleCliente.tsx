// Ficha del cliente elegido: datos (RF-16.3), eliminación (RF-16.4),
// credencial (RF-16.5) e historial (RF-16.6).
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { GENEROS, qrCredencial, TIPOS_TELEFONO, type ClienteDetalle, type EstadoCredencial, type MovimientoCliente } from '@muchotexto/shared';
import { useCambiarCredencial, useClienteDetalle, useEliminarCliente, useHistorialCliente } from '../../api/clientes';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';
import { FormularioCliente } from './FormularioCliente';

export const tonoCredencial = (estado?: EstadoCredencial) => (estado === 'ACTIVA' ? 'exito' : 'aviso');

const pestanas = [
  { id: 'datos', texto: 'Datos' },
  { id: 'credencial', texto: 'Credencial' },
  { id: 'historial', texto: 'Historial' },
] as const;

type Props = { id: number; alEliminar: () => void };

export function DetalleCliente({ id, alEliminar }: Props) {
  const cliente = useClienteDetalle(id);
  const eliminar = useEliminarCliente();
  const [activa, setActiva] = useState<(typeof pestanas)[number]['id']>('datos');
  const [editando, setEditando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [exito, setExito] = useState<string | null>(null);

  if (cliente.isPending) return <Cargando tipo="cliente" />;
  if (cliente.isError) return <Mensaje tipo="error">{cliente.error.message}</Mensaje>;
  const c = cliente.data;

  if (editando) {
    return (
      <FormularioCliente
        cliente={c}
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
        titulo={c.nombre_completo}
        accion={<button type="button" className="text-sm underline" onClick={() => { setExito(null); setEditando(true); }}>Editar</button>}
      >
        <div className="space-y-3">
          <p className="text-sm text-stone-600">Cliente #{c.cliente_id} · {c.tipo_cliente} · desde {fecha(c.fecha_registro)}</p>
          <dl className="grid grid-cols-3 gap-2 text-sm">
            <div>
              <dt className="text-stone-500">Credencial</dt>
              <dd><Etiqueta tono={tonoCredencial(c.credencial?.estado)}>{c.credencial?.estado ?? 'SIN CREDENCIAL'}</Etiqueta></dd>
            </div>
            <div>
              <dt className="text-stone-500">Préstamos</dt>
              <dd className="font-semibold">{c.prestamos_activos} de {c.limite_prestamos}</dd>
            </div>
            <div>
              <dt className="text-stone-500">Multas</dt>
              <dd className={c.multas_pendientes > 0 ? 'font-semibold text-red-700' : 'font-semibold'}>
                {c.multas_pendientes > 0 ? dinero(c.multas_pendientes) : 'Ninguna'}
              </dd>
            </div>
          </dl>

          <div role="tablist" aria-label="Información del cliente" className="inline-flex rounded-xl border border-stone-300 bg-white p-1">
            {pestanas.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={activa === p.id}
                onClick={() => setActiva(p.id)}
                className={`rounded px-4 py-1.5 text-sm ${activa === p.id ? 'bg-boton text-boton-texto' : 'text-stone-700'}`}
              >
                {p.texto}
              </button>
            ))}
          </div>

          {activa === 'datos' && <Datos c={c} />}
          {activa === 'credencial' && <Credencial c={c} />}
          {activa === 'historial' && <Historial id={c.cliente_id} />}
        </div>
      </Tarjeta>

      {/* RF-16.4 Eliminación: pide confirmar; la API no deja borrar si debe libros o multas */}
      <Tarjeta>
        {!confirmar ? (
          <button type="button" className="text-sm text-red-700 underline" onClick={() => { eliminar.reset(); setConfirmar(true); }}>
            Eliminar cliente
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm">
              ¿Eliminar a <strong>{c.nombre_completo}</strong>? Ya no podrá prestar ni entrar a la app. Su historial se conserva.
            </p>
            <div className="flex gap-2">
              <Boton type="button" variante="confirmarPeligro" disabled={eliminar.isPending} onClick={() => eliminar.mutate(c.cliente_id, { onSuccess: alEliminar })}>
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

function Datos({ c }: { c: ClienteDetalle }) {
  const filas: [string, string][] = [
    ['Correo', c.correo],
    ['Teléfono', `${c.telefono} (${TIPOS_TELEFONO[c.tipo_telefono]})`],
    ['Género', c.genero ? GENEROS[c.genero] : 'Sin indicar'],
    ['Nacimiento', c.fecha_nacimiento ? fecha(c.fecha_nacimiento) : 'Sin indicar'],
    ['Usuario', c.nombre_usuario],
  ];
  return (
    <dl className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
      {filas.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3 px-3 py-2">
          <dt className="text-stone-500">{k}</dt>
          <dd className="truncate text-right">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// RF-16.5 · Mismas reglas que sp_renovar_credencial
function Credencial({ c }: { c: ClienteDetalle }) {
  const cambiar = useCambiarCredencial(c.cliente_id);
  const cred = c.credencial;
  if (!cred) return <Mensaje>Este cliente no tiene credencial.</Mensaje>;

  const acciones = [
    { accion: 'RENOVAR', texto: 'Renovar 1 año', puede: cred.estado !== 'SUSPENDIDA' },
    { accion: 'SUSPENDER', texto: 'Suspender', puede: cred.estado === 'ACTIVA' },
    { accion: 'REACTIVAR', texto: 'Reactivar', puede: cred.estado === 'SUSPENDIDA' },
  ] as const;

  return (
    <div className="space-y-3">
      {/* Igual que el carnet de la pantalla 08: el QR lleva MT-CRED-{credencial_id} */}
      <section className="rounded-lg bg-boton p-4 text-center text-boton-texto">
        <p className="text-xs uppercase tracking-wide text-stone-300">Credencial digital</p>
        <div className="mx-auto my-3 w-fit rounded-xl bg-white p-3">
          <QRCodeSVG value={qrCredencial(cred.credencial_id)} size={140} level="M" title={`Credencial N.º ${cred.credencial_id}`} />
        </div>
        <p className="text-lg font-semibold">N.º {String(cred.credencial_id).padStart(6, '0')}</p>
        <div className="mt-1 flex items-center justify-center gap-2 text-sm">
          <Etiqueta tono={tonoCredencial(cred.estado)}>{cred.estado}</Etiqueta>
          <span className="text-stone-300">Vence {fecha(cred.fecha_vencimiento)}</span>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {acciones.map((a) => (
          <button
            key={a.accion}
            type="button"
            disabled={!a.puede || cambiar.isPending}
            onClick={() => cambiar.mutate({ accion: a.accion })}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm disabled:opacity-40"
          >
            {a.texto}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {cambiar.isError && <Mensaje tipo="error">{cambiar.error.message}</Mensaje>}
        {cambiar.isSuccess && (
          <Mensaje tipo="exito">
            Credencial {cambiar.data.estado.toLowerCase()}. Vence el <strong>{fecha(cambiar.data.fecha_vencimiento)}</strong>.
          </Mensaje>
        )}
      </div>
    </div>
  );
}

const tonoSituacion: Record<MovimientoCliente['situacion'], 'neutro' | 'info' | 'exito' | 'aviso'> = {
  COMPRADO: 'info',
  DEVUELTO: 'exito',
  VIGENTE: 'neutro',
  RETRASADO: 'aviso',
};

// RF-16.6 · Filas de fn_historial_cliente
function Historial({ id }: { id: number }) {
  const historial = useHistorialCliente(id);
  if (historial.isPending) return <Cargando tipo="cliente" />;
  if (historial.isError) return <Mensaje tipo="error">{historial.error.message}</Mensaje>;
  if (historial.data.length === 0) return <p className="text-sm text-stone-500">Todavía no tiene compras ni préstamos.</p>;

  return (
    <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
      {historial.data.map((m) => (
        <li key={`${m.tipo_movimiento}-${m.numero_documento}-${m.libro_id}`} className="flex items-start justify-between gap-3 px-3 py-2">
          <div className="min-w-0">
            <p className="truncate font-medium">{m.titulo}</p>
            <p className="text-xs text-stone-500">
              {m.tipo_movimiento === 'COMPRA' ? `Factura #${m.numero_documento}` : `Préstamo #${m.numero_documento}`} · {fecha(m.fecha_movimiento)}
              {m.fecha_devolucion
                ? ` · devuelto ${fecha(m.fecha_devolucion)}`
                : m.fecha_limite_devolucion && ` · vence ${fecha(m.fecha_limite_devolucion)}`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <Etiqueta tono={tonoSituacion[m.situacion]}>{m.situacion}</Etiqueta>
            {m.monto_total !== null && <span className="text-xs">{dinero(m.monto_total)}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
