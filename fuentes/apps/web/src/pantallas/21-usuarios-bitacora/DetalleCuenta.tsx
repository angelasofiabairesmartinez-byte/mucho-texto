// Panel de una cuenta: RF-21.3 Cambiar rol · RF-21.4 Activar o desactivar
// RF-21.5 Restablecer contraseña. Las mismas reglas las valida la API
// (ver usuarios-bitacora.ts en packages/shared).
import { useState } from 'react';
import { ROL_CLIENTE, type OpcionesUsuarios } from '@muchotexto/shared';
import { useCambiarEstadoCuenta, useCambiarRol, useCuenta, useRestablecerContrasena } from '../../api/usuariosBitacora';
import { useSesion } from '../../auth/sesion';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';
import { ContrasenaTemporal } from './ContrasenaTemporal';
import { fechaHora } from './Bitacora';

type Props = {
  id: number;
  opciones: OpcionesUsuarios;
  verBitacora: (nombreUsuario: string) => void;
  cerrar: () => void;
};

export function DetalleCuenta({ id, opciones, verBitacora, cerrar }: Props) {
  const cuenta = useCuenta(id);
  const cambiarRol = useCambiarRol(id);
  const cambiarEstado = useCambiarEstadoCuenta(id);
  const restablecer = useRestablecerContrasena(id);
  const sesion = useSesion();
  const [rolElegido, setRolElegido] = useState<number | null>(null);
  const [confirmar, setConfirmar] = useState<'desactivar' | 'restablecer' | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  if (cuenta.isPending) return <Cargando />;
  if (cuenta.isError) return <Mensaje tipo="error">{cuenta.error.message}</Mensaje>;
  const c = cuenta.data;
  const esMia = c.usuario_id === sesion.usuarioId;
  const esCliente = c.tipo === 'CLIENTE';
  const rolActual = rolElegido ?? c.rol_id;
  const rolesEmpleado = opciones.roles.filter((r) => r.nombre !== ROL_CLIENTE);
  const descripcion = opciones.roles.find((r) => r.id === rolActual)?.descripcion;

  const limpiar = () => {
    setExito(null);
    cambiarRol.reset();
    cambiarEstado.reset();
    restablecer.reset();
  };

  return (
    <Tarjeta titulo={c.nombre_usuario} accion={<button type="button" className="text-sm underline" onClick={cerrar}>Cerrar</button>}>
      <div className="space-y-4">
        {/* Datos de la cuenta */}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{c.nombre_completo}</p>
            <Etiqueta tono={c.estado ? 'exito' : 'aviso'}>{c.estado ? 'Activa' : 'Inactiva'}</Etiqueta>
            {esMia && <Etiqueta tono="info">Tu cuenta</Etiqueta>}
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-stone-500">Correo</dt>
            <dd className="break-all">{c.correo ?? '—'}</dd>
            <dt className="text-stone-500">Tipo</dt>
            <dd>{esCliente ? 'Cliente' : `Empleado ${c.codigo_empleado}`}</dd>
            {!esCliente && (
              <>
                {/* El cargo es su puesto de trabajo (dbo.empleado); el rol, lo que puede hacer en el sistema (dbo.usuario) */}
                <dt className="text-stone-500">Cargo</dt>
                <dd>{c.cargo} <span className="text-xs text-stone-500">(puesto de trabajo; no cambia con el rol)</span></dd>
              </>
            )}
            <dt className="text-stone-500">Creada</dt>
            <dd>{fecha(c.fecha_creacion)}</dd>
            <dt className="text-stone-500">Último acceso</dt>
            <dd>{c.ultimo_acceso ? fechaHora(c.ultimo_acceso) : 'Nunca'}</dd>
          </dl>
          <button type="button" className="text-sm underline" onClick={() => verBitacora(c.nombre_usuario)}>
            Ver su actividad en la bitácora
          </button>
        </div>

        {exito && <Mensaje tipo="exito">{exito}</Mensaje>}

        {/* RF-21.3 Cambiar rol */}
        <section className="space-y-2 border-t border-stone-200 pt-3">
          <h3 className="text-sm font-semibold">Rol <span className="font-normal text-stone-500">· lo que puede hacer en el sistema</span></h3>
          {esCliente ? (
            <p className="text-sm text-stone-600">Es la cuenta de un cliente: siempre tiene el rol Cliente.</p>
          ) : esMia ? (
            <p className="text-sm text-stone-600">Tu rol es {c.rol}. Otro Administrador debe cambiarlo, para que nadie se quite el acceso por error.</p>
          ) : (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                limpiar();
                cambiarRol.mutate({ rol_id: rolActual }, { onSuccess: (r) => { setRolElegido(null); setExito(`Ahora "${r.nombre_usuario}" tiene el rol ${r.rol}.`); } });
              }}
            >
              <div className="flex flex-wrap gap-2">
                <select aria-label="Rol" className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm" value={rolActual} onChange={(e) => setRolElegido(Number(e.target.value))}>
                  {rolesEmpleado.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
                <Boton type="submit" disabled={rolActual === c.rol_id || cambiarRol.isPending}>{cambiarRol.isPending ? 'Guardando…' : 'Cambiar rol'}</Boton>
              </div>
              {descripcion && <p className="text-xs text-stone-500">{descripcion}</p>}
              {cambiarRol.isError && <Mensaje tipo="error">{cambiarRol.error.message}</Mensaje>}
            </form>
          )}
        </section>

        {/* RF-21.5 Restablecer contraseña */}
        <section className="space-y-2 border-t border-stone-200 pt-3">
          <h3 className="text-sm font-semibold">Contraseña</h3>
          {restablecer.data ? (
            <ContrasenaTemporal usuario={c.nombre_usuario} correo={c.correo} contrasena={restablecer.data.contrasena_temporal} />
          ) : c.estado === 0 ? (
            <p className="text-sm text-stone-600">Activa la cuenta antes de restablecer su contraseña.</p>
          ) : confirmar === 'restablecer' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">¿Restablecerla? La contraseña actual deja de servir y se cierran sus sesiones.</span>
              <Boton type="button" disabled={restablecer.isPending} onClick={() => { limpiar(); restablecer.mutate(undefined, { onSettled: () => setConfirmar(null) }); }}>
                Sí, restablecer
              </Boton>
              <button type="button" className="text-sm underline" onClick={() => setConfirmar(null)}>No</button>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm text-stone-600">Si olvidó su contraseña, genera una temporal para entregársela en persona.</p>
              <button type="button" className="rounded-xl border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50" onClick={() => setConfirmar('restablecer')}>
                Restablecer contraseña
              </button>
            </div>
          )}
          {restablecer.isError && <Mensaje tipo="error">{restablecer.error.message}</Mensaje>}
        </section>

        {/* RF-21.4 Activar o desactivar */}
        <section className="space-y-2 border-t border-stone-200 pt-3">
          <h3 className="text-sm font-semibold">Acceso</h3>
          {c.estado === 0 ? (
            <div className="space-y-1">
              <p className="text-sm text-stone-600">La cuenta está desactivada: no puede iniciar sesión. Su historial se conserva.</p>
              <Boton type="button" disabled={cambiarEstado.isPending} onClick={() => { limpiar(); cambiarEstado.mutate({ estado: 1 }, { onSuccess: () => setExito(`Cuenta "${c.nombre_usuario}" activada.`) }); }}>
                Activar cuenta
              </Boton>
            </div>
          ) : esMia ? (
            <p className="text-sm text-stone-600">No puedes desactivar tu propia cuenta.</p>
          ) : confirmar === 'desactivar' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">¿Desactivarla? Se cierran sus sesiones y ya no podrá entrar.</span>
              <Boton
                type="button"
                variante="confirmarPeligro"
                disabled={cambiarEstado.isPending}
                onClick={() => {
                  limpiar();
                  cambiarEstado.mutate({ estado: 0 }, { onSuccess: () => setExito(`Cuenta "${c.nombre_usuario}" desactivada.`), onSettled: () => setConfirmar(null) });
                }}
              >
                Sí, desactivar
              </Boton>
              <button type="button" className="text-sm underline" onClick={() => setConfirmar(null)}>No</button>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm text-stone-600">Desactívala si la persona ya no trabaja aquí o no debe entrar. No se borra nada.</p>
              <button type="button" className="text-sm text-red-700 underline" onClick={() => setConfirmar('desactivar')}>Desactivar cuenta</button>
            </div>
          )}
          {cambiarEstado.isError && <Mensaje tipo="error">{cambiarEstado.error.message}</Mensaje>}
        </section>
      </div>
    </Tarjeta>
  );
}
