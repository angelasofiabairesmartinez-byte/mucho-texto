// Pantalla 08 · Perfil y credencial QR (Bloque 3)
// RF-08.1 Datos del cliente · RF-08.2 Credencial QR · RF-08.3 Resumen de cuenta
// RF-08.4 Accesos · RF-08.5 Editar mis datos · RF-08.6 Cerrar sesión
// Datos reales: GET y PATCH /api/mi-cuenta/perfil (los cambios quedan en historialcliente).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { QRCodeSVG } from 'qrcode.react';
import { qrCredencial, type PerfilCliente } from '@muchotexto/shared';
import { usePerfil } from '../../api/cuenta';
import { useSesion } from '../../auth/sesion';
import { Pencil } from 'lucide-react';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';
import { EditarDatos } from './EditarDatos';

const estadoCredencial = {
  ACTIVA: { texto: 'Activa', tono: 'exito' },
  VENCIDA: { texto: 'Vencida', tono: 'aviso' },
  SUSPENDIDA: { texto: 'Suspendida', tono: 'aviso' },
} as const;

// RF-08.2 Credencial digital QR: el QR lleva MT-CRED-{credencial_id} (lo lee la pantalla 14).
function Credencial({ credencial, nombre, tipo }: { credencial: PerfilCliente['credencial']; nombre: string; tipo: string }) {
  if (!credencial) return <Mensaje>No tienes credencial. Solicítala en cualquier sucursal.</Mensaje>;
  const estado = estadoCredencial[credencial.estado];
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border border-borde bg-gradient-to-b from-tarjeta to-stone-50 p-5 text-center shadow-suave">
      <div className="flex w-full items-center justify-between">
        <span className="font-serif text-[11px] font-semibold tracking-[0.16em] text-cafe">
          MUCHO <span className="text-dorado">TEXTO</span>
        </span>
        <Etiqueta tono={estado.tono}>{estado.texto}</Etiqueta>
      </div>
      <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-full border border-borde bg-stone-100">
        <img src="/avatar.png" alt="" className="w-13" />
      </span>
      <div>
        <p className="font-serif text-lg font-semibold">{nombre}</p>
        <p className="text-sm text-sub">
          Cliente {tipo} · N.º {String(credencial.credencial_id).padStart(6, '0')}
        </p>
      </div>
      <div className="rounded-xl bg-[#ffffff] p-3 shadow-sm">
        <QRCodeSVG value={qrCredencial(credencial.credencial_id)} size={170} level="M" title={`Credencial N.º ${credencial.credencial_id}`} />
      </div>
      <p className="text-sm text-sub">Muéstralo en mostrador para préstamos y devoluciones.</p>
      {credencial.fecha_vencimiento && <p className="text-xs text-sub">Vigente hasta el {fecha(credencial.fecha_vencimiento)}</p>}
    </section>
  );
}

export function Perfil() {
  const perfil = usePerfil();
  const navegar = useNavigate();
  const [editando, setEditando] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const sesion = useSesion();

  // RF-08.6 Cerrar sesión (Better Auth registra el LOGOUT en la bitácora).
  async function cerrarSesion() {
    setSaliendo(true);
    try {
      await sesion.cerrarSesion();
    } finally {
      navegar('/');
    }
  }

  if (perfil.isPending) return <Cargando />;
  if (perfil.isError) return <Mensaje tipo="error">{perfil.error.message}</Mensaje>;
  const p = perfil.data;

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
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          {/* RF-08.1 Datos del cliente */}
          <header className="flex items-center gap-3">
            <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border border-borde bg-stone-100"><img src="/avatar.png" alt="" className="w-11" /></span>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-semibold leading-tight">{p.nombre_completo}</h1>
              <p className="text-sm text-stone-600">
                Cliente {p.tipo_cliente} · desde {fecha(p.fecha_registro)}{p.correo && ` · ${p.correo}`}
              </p>
            </div>
            {!editando && (
              <button type="button" className="hidden items-center gap-2 rounded-xl border border-borde bg-tarjeta px-3.5 py-2 text-sm font-semibold hover:bg-stone-50 sm:inline-flex" onClick={() => setEditando(true)}>
                <Pencil size={14} /> Editar mis datos
              </button>
            )}
          </header>

          <div className="lg:hidden"><Credencial credencial={p.credencial} nombre={p.nombre_completo} tipo={p.tipo_cliente} /></div>

          {/* RF-08.3 Resumen de cuenta */}
          <section className="grid grid-cols-3 gap-2 text-center">
            {[
              [p.resumen.prestamos_activos, 'Préstamos activos'],
              [p.resumen.libros_leidos, 'Libros leídos'],
              [dinero(p.resumen.multas_pendientes), 'Multas pendientes'],
            ].map(([valor, texto]) => (
              <div key={texto as string} className="rounded-2xl border border-borde bg-tarjeta p-4 shadow-suave">
                <p className="font-serif text-2xl font-semibold text-titulo">{valor}</p>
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

        <aside className="hidden lg:block"><Credencial credencial={p.credencial} nombre={p.nombre_completo} tipo={p.tipo_cliente} /></aside>
      </div>
    </div>
  );
}
