// Pestaña "Préstamo" · RF-14.1, RF-14.2, RF-14.3, RF-14.4, RF-14.5
// Formulario con React Hook Form + el MISMO esquema Zod que valida la API (packages/shared).
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegistrarPrestamo, type EjemplarMostrador } from '@muchotexto/shared';
import { useBuscarEjemplar, useClienteMostrador, useRegistrarPrestamo } from '../../api/prestamos';
import { Boton } from '../../ui/Boton';
import { Campo } from '../../ui/Campo';
import { EscanerCodigo, leerCarnet, type Carnet } from '../../ui/EscanerCodigo';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';
import { TarjetaCliente } from './TarjetaCliente';

const vacio = { ejemplares: [] as number[], observacion: undefined };

export function Prestamo() {
  const form = useForm<RegistrarPrestamo>({ resolver: zodResolver(RegistrarPrestamo), defaultValues: vacio });
  const { errors } = form.formState;
  const ids = form.watch('ejemplares');

  // Cómo se identificó al cliente: QR del carnet o número escrito
  const [carnet, setCarnet] = useState<Carnet | null>(null);

  // Datos para mostrar cada libro de la lista (el formulario solo guarda los ids)
  const [detalles, setDetalles] = useState<Record<number, EjemplarMostrador>>({});
  const [aviso, setAviso] = useState<string | null>(null);

  const cliente = useClienteMostrador(carnet);

  // Cuando llega el cliente, su id pasa al formulario del préstamo
  const clienteEncontrado = cliente.data?.cliente_id;
  useEffect(() => {
    if (clienteEncontrado) form.setValue('clienteId', clienteEncontrado);
  }, [clienteEncontrado, form]);
  const buscar = useBuscarEjemplar();
  const registrar = useRegistrarPrestamo();

  function empezarDeNuevo(nuevo: Carnet | null = null) {
    setCarnet(nuevo);
    form.reset(vacio);
    setDetalles({});
    setAviso(null);
    registrar.reset();
  }

  // RF-14.1 Identificar al cliente (QR del carnet "MT-CRED-15" o número de cliente escrito)
  function identificar(codigo: string) {
    const leido = leerCarnet(codigo);
    if (!leido) return setAviso(`"${codigo}" no es un carnet válido. Escanea el QR del carnet o escribe el número del cliente.`);
    empezarDeNuevo(leido);
  }

  // RF-14.3 Agregar ejemplares
  function agregar(codigo: string) {
    setAviso(null);
    registrar.reset();
    buscar.mutate(codigo, {
      onSuccess: (e) => {
        const actuales = form.getValues('ejemplares');
        if (actuales.includes(e.ejemplar_id)) return setAviso(`"${e.titulo}" ya está en la lista.`);
        // Un ejemplar Reservado solo se presta al cliente que lo apartó
        const apartadoParaEl = cliente.data?.apartados.some((a) => a.ejemplar_id === e.ejemplar_id) ?? false;
        if (e.estado !== 'Disponible' && !(e.estado === 'Reservado' && apartadoParaEl))
          return setAviso(`"${e.titulo}" no se puede prestar: está ${e.estado.toLowerCase()}.`);
        setDetalles((d) => ({ ...d, [e.ejemplar_id]: e }));
        form.setValue('ejemplares', [...actuales, e.ejemplar_id], { shouldValidate: form.formState.isSubmitted });
      },
      onError: (err) => setAviso(err.message),
    });
  }

  function quitar(id: number) {
    form.setValue('ejemplares', form.getValues('ejemplares').filter((x) => x !== id), { shouldValidate: form.formState.isSubmitted });
  }

  // RF-14.4 Registrar préstamo
  const enviar = form.handleSubmit((datos) =>
    registrar.mutate(datos, {
      onSuccess: () => form.reset({ ...vacio, clienteId: datos.clienteId }),
    }),
  );

  const puedePrestar = cliente.data?.puede_prestar === true;

  return (
    <div className="space-y-4">
      {/* Paso 1: cliente */}
      {carnet === null ? (
        <Tarjeta titulo="1. Cliente">
          <EscanerCodigo etiqueta="Carnet del cliente" placeholder="Escanea el QR o escribe el número del cliente" onCodigo={identificar} />
        </Tarjeta>
      ) : (
        <>
          {cliente.isPending && <Mensaje>Buscando cliente…</Mensaje>}
          {cliente.isError && (
            <Mensaje tipo="error">
              {cliente.error.message}{' '}
              <button type="button" className="underline" onClick={() => empezarDeNuevo()}>Intentar con otro</button>
            </Mensaje>
          )}
          {cliente.data && <TarjetaCliente cliente={cliente.data} cambiar={() => empezarDeNuevo()} />}
        </>
      )}

      {/* Paso 2: ejemplares (solo si el cliente puede prestar) */}
      {puedePrestar && (
        <Tarjeta titulo="2. Libros a prestar">
          <div className="space-y-3">
            {/* Lo que el cliente apartó en línea o reservó: se agrega con un toque */}
            {(cliente.data?.apartados.length ?? 0) > 0 && (
              <div className="rounded-xl border border-borde bg-campo p-3">
                <p className="mb-2 text-sm font-semibold text-etiqueta">Apartados para este cliente</p>
                <ul className="space-y-2">
                  {cliente.data!.apartados.map((a) => (
                    <li key={a.reserva_id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{a.titulo}</p>
                        <p className="text-xs text-sub">
                          {a.tipo === 'S' ? 'Solicitud en línea' : 'Reserva'} · Ejemplar {a.codigo_barras}
                          {a.sucursal ? ` · ${a.sucursal}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={ids.includes(a.ejemplar_id) || buscar.isPending}
                        onClick={() => agregar(a.codigo_barras)}
                        className="rounded-lg border border-borde px-3 py-1 text-sm disabled:opacity-50"
                      >
                        {ids.includes(a.ejemplar_id) ? 'En la lista' : 'Agregar'}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <EscanerCodigo
              etiqueta="Código del ejemplar"
              placeholder="Escanea el código de barras o escribe el número"
              textoBoton="Agregar"
              ocupado={buscar.isPending}
              onCodigo={agregar}
            />

            <form onSubmit={enviar} className="space-y-3">
              {ids.length === 0 ? (
                <p className="text-sm text-stone-500">Todavía no hay libros en la lista.</p>
              ) : (
                <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
                  {ids.map((id) => (
                    <li key={id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{detalles[id]?.titulo ?? `Ejemplar #${id}`}</p>
                        <p className="text-xs text-stone-500">Ejemplar #{id} · {detalles[id]?.codigo_barras}</p>
                      </div>
                      <button type="button" onClick={() => quitar(id)} className="text-sm text-red-700 underline">
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {errors.ejemplares && <p className="text-sm text-red-700">{errors.ejemplares.message}</p>}

              <Campo
                etiqueta="Observación (opcional)"
                maxLength={200}
                error={errors.observacion?.message}
                {...form.register('observacion', { setValueAs: (v: string) => v?.trim() || undefined })}
              />

              <Boton type="submit" disabled={registrar.isPending}>
                {registrar.isPending ? 'Guardando…' : `Registrar préstamo (${ids.length})`}
              </Boton>
            </form>
          </div>
        </Tarjeta>
      )}

      <div aria-live="polite" className="space-y-2">
        {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
        {errors.clienteId && <Mensaje tipo="error">{errors.clienteId.message}</Mensaje>}
        {registrar.isError && <Mensaje tipo="error">{registrar.error.message}</Mensaje>}
        {registrar.isSuccess && (
          <Mensaje tipo="exito">
            Préstamo <strong>#{registrar.data.prestamo_id}</strong> registrado. Debe devolverse a más tardar el{' '}
            <strong>{fecha(registrar.data.fecha_vencimiento)}</strong>.{' '}
            <button type="button" className="underline" onClick={() => empezarDeNuevo()}>Atender a otro cliente</button>
          </Mensaje>
        )}
      </div>
    </div>
  );
}
