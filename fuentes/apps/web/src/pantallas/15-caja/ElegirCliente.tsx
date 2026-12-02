// RF-15.2 · Identificar al cliente con el QR del carnet ("MT-CRED-102") o su número.
// Lo usan las pestañas Venta (opcional: consumidor final) y Multas (obligatorio).
import { useEffect, useState, type FormEvent } from 'react';
import type { ClienteCaja } from '@muchotexto/shared';
import { leerCodigoCliente, useClienteCaja } from '../../api/caja';
import { Boton } from '../../ui/Boton';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { dinero } from '../../ui/formato';

type Props = {
  onCliente: (cliente: ClienteCaja | null) => void;
  opcional?: boolean; // en la venta se puede vender sin cliente
  codigoInicial?: string;
};

export function ElegirCliente({ onCliente, opcional = false, codigoInicial = '' }: Props) {
  const [texto, setTexto] = useState(codigoInicial);
  const [codigo, setCodigo] = useState(() => leerCodigoCliente(codigoInicial));
  const [aviso, setAviso] = useState<string | null>(null);
  const cliente = useClienteCaja(codigo);

  // Avisa a la pestaña cuál es el cliente (o que ya no hay)
  const encontrado = cliente.data ?? null;
  useEffect(() => onCliente(encontrado), [encontrado, onCliente]);

  function buscar(e: FormEvent) {
    e.preventDefault();
    const leido = leerCodigoCliente(texto);
    if (!leido) return setAviso(`"${texto}" no es válido. Escanea el QR del carnet o escribe el número del cliente.`);
    setAviso(null);
    setCodigo(leido);
  }

  function cambiar() {
    setCodigo(null);
    setTexto('');
  }

  if (encontrado) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-stone-200 bg-stone-50 px-3 py-2">
        <div className="min-w-0">
          <p className="font-medium">{encontrado.nombre}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span>Cliente #{encontrado.cliente_id}</span>
            <Etiqueta tono="info">{encontrado.tipo_cliente}</Etiqueta>
            {encontrado.multas_pendientes > 0 && (
              <Etiqueta tono="aviso">Multas: {dinero(encontrado.multas_pendientes)}</Etiqueta>
            )}
          </div>
        </div>
        <button type="button" onClick={cambiar} className="text-sm text-stone-600 underline hover:text-stone-900">
          {opcional ? 'Quitar cliente' : 'Cambiar cliente'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <form onSubmit={buscar} className="flex gap-2">
        <label className="sr-only" htmlFor="cliente-caja">Carnet o número del cliente</label>
        <input
          id="cliente-caja"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escanea el QR del carnet o escribe el número del cliente"
          className="min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
        />
        <Boton type="submit" disabled={!texto.trim() || cliente.isFetching}>
          {cliente.isFetching ? 'Buscando…' : 'Buscar'}
        </Boton>
      </form>
      {opcional && <p className="text-xs text-stone-500">Si no das un cliente, la factura sale a nombre de Consumidor final.</p>}
      {aviso && <Mensaje tipo="error">{aviso}</Mensaje>}
      {cliente.isError && <Mensaje tipo="error">{cliente.error.message}</Mensaje>}
    </div>
  );
}
