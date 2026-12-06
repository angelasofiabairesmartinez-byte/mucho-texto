// RF-19.1 Gestión de proveedores: buscar, registrar, editar y eliminar.
// El formulario usa el esquema Zod DatosProveedor de packages/shared.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DatosProveedor, type Proveedor } from '@muchotexto/shared';
import { useEditarProveedor, useEliminarProveedor, useProveedores, useRegistrarProveedor } from '../../api/comprasProveedores';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Vacio } from '../../ui/Vacio';
import { Cargando } from '../../ui/Cargando';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';

const vacioAUndefined = { setValueAs: (v: string) => v?.trim() || undefined };

export function Proveedores({ nuevaCompra }: { nuevaCompra: (proveedorId: number) => void }) {
  const [texto, setTexto] = useState('');
  const [abierto, setAbierto] = useState<Proveedor | 'nuevo' | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const lista = useProveedores(texto);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4">
        <Tarjeta titulo="Buscar proveedor" accion={<Boton type="button" onClick={() => { setAbierto('nuevo'); setExito(null); }}>+ Nuevo proveedor</Boton>}>
          <input
            type="search"
            aria-label="Buscar proveedor"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Nombre, teléfono, correo o ciudad"
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          />
        </Tarjeta>

        <Tarjeta titulo={lista.data ? `${lista.data.length} ${lista.data.length === 1 ? 'proveedor' : 'proveedores'}` : 'Proveedores'}>
          {lista.isPending && <Cargando />}
          {lista.isError && <Mensaje tipo="error">{lista.error.message}</Mensaje>}
          {lista.data?.length === 0 && <Vacio emoji="🔍">Ese proveedor no nos ha vendido ni un lápiz.</Vacio>}
          {!!lista.data?.length && (
            <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
              {lista.data.map((p) => {
                const actual = abierto !== 'nuevo' && abierto?.proveedor_id === p.proveedor_id;
                return (
                  <li key={p.proveedor_id}>
                    <button
                      type="button"
                      onClick={() => { setAbierto(p); setExito(null); }}
                      aria-current={actual}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left ${actual ? 'bg-stone-100' : 'hover:bg-stone-50'}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{p.nombre}</p>
                        <p className="truncate text-xs text-stone-500">{[p.telefono, p.correo].filter(Boolean).join(' · ') || 'Sin datos de contacto'}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <Etiqueta tono={p.compras > 0 ? 'info' : 'neutro'}>{p.compras} {p.compras === 1 ? 'compra' : 'compras'}</Etiqueta>
                        {p.ultima_compra && <p className="mt-1 text-xs text-stone-500">Última: {fecha(p.ultima_compra)}</p>}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Tarjeta>
      </div>

      <div className="space-y-4">
        {exito && <Mensaje tipo="exito">{exito}</Mensaje>}
        {abierto === null ? (
          <Mensaje>Elige un proveedor para ver o editar sus datos, o registra uno nuevo.</Mensaje>
        ) : (
          <FormularioProveedor
            key={abierto === 'nuevo' ? 'nuevo' : abierto.proveedor_id}
            proveedor={abierto === 'nuevo' ? undefined : abierto}
            nuevaCompra={nuevaCompra}
            alTerminar={(mensaje, guardado) => {
              setAbierto(guardado ?? null);
              setExito(mensaje ?? null);
            }}
          />
        )}
      </div>
    </div>
  );
}

type PropsFormulario = {
  proveedor?: Proveedor; // si viene, se edita; si no, se registra
  nuevaCompra: (proveedorId: number) => void;
  alTerminar: (mensaje?: string, guardado?: Proveedor) => void;
};

function FormularioProveedor({ proveedor, nuevaCompra, alTerminar }: PropsFormulario) {
  const editando = !!proveedor;
  const registrar = useRegistrarProveedor();
  const editar = useEditarProveedor(proveedor?.proveedor_id ?? 0);
  const eliminar = useEliminarProveedor();
  const guardar = editando ? editar : registrar;
  const [confirmar, setConfirmar] = useState(false);

  const form = useForm<DatosProveedor>({
    resolver: zodResolver(DatosProveedor),
    defaultValues: proveedor
      ? { nombre: proveedor.nombre, telefono: proveedor.telefono ?? undefined, correo: proveedor.correo ?? undefined, direccion: proveedor.direccion ?? undefined }
      : undefined,
  });
  const e = form.formState.errors;

  const enviar = form.handleSubmit((datos) =>
    guardar.mutate(datos, {
      onSuccess: (p) => alTerminar(editando ? 'Datos del proveedor guardados.' : `Proveedor #${p.proveedor_id} registrado.`, p),
    }),
  );

  return (
    <Tarjeta
      titulo={editando ? proveedor.nombre : 'Nuevo proveedor'}
      accion={<button type="button" className="text-sm underline" onClick={() => alTerminar()}>Cerrar</button>}
    >
      <form onSubmit={enviar} className="space-y-3" noValidate>
        <Campo etiqueta="Nombre" {...form.register('nombre')} error={e.nombre?.message} maxLength={100} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo etiqueta="Teléfono (opcional)" type="tel" placeholder="+504 2222-3333" {...form.register('telefono', vacioAUndefined)} error={e.telefono?.message} maxLength={25} />
          <Campo etiqueta="Correo (opcional)" type="email" {...form.register('correo', vacioAUndefined)} error={e.correo?.message} maxLength={120} />
        </div>
        <Campo etiqueta="Dirección (opcional)" {...form.register('direccion', vacioAUndefined)} error={e.direccion?.message} maxLength={180} />

        {guardar.isError && <Mensaje tipo="error">{guardar.error.message}</Mensaje>}
        <div className="flex flex-wrap gap-2">
          <Boton type="submit" disabled={guardar.isPending}>{guardar.isPending ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar proveedor'}</Boton>
          {editando && (
            <button type="button" className="rounded-xl border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50" onClick={() => nuevaCompra(proveedor.proveedor_id)}>
              Nueva compra a este proveedor
            </button>
          )}
        </div>
      </form>

      {editando && (
        <div className="mt-4 border-t border-stone-200 pt-3">
          <p className="text-sm text-stone-600">
            {proveedor.compras > 0
              ? `Tiene ${proveedor.compras} ${proveedor.compras === 1 ? 'compra registrada' : 'compras registradas'}: no se puede eliminar para no perder el historial.`
              : 'Este proveedor no tiene compras, así que se puede eliminar.'}
          </p>
          {eliminar.isError && <div className="mt-2"><Mensaje tipo="error">{eliminar.error.message}</Mensaje></div>}
          {proveedor.compras === 0 &&
            (confirmar ? (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">¿Seguro que quieres eliminarlo?</span>
                <Boton
                  type="button"
                  variante="confirmarPeligro"
                  disabled={eliminar.isPending}
                  onClick={() => eliminar.mutate(proveedor.proveedor_id, { onSuccess: () => alTerminar(`Proveedor "${proveedor.nombre}" eliminado.`) })}
                >
                  Sí, eliminar
                </Boton>
                <button type="button" className="text-sm underline" onClick={() => setConfirmar(false)}>No</button>
              </div>
            ) : (
              <button type="button" className="mt-2 text-sm text-red-700 underline" onClick={() => setConfirmar(true)}>Eliminar proveedor</button>
            ))}
        </div>
      )}
    </Tarjeta>
  );
}
