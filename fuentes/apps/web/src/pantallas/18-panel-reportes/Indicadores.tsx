// RF-18.1 Indicadores: las cifras principales del negocio, según el filtro.
import type { FiltroPanel } from '@muchotexto/shared';
import { useIndicadores } from '../../api/panelReportes';
import { Mensaje } from '../../ui/Mensaje';
import { Cargando } from '../../ui/Cargando';
import { dinero } from '../../ui/formato';

const numero = (n: number) => n.toLocaleString('es-HN');

export function Indicadores({ filtro }: { filtro: FiltroPanel }) {
  const q = useIndicadores(filtro);
  if (q.isPending) return <Cargando tipo="indicadores" />;
  if (q.isError) return <Mensaje tipo="error">{q.error.message}</Mensaje>;
  const d = q.data;

  const tarjetas = [
    { texto: 'Total vendido', valor: dinero(d.total_vendido), nota: 'en el período' },
    { texto: 'Facturas', valor: numero(d.facturas), nota: 'en el período' },
    { texto: 'Ticket promedio', valor: dinero(d.ticket_promedio), nota: 'por factura' },
    { texto: 'Unidades vendidas', valor: numero(d.unidades_vendidas), nota: 'en el período' },
    { texto: 'Préstamos retrasados', valor: numero(d.prestamos_retrasados), nota: 'hoy', alerta: d.prestamos_retrasados > 0 },
    { texto: 'Multas por cobrar', valor: dinero(d.saldo_multas_pendientes), nota: 'saldo pendiente hoy', alerta: d.saldo_multas_pendientes > 0 },
    { texto: 'Libros digitales', valor: numero(d.libros_digitales), nota: 'con texto o audio' },
    { texto: 'Lectores digitales', valor: numero(d.lectores_digitales), nota: 'clientes con avance' },
  ];

  return (
    <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tarjetas.map((t) => (
        <div key={t.texto} className={`rounded-2xl border bg-white p-4 ${t.alerta ? 'border-amber-300' : 'border-stone-200'}`}>
          <p className="text-sm text-stone-600">{t.texto}</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{t.valor}</p>
          <p className="text-xs text-stone-500">{t.nota}</p>
        </div>
      ))}
    </section>
  );
}
