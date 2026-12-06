// RF-21.2 Crear cuenta para un empleado que todavía no tiene una.
// El formulario usa el esquema Zod CrearCuenta de packages/shared.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CrearCuenta, ROL_CLIENTE, type OpcionesUsuarios } from '@muchotexto/shared';
import { sugerirUsuario, useCrearCuenta, useEmpleadosSinCuenta } from '../../api/usuariosBitacora';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { ContrasenaTemporal } from './ContrasenaTemporal';

const selector = 'w-full rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm';

type Props = {
  opciones: OpcionesUsuarios;
  empleadoInicial?: number;
  alTerminar: (usuarioCreado?: number) => void;
};

export function NuevaCuenta({ opciones, empleadoInicial, alTerminar }: Props) {
  const sinCuenta = useEmpleadosSinCuenta();
  const crear = useCrearCuenta();
  const form = useForm<CrearCuenta>({
    resolver: zodResolver(CrearCuenta),
    defaultValues: empleadoInicial ? { empleado_id: empleadoInicial, nombre_usuario: sugerirUsuario(empleadoInicial) } : undefined,
  });
  const e = form.formState.errors;
  const rolId = form.watch('rol_id');
  const descripcion = opciones.roles.find((r) => r.id === rolId)?.descripcion;
  const cerrar = <button type="button" className="text-sm underline" onClick={() => alTerminar()}>Cerrar</button>;

  // Ya creada: se muestra la contraseña temporal una sola vez
  if (crear.data) {
    const { cuenta, contrasena_temporal } = crear.data;
    return (
      <Tarjeta titulo="Cuenta creada" accion={cerrar}>
        <div className="space-y-3">
          <Mensaje tipo="exito">Cuenta "{cuenta.nombre_usuario}" creada para {cuenta.nombre_completo} con el rol {cuenta.rol}.</Mensaje>
          <ContrasenaTemporal usuario={cuenta.nombre_usuario} correo={cuenta.correo} contrasena={contrasena_temporal} />
          <Boton type="button" onClick={() => alTerminar(cuenta.usuario_id)}>Ver la cuenta</Boton>
        </div>
      </Tarjeta>
    );
  }

  const enviar = form.handleSubmit((datos) => crear.mutate(datos));

  return (
    <Tarjeta titulo="Nueva cuenta" accion={cerrar}>
      {sinCuenta.isPending && <Cargando />}
      {sinCuenta.isError && <Mensaje tipo="error">{sinCuenta.error.message}</Mensaje>}
      {sinCuenta.data?.length === 0 && (
        <Mensaje>Todos los empleados ya tienen cuenta. Registra primero al empleado en la pestaña Empleados.</Mensaje>
      )}
      {!!sinCuenta.data?.length && (
        <form onSubmit={enviar} className="space-y-3" noValidate>
          <p className="text-sm text-stone-600">Las cuentas de clientes se crean solas cuando se registran; aquí solo se crean las de empleados.</p>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Empleado</span>
            <select
              className={selector}
              {...form.register('empleado_id', {
                setValueAs: (v) => Number(v) || undefined,
                onChange: (ev) => {
                  // Se propone un usuario como los de la BD (inicial + apellido), si no lo escribieron a mano
                  if (!form.getFieldState('nombre_usuario').isDirty) form.setValue('nombre_usuario', sugerirUsuario(Number(ev.target.value)));
                },
              })}
              aria-invalid={!!e.empleado_id}
            >
              <option value="">Elige el empleado…</option>
              {sinCuenta.data.map((emp) => (
                <option key={emp.empleado_id} value={emp.empleado_id}>{emp.codigo_empleado} · {emp.nombre_completo} ({emp.cargo})</option>
              ))}
            </select>
            {e.empleado_id && <span className="text-sm text-red-700">{e.empleado_id.message}</span>}
          </label>
          <Campo etiqueta="Nombre de usuario" autoComplete="off" autoCapitalize="none" {...form.register('nombre_usuario')} error={e.nombre_usuario?.message} maxLength={50} />
          <label className="block space-y-1">
            <span className="text-sm font-medium">Rol</span>
            <select className={selector} {...form.register('rol_id', { setValueAs: (v) => Number(v) || undefined })} aria-invalid={!!e.rol_id}>
              <option value="">Elige el rol…</option>
              {opciones.roles.filter((r) => r.nombre !== ROL_CLIENTE).map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </select>
            {e.rol_id && <span className="text-sm text-red-700">{e.rol_id.message}</span>}
            {descripcion && <span className="block text-xs text-stone-500">{descripcion}</span>}
          </label>
          <p className="text-xs text-stone-500">Se genera una contraseña temporal; se muestra una sola vez al crear la cuenta.</p>
          {crear.isError && <Mensaje tipo="error">{crear.error.message}</Mensaje>}
          <Boton type="submit" disabled={crear.isPending}>{crear.isPending ? 'Creando…' : 'Crear cuenta'}</Boton>
        </form>
      )}
    </Tarjeta>
  );
}
