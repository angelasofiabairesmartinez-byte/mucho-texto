// RF-16.1 Registro de clientes · RF-16.3 Edición de clientes
// Un solo formulario para los dos casos, con los esquemas Zod de packages/shared.
// Al registrar, sp_registrar_cliente crea también la credencial (1 año) y el usuario del cliente.
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DatosCliente, GENEROS, RegistrarCliente, TIPOS_TELEFONO, type ClienteDetalle } from '@muchotexto/shared';
import { useEditarCliente, useRegistrarCliente, useTiposCliente } from '../../api/clientes';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';

const selector = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm';
const vacioAUndefined = { setValueAs: (v: string) => v?.trim() || undefined };

type Props = {
  cliente?: ClienteDetalle; // si viene, se edita; si no, se registra
  alTerminar: (resultado?: { id: number; mensaje: string }) => void;
};

export function FormularioCliente({ cliente, alTerminar }: Props) {
  const editando = !!cliente;
  const tipos = useTiposCliente();
  const registrar = useRegistrarCliente();
  const editar = useEditarCliente(cliente?.cliente_id ?? 0);
  const guardar = editando ? editar : registrar;

  const form = useForm<RegistrarCliente>({
    // Al editar no se piden usuario ni contraseña: se valida solo con DatosCliente
    resolver: (editando ? zodResolver(DatosCliente) : zodResolver(RegistrarCliente)) as unknown as Resolver<RegistrarCliente>,
    // Al editar, el formulario empieza con los datos actuales del cliente
    defaultValues: cliente
      ? {
          nombre: cliente.nombre,
          segundo_nombre: cliente.segundo_nombre,
          apellido: cliente.apellido,
          segundo_apellido: cliente.segundo_apellido,
          correo: cliente.correo,
          genero: cliente.genero,
          fecha_nacimiento: cliente.fecha_nacimiento,
          telefono: cliente.telefono ?? '',
          tipo_telefono: cliente.tipo_telefono,
          tipo_cliente_id: cliente.tipo_cliente_id,
        }
      : { tipo_telefono: 'P' },
  });
  const e = form.formState.errors;

  const enviar = form.handleSubmit((datos) => {
    if (editando) {
      editar.mutate(datos, { onSuccess: (c) => alTerminar({ id: c.cliente_id, mensaje: 'Datos del cliente guardados.' }) });
    } else {
      registrar.mutate(datos, {
        onSuccess: (r) =>
          alTerminar({ id: r.cliente_id, mensaje: `Cliente #${r.cliente_id} registrado. Su credencial N.º ${r.credencial_id} ya está activa.` }),
      });
    }
  });

  return (
    <Tarjeta
      titulo={editando ? 'Editar cliente' : 'Nuevo cliente'}
      accion={<button type="button" className="text-sm underline" onClick={() => alTerminar()}>Cancelar</button>}
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm text-stone-600">Datos personales</legend>
          <Campo etiqueta="Nombre" maxLength={60} error={e.nombre?.message} {...form.register('nombre')} />
          <Campo etiqueta="Segundo nombre (opcional)" maxLength={60} error={e.segundo_nombre?.message} {...form.register('segundo_nombre', vacioAUndefined)} />
          <Campo etiqueta="Apellido" maxLength={60} error={e.apellido?.message} {...form.register('apellido')} />
          <Campo etiqueta="Segundo apellido (opcional)" maxLength={60} error={e.segundo_apellido?.message} {...form.register('segundo_apellido', vacioAUndefined)} />
          <label className="block space-y-1">
            <span className="text-sm font-medium">Género (opcional)</span>
            <select className={selector} {...form.register('genero', vacioAUndefined)}>
              <option value="">Sin indicar</option>
              {Object.entries(GENEROS).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          </label>
          <Campo etiqueta="Fecha de nacimiento (opcional)" type="date" max={new Date().toISOString().slice(0, 10)} error={e.fecha_nacimiento?.message} {...form.register('fecha_nacimiento', vacioAUndefined)} />
        </fieldset>

        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm text-stone-600">Contacto y tipo</legend>
          <Campo etiqueta="Correo" type="email" maxLength={120} error={e.correo?.message} {...form.register('correo')} />
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <Campo etiqueta="Teléfono" inputMode="tel" placeholder="9999-9999" error={e.telefono?.message} {...form.register('telefono')} />
            </div>
            <label className="block w-28 space-y-1">
              <span className="text-sm font-medium">Tipo</span>
              <select className={selector} {...form.register('tipo_telefono')}>
                {Object.entries(TIPOS_TELEFONO).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </label>
          </div>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-sm font-medium">Tipo de cliente</span>
            <select className={selector} {...form.register('tipo_cliente_id', { setValueAs: (v: string) => Number(v) || undefined })}>
              <option value="">Elige uno…</option>
              {tipos.data?.map((t) => (
                <option key={t.tipo_cliente_id} value={t.tipo_cliente_id}>
                  {t.nombre} · hasta {t.limite_prestamos} préstamos
                </option>
              ))}
            </select>
            {e.tipo_cliente_id && <span className="text-sm text-red-700">{e.tipo_cliente_id.message}</span>}
          </label>
        </fieldset>

        {!editando && (
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 text-sm text-stone-600">Cuenta para entrar a la app</legend>
            <Campo etiqueta="Nombre de usuario" autoComplete="off" maxLength={50} error={e.nombre_usuario?.message} {...form.register('nombre_usuario')} />
            <Campo etiqueta="Contraseña temporal" type="password" autoComplete="new-password" error={e.contrasena?.message} {...form.register('contrasena')} />
            <p className="text-xs text-stone-500 sm:col-span-2">El cliente puede cambiarla después desde su perfil.</p>
          </fieldset>
        )}

        {guardar.isError && <Mensaje tipo="error">{guardar.error.message}</Mensaje>}
        <Boton type="submit" disabled={guardar.isPending}>
          {guardar.isPending ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar cliente'}
        </Boton>
      </form>
    </Tarjeta>
  );
}
