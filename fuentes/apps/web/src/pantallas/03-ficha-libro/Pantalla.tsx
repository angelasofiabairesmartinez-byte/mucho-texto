// Pantalla 03 · Ficha del libro (Bloque 3)
// RF-03.1 Información · RF-03.2 Disponibilidad · RF-03.3 a RF-03.7 Acciones
// RF-03.8 Lista de deseos · RF-03.9 Reseñas
// Datos reales: GET /api/libros/:id (contrato en packages/shared/src/cliente.ts).
import { Link, useParams } from 'react-router';
import { useAlternarDeseo, useFicha } from '../../api/ficha';
import { ArrowLeft, Heart } from 'lucide-react';
import { Boton } from '../../ui/Boton';
import { Cargando } from '../../ui/Cargando';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Portada } from '../../ui/Portada';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, lista } from '../../ui/formato';
import { Acciones } from './Acciones';
import { EnLaWeb } from './EnLaWeb';
import { Resenas } from './Resenas';

export function FichaLibro() {
  const id = Number(useParams().id);
  const ficha = useFicha(id);
  const deseo = useAlternarDeseo(id);

  if (!Number.isInteger(id) || id <= 0) return <Mensaje tipo="error">Libro no válido.</Mensaje>;
  if (ficha.isPending) return <Cargando tipo="libro" />;
  if (ficha.isError) return <Mensaje tipo="error">{ficha.error.message}</Mensaje>;

  const libro = ficha.data;
  const disponibles = libro.disponibilidad.reduce((s, d) => s + d.disponibles, 0);
  const enDeseos = libro.cliente?.en_lista_deseos ?? false;

  const datos: [string, string | number | null][] = [
    ['Editorial', libro.editorial],
    ['Edición', [libro.numero_edicion, libro.anio_publicacion].filter(Boolean).join(' · ') || null],
    ['Idioma', libro.idioma],
    ['Formato', libro.formato],
    ['ISBN', libro.isbn],
  ];

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-dorado hover:underline">
        <ArrowLeft size={15} /> Volver al catálogo
      </Link>

      <div className="grid items-start gap-6 md:grid-cols-[13rem_1fr] xl:grid-cols-[15rem_1fr_20rem]">
        <div className="flex flex-col items-center gap-3 md:items-stretch">
          <Portada titulo={libro.titulo} ruta={libro.ruta_portada} autor={libro.autores ?? undefined} className="aspect-[2/3] w-44 md:w-full" />
          {/* RF-03.8 Lista de deseos */}
          {libro.cliente && (
            <Boton variante="secundario" onClick={() => deseo.mutate(!enDeseos)} disabled={deseo.isPending} aria-pressed={enDeseos} className="w-full">
              <Heart size={16} className={enDeseos ? 'fill-red-600 text-red-600' : ''} />
              {enDeseos ? 'Quitar de la lista de deseos' : 'Agregar a la lista de deseos'}
            </Boton>
          )}
        </div>

        {/* RF-03.1 Información del libro */}
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {lista(libro.categorias).map((c) => <Etiqueta key={c}>{c}</Etiqueta>)}
            {libro.tiene_texto && <Etiqueta tono="info">Digital</Etiqueta>}
            {libro.tiene_audio && <Etiqueta tono="exito">Audiolibro</Etiqueta>}
          </div>
          <div>
            <h1 className="text-[2rem] leading-tight">{libro.titulo}</h1>
            <p className="mt-1 text-[15px] text-sub">{libro.autores ?? 'Autor desconocido'}</p>
          </div>
          {libro.descripcion && <p className="text-[15px] leading-relaxed">{libro.descripcion}</p>}
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 rounded-2xl border border-borde bg-tarjeta px-5 py-2 text-sm shadow-suave">
            {datos.filter(([, v]) => v !== null && v !== '').map(([k, v]) => (
              <div key={k} className="contents [&:not(:last-child)>*]:border-b [&>*]:border-borde [&>*]:py-2.5">
                <dt className="text-sub">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="xl:hidden">
            <Lateral libro={libro} disponibles={disponibles} />
          </div>
          <Resenas libro={libro} />
        </section>

        <aside className="hidden space-y-4 xl:block">
          <Lateral libro={libro} disponibles={disponibles} />
        </aside>
      </div>
    </div>
  );
}

function Lateral({ libro, disponibles }: { libro: NonNullable<ReturnType<typeof useFicha>['data']>; disponibles: number }) {
  return (
    <div className="space-y-4">
      <Tarjeta>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="font-serif text-2xl font-semibold text-titulo">{dinero(libro.precio_venta)}</span>
          <Etiqueta tono={disponibles > 0 ? 'exito' : 'aviso'}>{disponibles > 0 ? `${disponibles} disponibles` : 'Sin ejemplares'}</Etiqueta>
        </div>
        <Acciones libro={libro} />
      </Tarjeta>
      {/* RF-03.2 Disponibilidad */}
      <Tarjeta titulo="Disponibilidad">
        <ul className="divide-y divide-stone-100 text-sm">
          {libro.disponibilidad.map((s) => (
            <li key={s.sucursal_id} className="flex justify-between py-2">
              <span>{s.sucursal}</span>
              <b className={s.disponibles ? '' : 'font-normal text-sub'}>{s.disponibles}</b>
            </li>
          ))}
        </ul>
        {libro.cliente && (
          <p className="mt-2 text-sm text-sub">
            Tienes {libro.cliente.prestamos_activos} de {libro.cliente.limite_prestamos} préstamos en uso.
          </p>
        )}
      </Tarjeta>
      <EnLaWeb libroId={libro.libro_id} />
    </div>
  );
}
