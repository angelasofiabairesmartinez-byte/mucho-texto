// Pantalla 08 · Perfil y credencial QR (Bloque 3)
// RF-08.1 Datos del cliente · RF-08.2 Credencial QR · RF-08.3 Resumen de cuenta
// RF-08.4 Accesos · RF-08.5 Editar mis datos · RF-08.6 Cerrar sesión
// MOCK: datos de prueba hasta que Bloque 2 publique GET y PATCH /api/mi-cuenta/perfil
// (contrato en packages/shared/src/cuenta.ts).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { QRCodeSVG } from 'qrcode.react';
import { qrCredencial, type PerfilCliente } from '@muchotexto/shared';
import { usePerfil } from '../../api/cuenta';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';
import { EditarDatos } from './EditarDatos';

const estadoCredencial = {
  ACTIVA: { texto: 'Activa', tono: 'exito' },
  VENCIDA: { texto: 'Vencida', tono: 'aviso' },
  SUSPENDIDA: { texto: 'Suspendida', tono: 'aviso' },
} as const;

// RF-08.2 Credencial digital QR: el QR lleva MT-CRED-{credencial_id} (lo lee la pantalla 14).
function Credencial({ credencial }: { credencial: PerfilCliente['credencial'] }) {
  if (!credencial) return <Mensaje>No tienes credencial. Solicítala en cualquier sucursal.</Mensaje>;
  const estado = estadoCredencial[credencial.estado];
  return (
    <section className="rounded-lg bg-stone-900 p-4 text-center text-white">
      <p className="text-xs uppercase tracking-wide text-stone-300">Credencial digital</p>
      <div className="mx-auto my-3 w-fit rounded-md bg-white p-3">
        <QRCodeSVG value={qrCredencial(credencial.credencial_id)} size={160} level="M" title={`Credencial N.º ${credencial.credencial_id}`} />
      </div>
      <p className="text-lg font-semibold">N.º {String(credencial.credencial_id).padStart(6, '0')}</p>
      <div className="mt-1 flex items-center justify-center gap-2 text-sm">
        <Etiqueta tono={estado.tono}>{estado.texto}</Etiqueta>
        {credencial.fecha_vencimiento && <span className="text-stone-300">Vence {fecha(credencial.fecha_vencimiento)}</span>}
      </div>
      <p className="mt-2 text-xs text-stone-300">Muéstralo en mostrador para préstamos y devoluciones.</p>
    </section>
  );
}

export function Perfil() {
  const perfil = usePerfil();
  const navegar = useNavigate();
  const [editando, setEditando] = useState(false);
  const [saliendo, setSaliendo] = useState(false);

  // RF-08.6 Cerrar sesión (Better Auth registra el LOGOUT en la bitácora).
  async function cerrarSesion() {
    setSaliendo(true);
    try {
      await fetch('/api/auth/sign-out', { method: 'POST', credentials: 'include' });
    } finally {
      navegar('/');
    }
  }

  if (perfil.isPending) return <Mensaje>Cargando…</Mensaje>;
  if (perfil.isError) return <Mensaje tipo="error">{perfil.error.message}</Mensaje>;
  const p = perfil.data;
  const iniciales = p.nombre_completo.split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('');

  // RF-08.4 Accesos
  const accesos: { texto: string; detalle: string; a: string | null }[] = [
    { texto: 'Mis reservas', detalle: `${p.contadores.reservas} activas`, a: '/mis-reservas' },
    { texto: 'Lista de deseos', detalle: `${p.contadores.lista_deseos} libros`, a: '/deseos' },
    { texto: 'Mis compras', detalle: `${p.contadores.compras} facturas`, a: null },
    { texto: 'Notas y subrayados', detalle: `${p.contadores.notas} guardados`, a: '/mi-biblioteca' },
    { texto: 'Multas y pagos', detalle: p.resumen.multas_pendientes > 0 ? dinero(p.resumen.multas_pendientes) : 'Al día', a: '/mis-prestamos' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          {/* RF-08.1 Datos del cliente */}
          <header className="flex items-center gap-3">
            <div aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-stone-200 text-lg font-semibold text-stone-600">{iniciales}</div>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-semibold leading-tight">{p.nombre_completo}</h1>
              <p className="text-sm text-stone-600">
                Cliente {p.tipo_cliente} · desde {fecha(p.fecha_registro)}{p.correo && ` · ${p.correo}`}
              </p>
            </div>
            {!editando && (
              <button type="button" className="hidden rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm sm:block" onClick={() => setEditando(true)}>
                ✎ Editar mis datos
              </button>
            )}
          </header>

          <div className="lg:hidden"><Credencial credencial={p.credencial} /></div>

          {/* RF-08.3 Resumen de cuenta */}
          <section className="grid grid-cols-3 gap-2 text-center">
            {[
              [p.resumen.prestamos_activos, 'Préstamos activos'],
              [p.resumen.libros_leidos, 'Libros leídos'],
              [dinero(p.resumen.multas_pendientes), 'Multas pendientes'],
            ].map(([valor, texto]) => (
              <div key={texto as string} className="rounded-lg border border-stone-200 bg-white p-3">
                <p className="text-lg font-semibold">{valor}</p>
                <p className="text-xs text-stone-500">{texto}</p>
              </div>
            ))}
          </section>

          {editando ? (
            <EditarDatos perfil={p} alTerminar={() => setEditando(false)} />
          ) : (
            <Tarjeta>
              <ul className="grid gap-x-6 divide-y divide-stone-100 sm:grid-cols-2 sm:divide-y-0">
                {accesos.map((x) => (
                  <li key={x.texto}>
                    {x.a ? (
                      <Link to={x.a} className="flex items-center justify-between py-2.5 hover:underline">
                        <span>{x.texto}</span><span className="text-sm text-stone-500">{x.detalle} ›</span>
                      </Link>
                    ) : (
                      <div className="flex items-center justify-between py-2.5">
                        <span>{x.texto}</span><span className="text-sm text-stone-500">{x.detalle}</span>
                      </div>
                    )}
                  </li>
                ))}
                <li className="sm:hidden">
                  <button type="button" className="flex w-full items-center justify-between py-2.5" onClick={() => setEditando(true)}>
                    <span>Editar mis datos</span><span className="text-stone-500">›</span>
                  </button>
                </li>
                <li>
                  <button type="button" className="py-2.5 text-red-700 disabled:opacity-50" disabled={saliendo} onClick={cerrarSesion}>
                    {saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}
                  </button>
                </li>
              </ul>
            </Tarjeta>
          )}
        </div>

        <aside className="hidden lg:block"><Credencial credencial={p.credencial} /></aside>
      </div>
    </div>
  );
}
