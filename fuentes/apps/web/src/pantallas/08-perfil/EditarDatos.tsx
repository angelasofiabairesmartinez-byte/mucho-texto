// RF-08.5 Editar mis datos: correo, teléfonos (P: Personal; L: Laboral; F: Fijo) y contraseña.
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { EditarPerfil, type PerfilCliente } from '@muchotexto/shared';
import { useEditarPerfil } from '../../api/cuenta';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';

const CambioContrasena = z
  .object({
    actual: z.string().min(1, 'Escribe tu contraseña actual'),
    nueva: z.string().min(8, 'Mínimo 8 caracteres'),
    repetir: z.string(),
  })
  .refine((d) => d.nueva === d.repetir, { message: 'Las contraseñas no coinciden', path: ['repetir'] });
type CambioContrasena = z.infer<typeof CambioContrasena>;

const tipos = { P: 'Personal', L: 'Laboral', F: 'Fijo' } as const;
const campo = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm';
const error = (m?: string) => (m ? <p className="mt-1 text-xs text-red-700">{m}</p> : null);

export function EditarDatos({ perfil, alTerminar }: { perfil: PerfilCliente; alTerminar: () => void }) {
  const editar = useEditarPerfil();
  const form = useForm<EditarPerfil>({
    resolver: zodResolver(EditarPerfil),
    defaultValues: { correo: perfil.correo ?? '', telefonos: perfil.telefonos.map(({ numero, tipo }) => ({ numero, tipo })) },
  });
  const telefonos = useFieldArray({ control: form.control, name: 'telefonos' });
  const e = form.formState.errors;

  const clave = useForm<CambioContrasena>({ resolver: zodResolver(CambioContrasena), defaultValues: { actual: '', nueva: '', repetir: '' } });
  const [claveEstado, setClaveEstado] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  // Better Auth cambia la contraseña en su tabla auth_account.
  async function cambiarContrasena(d: CambioContrasena) {
    setClaveEstado(null);
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: d.actual, newPassword: d.nueva, revokeOtherSessions: true }),
    }).catch(() => null);
    if (res?.ok) {
      clave.reset();
      setClaveEstado({ tipo: 'exito', texto: 'Contraseña actualizada.' });
    } else {
      setClaveEstado({ tipo: 'error', texto: 'No se pudo cambiar la contraseña. Revisa tu contraseña actual.' });
    }
  }

  return (
    <div className="space-y-4">
      <Tarjeta titulo="Editar mis datos">
        <form className="space-y-4" onSubmit={form.handleSubmit((d) => editar.mutate(d, { onSuccess: alTerminar }))} noValidate>
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-etiqueta">Correo</span>
            <input type="email" className={campo} {...form.register('correo')} />
            {error(e.correo?.message)}
          </label>

          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm text-stone-600">Teléfonos</legend>
            {telefonos.fields.map((t, i) => (
              <div key={t.id} className="flex items-start gap-2">
                <div className="flex-1">
                  <input aria-label={`Teléfono ${i + 1}`} className={campo} placeholder="+504 9999-9999" {...form.register(`telefonos.${i}.numero`)} />
                  {error(e.telefonos?.[i]?.numero?.message)}
                </div>
                <select aria-label={`Tipo del teléfono ${i + 1}`} className={`${campo} w-32`} {...form.register(`telefonos.${i}.tipo`)}>
                  {Object.entries(tipos).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                </select>
                <button type="button" aria-label={`Quitar teléfono ${i + 1}`} className="px-2 py-2 text-stone-400 hover:text-red-700" onClick={() => telefonos.remove(i)}>✕</button>
              </div>
            ))}
            {telefonos.fields.length < 3 && (
              <button type="button" className="text-sm underline" onClick={() => telefonos.append({ numero: '', tipo: 'P' })}>+ Agregar teléfono</button>
            )}
            {error(e.telefonos?.message)}
          </fieldset>

          {editar.isError && <Mensaje tipo="error">{editar.error.message}</Mensaje>}
          <div className="flex gap-2">
            <Boton type="submit" disabled={editar.isPending}>{editar.isPending ? 'Guardando…' : 'Guardar cambios'}</Boton>
            <button type="button" className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm" onClick={alTerminar}>Cancelar</button>
          </div>
        </form>
      </Tarjeta>

      <Tarjeta titulo="Cambiar contraseña">
        <form className="grid gap-3 sm:grid-cols-3" onSubmit={clave.handleSubmit(cambiarContrasena)} noValidate>
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-etiqueta">Actual</span>
            <input type="password" autoComplete="current-password" className={campo} {...clave.register('actual')} />
            {error(clave.formState.errors.actual?.message)}
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-etiqueta">Nueva</span>
            <input type="password" autoComplete="new-password" className={campo} {...clave.register('nueva')} />
            {error(clave.formState.errors.nueva?.message)}
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-semibold text-etiqueta">Repetir nueva</span>
            <input type="password" autoComplete="new-password" className={campo} {...clave.register('repetir')} />
            {error(clave.formState.errors.repetir?.message)}
          </label>
          <div className="sm:col-span-3 space-y-2">
            {claveEstado && <Mensaje tipo={claveEstado.tipo}>{claveEstado.texto}</Mensaje>}
            <Boton type="submit" disabled={clave.formState.isSubmitting}>{clave.formState.isSubmitting ? 'Cambiando…' : 'Cambiar contraseña'}</Boton>
          </div>
        </form>
      </Tarjeta>
    </div>
  );
}
