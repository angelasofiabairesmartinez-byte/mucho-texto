// Pestaña "Préstamo" · RF-14.1, RF-14.2, RF-14.3, RF-14.4, RF-14.5
import { useState } from 'react';
import { RegistrarPrestamo, type EjemplarMostrador } from '@muchotexto/shared';
import { useBuscarEjemplar, useClienteMostrador, useRegistrarPrestamo } from '../../api/prestamos';
import { Boton } from '../../ui/Boton';
import { EscanerCodigo, numeroDeCodigo } from '../../ui/EscanerCodigo';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { fecha } from '../../ui/formato';
import { TarjetaCliente } from './TarjetaCliente';

export function Prestamo() {
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [lista, setLista] = useState<EjemplarMostrador[]>([]);
  const [observacion, setObservacion] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);

  const cliente = useClienteMostrador(clienteId);
  const buscar = useBuscarEjemplar();
  const registrar = useRegistrarPrestamo();

  function empezarDeNuevo(nuevoCliente: number | null) {
    setClienteId(nuevoCliente);
    setLista([]);
    setObservacion('');
    setAviso(null);
    registrar.reset();
  }

  // RF-14.1 Identificar al cliente (QR del carnet o número escrito)
  function identificar(codigo: string) {
    const id = numeroDeCodigo(codigo);
    if (id === null) return setAviso('Ese código no tiene un número de cliente.');
    empezarDeNuevo(id);
  }

  // RF-14.3 Agregar ejemplares
  function agregar(codigo: string) {
    setAviso(null);
    registrar.reset();
    buscar.mutate(codigo, {
      onSuccess: (e) => {
        if (lista.some((x) => x.ejemplar_id === e.ejemplar_id)) return setAviso(`"${e.titulo}" ya está en la lista.`);
        if (e.estado !== 'Disponible') return setAviso(`"${e.titulo}" no se puede prestar: está ${e.estado.toLowerCase()}.`);
        setLista((l) => [...l, e]);
      },
      onError: (err) => setAviso(err.message),
    });
  }

  // RF-14.4 Registrar préstamo (se valida con el mismo esquema que usa la API)
  function registrarPrestamo() {
    const datos = RegistrarPrestamo.safeParse({
      clienteId,
      ejemplares: lista.map((e) => e.ejemplar_id),
      observacion: observacion.trim() || undefined,
    });
    if (!datos.success) return setAviso(datos.error.issues[0]?.message ?? 'Revisa los datos.');
    registrar.mutate(datos.data, {
      onSuccess: () => {
        setLista([]);
        setObservacion('');
      },
    });
  }

  const puedePrestar = cliente.data?.puede_prestar === true;

  return (
    <div className="space-y-4">
      {/* Paso 1: cliente */}
      {clienteId === null ? (
        <Tarjeta titulo="1. Cliente">
          <EscanerCodigo etiqueta="Carnet del cliente" placeholder="Escanea el QR o escribe el número" onCodigo={identificar} />
        </Tarjeta>
      ) : (
        <>
          {cliente.isPending && <Mensaje>Buscando cliente…</Mensaje>}
          {cliente.isError && (
            <Mensaje tipo="error">
              {cliente.error.message}{' '}
              <button type="button" className="underline" onClick={() => empezarDeNuevo(null)}>Intentar con otro</button>
            </Mensaje>
          )}
          {cliente.data && <TarjetaCliente cliente={cliente.data} cambiar={() => empezarDeNuevo(null)} />}
        </>
      )}

      {/* Paso 2: ejemplares (solo si el cliente puede prestar) */}
      {puedePrestar && (
        <Tarjeta titulo="2. Libros a prestar">
          <div className="space-y-3">
            <EscanerCodigo
              etiqueta="Código del ejemplar"
              placeholder="Escanea el código de barras o escribe el número"
              textoBoton="Agregar"
              ocupado={buscar.isPending}
              onCodigo={agregar}
            />

            {lista.length === 0 ? (
              <p className="text-sm text-stone-500">Todavía no hay libros en la lista.</p>
            ) : (
              <ul className="divide-y divide-stone-100 rounded-md border border-stone-200">
                {lista.map((e) => (
                  <li key={e.ejemplar_id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{e.titulo}</p>
                      <p className="text-xs text-stone-500">Ejemplar #{e.ejemplar_id} · {e.codigo_barras}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLista((l) => l.filter((x) => x.ejemplar_id !== e.ejemplar_id))}
                      className="text-sm text-red-700 underline"
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <label className="block space-y-1">
              <span className="text-sm font-medium">Observación (opcional)</span>
              <input
                value={observacion}
                onChange={(e) => setObservacion(e.target.value)}
                maxLength={200}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
              />
            </label>

            <Boton type="button" onClick={registrarPrestamo} disabled={registrar.isPending || lista.length === 0}>
              {registrar.isPending ? 'Guardando…' : `Registrar préstamo (${lista.length})`}
            </Boton>
          </div>
        </Tarjeta>
      )}

      <div aria-live="polite" className="space-y-2">
        {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
        {registrar.isError && <Mensaje tipo="error">{registrar.error.message}</Mensaje>}
        {registrar.isSuccess && (
          <Mensaje tipo="exito">
            Préstamo <strong>#{registrar.data.prestamo_id}</strong> registrado. Debe devolverse a más tardar el{' '}
            <strong>{fecha(registrar.data.fecha_vencimiento)}</strong>.{' '}
            <button type="button" className="underline" onClick={() => empezarDeNuevo(null)}>Atender a otro cliente</button>
          </Mensaje>
        )}
      </div>
    </div>
  );
}
