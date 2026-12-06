// RF-21.6 Empleados: lista con su cargo y su cuenta, y registro de empleados nuevos.
// El formulario usa el esquema Zod RegistrarEmpleado de packages/shared.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { GENEROS, RegistrarEmpleado, type Empleado, type FiltrosEmpleados, type OpcionesUsuarios } from '@muchotexto/shared';
import { useEmpleados, useRegistrarEmpleado } from '../../api/usuariosBitacora';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';

const sinFiltros: FiltrosEmpleados = { texto: '', cargo_id: null };
const selector = 'w-full rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm';
const vacioAUndefined = { setValueAs: (v: string) => v?.trim() || undefined };

type Props = {
  opciones: OpcionesUsuarios;
  verCuenta: (usuarioId: number) => void;
  crearCuenta: (empleadoId: number) => void;
};

export function Empleados({ opciones, verCuenta, crearCuenta }: Props) {
  const [filtros, setFiltros] = useState(sinFiltros);
  const [nuevo, setNuevo] = useState(false);
  const [registrado, setRegistrado] = useState<Empleado | null>(null);
  const lista = useEmpleados(filtros);
  const sinCuenta = lista.data?.filter((e) => e.usuario_id === null).length ?? 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4">
        <Tarjeta titulo="Buscar empleado" accion={<Boton type="button" onClick={() => { setNuevo(true); setRegistrado(null); }}>+ Nuevo empleado</Boton>}>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_14rem]">
            <input
              type="search"
              aria-label="Buscar empleado"
              value={filtros.texto}
              onChange={(e) => setFiltros((f) => ({ ...f, texto: e.target.value }))}
              placeholder="Nombre, código, correo o usuario"
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            />
            <select aria-label="Cargo" className={selector} value={filtros.cargo_id ?? ''} onChange={(e) => setFiltros((f) => ({ ...f, cargo_id: Number(e.target.value) || null }))}>
              <option value="">Todos los cargos</option>
              {opciones.cargos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
        </Tarjeta>

        <Tarjeta titulo={lista.data ? `${lista.data.length} ${lista.data.length === 1 ? 'empleado' : 'empleados'}${sinCuenta ? ` · ${sinCuenta} sin cuenta` : ''}` : 'Empleados'}>
          {lista.isPending && <Cargando />}
          {lista.isError && <Mensaje tipo="error">{lista.error.message}</Mensaje>}
          {lista.data?.length === 0 && <p className="text-sm text-stone-500">Ningún empleado coincide con la búsqueda.</p>}
          {!!lista.data?.length && (
            <ul className="max-h-[32rem] divide-y divide-stone-100 overflow-y-auto rounded-xl border border-stone-200">
              {lista.data.map((e) => (
                <li key={e.empleado_id} className="flex items-center justify-between gap-3 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{e.nombre_completo}</p>
                    <p className="truncate text-xs text-stone-500">{e.codigo_empleado} · {e.cargo} · desde {fecha(e.fecha_contratacion)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {e.usuario_id !== null ? (
                      <>
                        <button type="button" className="text-sm underline" onClick={() => verCuenta(e.usuario_id!)}>{e.nombre_usuario}</button>
                        <Etiqueta tono={e.estado_cuenta ? 'info' : 'aviso'}>{e.estado_cuenta ? e.rol : 'Cuenta inactiva'}</Etiqueta>
                      </>
                    ) : (
                      <button type="button" className="rounded-xl border border-stone-300 px-3 py-1 text-sm hover:bg-stone-50" onClick={() => crearCuenta(e.empleado_id)}>
                        Crear cuenta
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      <div className="space-y-4">
        {registrado && (
          <Mensaje tipo="exito">
            <p>Empleado {registrado.codigo_empleado} ({registrado.nombre_completo}) registrado.</p>
            <button type="button" className="mt-1 font-medium underline" onClick={() => crearCuenta(registrado.empleado_id)}>Crearle su cuenta ahora</button>
          </Mensaje>
        )}
        {nuevo ? (
          <FormularioEmpleado
            opciones={opciones}
            alTerminar={(e) => {
              setNuevo(false);
              setRegistrado(e ?? null);
            }}
          />
        ) : (
          !registrado && <Mensaje>Para darle acceso al sistema a alguien nuevo: regístralo aquí y después crea su cuenta.</Mensaje>
        )}
      </div>
    </div>
  );
}

function FormularioEmpleado({ opciones, alTerminar }: { opciones: OpcionesUsuarios; alTerminar: (registrado?: Empleado) => void }) {
  const registrar = useRegistrarEmpleado();
  const form = useForm<RegistrarEmpleado>({
    resolver: zodResolver(RegistrarEmpleado),
    defaultValues: { fecha_contratacion: new Date().toLocaleDateString('en-CA') }, // hoy (YYYY-MM-DD)
  });
  const e = form.formState.errors;
  const enviar = form.handleSubmit((datos) => registrar.mutate(datos, { onSuccess: (emp) => alTerminar(emp) }));

  return (
    <Tarjeta titulo="Nuevo empleado" accion={<button type="button" className="text-sm underline" onClick={() => alTerminar()}>Cerrar</button>}>
      <form onSubmit={enviar} className="space-y-3" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo etiqueta="Nombre" {...form.register('nombre')} error={e.nombre?.message} maxLength={60} />
          <Campo etiqueta="Segundo nombre (opcional)" {...form.register('segundo_nombre', vacioAUndefined)} error={e.segundo_nombre?.message} maxLength={60} />
          <Campo etiqueta="Apellido" {...form.register('apellido')} error={e.apellido?.message} maxLength={60} />
          <Campo etiqueta="Segundo apellido (opcional)" {...form.register('segundo_apellido', vacioAUndefined)} error={e.segundo_apellido?.message} maxLength={60} />
        </div>
        <Campo etiqueta="Correo (con él iniciará sesión)" type="email" autoCapitalize="none" {...form.register('correo')} error={e.correo?.message} maxLength={120} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Género (opcional)</span>
            <select className={selector} {...form.register('genero', vacioAUndefined)}>
              <option value="">Sin indicar</option>
              {Object.entries(GENEROS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <Campo etiqueta="Fecha de nacimiento (opcional)" type="date" {...form.register('fecha_nacimiento', vacioAUndefined)} error={e.fecha_nacimiento?.message} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Cargo</span>
            <select className={selector} {...form.register('cargo_id', { setValueAs: (v) => Number(v) || undefined })} aria-invalid={!!e.cargo_id}>
              <option value="">Elige el cargo…</option>
              {opciones.cargos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            {e.cargo_id && <span className="text-sm text-red-700">{e.cargo_id.message}</span>}
          </label>
          <Campo etiqueta="Fecha de contratación" type="date" {...form.register('fecha_contratacion')} error={e.fecha_contratacion?.message} />
        </div>
        <p className="text-xs text-stone-500">El código de empleado (EMP-0XX) se asigna solo.</p>
        {registrar.isError && <Mensaje tipo="error">{registrar.error.message}</Mensaje>}
        <Boton type="submit" disabled={registrar.isPending}>{registrar.isPending ? 'Guardando…' : 'Registrar empleado'}</Boton>
      </form>
    </Tarjeta>
  );
}
