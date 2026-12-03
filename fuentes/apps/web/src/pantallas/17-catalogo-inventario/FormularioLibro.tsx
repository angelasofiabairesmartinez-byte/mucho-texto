// RF-17.1 Registro de libros · RF-17.2 Edición de libros
// Un solo formulario para los dos casos, con el esquema Zod DatosLibro de packages/shared.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DatosLibro, type LibroDetalle } from '@muchotexto/shared';
import { useEditarLibro, useOpcionesInventario, useRegistrarLibro } from '../../api/inventario';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';

const selector = 'w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm';
const vacioAUndefined = { setValueAs: (v: string) => v?.trim() || undefined };
const numero = { setValueAs: (v: string) => (v === '' || v === undefined ? undefined : Number(v)) };
const id = { setValueAs: (v: string) => Number(v) || undefined };

type Props = {
  libro?: LibroDetalle; // si viene, se edita; si no, se registra
  alTerminar: (resultado?: { id: number; mensaje: string }) => void;
};

export function FormularioLibro({ libro, alTerminar }: Props) {
  const editando = !!libro;
  const opciones = useOpcionesInventario();
  const registrar = useRegistrarLibro();
  const editar = useEditarLibro(libro?.libro_id ?? 0);
  const guardar = editando ? editar : registrar;

  const form = useForm<DatosLibro>({
    resolver: zodResolver(DatosLibro),
    // Al editar, el formulario empieza con los datos actuales del libro
    defaultValues: libro
      ? {
          titulo: libro.titulo,
          descripcion: libro.descripcion,
          autores: libro.autores,
          categoria_id: libro.categoria_id,
          isbn: libro.isbn,
          numero_edicion: libro.numero_edicion,
          anio_publicacion: libro.anio_publicacion,
          editorial_id: libro.editorial_id,
          idioma_id: libro.idioma_id,
          formato_libro_id: libro.formato_libro_id,
          precio_venta: libro.precio_venta,
          permite_digital: libro.permite_digital,
        }
      : { permite_digital: false, idioma_id: 1 },
  });
  const e = form.formState.errors;

  const enviar = form.handleSubmit((datos) => {
    if (editando) {
      editar.mutate(datos, { onSuccess: (l) => alTerminar({ id: l.libro_id, mensaje: 'Datos del libro guardados.' }) });
    } else {
      registrar.mutate(datos, {
        onSuccess: (l) => alTerminar({ id: l.libro_id, mensaje: `Libro #${l.libro_id} registrado. Ahora agrega sus ejemplares o registra una entrada de stock.` }),
      });
    }
  });

  const lista = (nombre: 'categoria_id' | 'editorial_id' | 'idioma_id' | 'formato_libro_id', etiqueta: string, items?: { id: number; nombre: string }[]) => (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{etiqueta}</span>
      <select className={selector} {...form.register(nombre, id)}>
        <option value="">Elige uno…</option>
        {items?.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
      </select>
      {e[nombre] && <span className="text-sm text-red-700">{e[nombre].message}</span>}
    </label>
  );

  return (
    <Tarjeta
      titulo={editando ? 'Editar libro' : 'Nuevo libro'}
      accion={<button type="button" className="text-sm underline" onClick={() => alTerminar()}>Cancelar</button>}
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm text-stone-600">Datos del libro</legend>
          <div className="sm:col-span-2">
            <Campo etiqueta="Título" maxLength={180} error={e.titulo?.message} {...form.register('titulo')} />
          </div>
          <div className="sm:col-span-2">
            <Campo etiqueta="Autores (separados por coma)" maxLength={300} placeholder="Ej. Luis Zelaya, Karla Mejía" error={e.autores?.message} {...form.register('autores')} />
          </div>
          {lista('categoria_id', 'Categoría', opciones.data?.categorias)}
          <Campo etiqueta="Precio de venta (opcional)" type="number" min={0} step="0.01" inputMode="decimal" error={e.precio_venta?.message} {...form.register('precio_venta', numero)} />
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-sm font-medium">Descripción (opcional)</span>
            <textarea rows={3} maxLength={1000} className={selector} {...form.register('descripcion', vacioAUndefined)} />
            {e.descripcion && <span className="text-sm text-red-700">{e.descripcion.message}</span>}
          </label>
        </fieldset>

        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm text-stone-600">Edición</legend>
          <Campo etiqueta="ISBN (opcional)" maxLength={20} placeholder="978-…" error={e.isbn?.message} {...form.register('isbn', vacioAUndefined)} />
          <div className="grid grid-cols-2 gap-2">
            <Campo etiqueta="Edición (opcional)" maxLength={30} placeholder="1.ª edición" error={e.numero_edicion?.message} {...form.register('numero_edicion', vacioAUndefined)} />
            <Campo etiqueta="Año (opcional)" type="number" inputMode="numeric" error={e.anio_publicacion?.message} {...form.register('anio_publicacion', numero)} />
          </div>
          {lista('editorial_id', 'Editorial', opciones.data?.editoriales)}
          {lista('idioma_id', 'Idioma', opciones.data?.idiomas)}
          {lista('formato_libro_id', 'Formato', opciones.data?.formatos)}
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" className="size-4" {...form.register('permite_digital')} />
            Se puede leer y escuchar en la biblioteca digital
          </label>
        </fieldset>

        {guardar.isError && <Mensaje tipo="error">{guardar.error.message}</Mensaje>}
        <Boton type="submit" disabled={guardar.isPending}>
          {guardar.isPending ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar libro'}
        </Boton>
      </form>
    </Tarjeta>
  );
}
