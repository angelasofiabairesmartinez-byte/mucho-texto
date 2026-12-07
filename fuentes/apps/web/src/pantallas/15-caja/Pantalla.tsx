// Pantalla 15 · Caja (Bloque 4)
// RF-15.1 Agregar libros · RF-15.2 Cliente de la venta · RF-15.3 Descuentos e impuestos
// RF-15.4 Formas de pago · RF-15.5 Cobrar y emitir factura · RF-15.6 Cobro de multas
// RF-15.7 Consultar factura
import { useState } from 'react';
import { useOpcionesCaja } from '../../api/caja';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { ConsultarFactura } from './ConsultarFactura';
import { Multas } from './Multas';
import { Venta } from './Venta';

const pestanas = [
  { id: 'venta', texto: 'Venta' },
  { id: 'multas', texto: 'Multas' },
  { id: 'factura', texto: 'Consultar factura' },
] as const;

export function Caja() {
  const [activa, setActiva] = useState<(typeof pestanas)[number]['id']>('venta');
  // Desde la venta se puede saltar a cobrar las multas del mismo cliente
  const [multasDe, setMultasDe] = useState<{ codigo: string; vez: number } | null>(null);
  const opciones = useOpcionesCaja();

  if (opciones.isPending) return <Cargando />;
  if (opciones.isError) return <Mensaje tipo="error">{opciones.error.message}</Mensaje>;

  return (
    <div className="max-w-6xl space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-semibold">Caja</h1>
          <p className="text-sm text-stone-500">{opciones.data.sucursal.nombre}</p>
        </div>
        <div role="tablist" aria-label="Tipo de cobro" className="inline-flex rounded-xl border border-stone-300 bg-white p-1">
          {pestanas.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activa === p.id}
              onClick={() => setActiva(p.id)}
              className={`rounded px-4 py-1.5 text-sm ${activa === p.id ? 'bg-boton text-boton-texto' : 'text-stone-700'}`}
            >
              {p.texto}
            </button>
          ))}
        </div>
      </header>

      {/* Se dejan montadas las dos para no perder la venta a medias al cambiar de pestaña */}
      <div hidden={activa !== 'venta'}>
        <Venta
          opciones={opciones.data}
          onCobrarMultas={(clienteId) => {
            setMultasDe((m) => ({ codigo: String(clienteId), vez: (m?.vez ?? 0) + 1 }));
            setActiva('multas');
          }}
        />
      </div>
      <div hidden={activa !== 'multas'}>
        <Multas key={multasDe?.vez ?? 0} opciones={opciones.data} codigoInicial={multasDe?.codigo} />
      </div>
      <div hidden={activa !== 'factura'}>
        <ConsultarFactura />
      </div>
    </div>
  );
}
