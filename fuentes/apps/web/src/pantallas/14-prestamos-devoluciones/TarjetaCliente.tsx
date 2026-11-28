// RF-14.2 Validaciones del préstamo · RF-14.5 Bloqueo por límite
import type { ClienteMostrador } from '@muchotexto/shared';
import { Etiqueta } from '../../ui/Etiqueta';
import { Mensaje } from '../../ui/Mensaje';
import { Tarjeta } from '../../ui/Tarjeta';
import { dinero, fecha } from '../../ui/formato';

export function TarjetaCliente({ cliente, cambiar }: { cliente: ClienteMostrador; cambiar: () => void }) {
  const { credencial } = cliente;
  const enLimite = cliente.prestamos_activos >= cliente.limite_prestamos;

  return (
    <Tarjeta
      titulo={cliente.nombre}
      accion={<button type="button" onClick={cambiar} className="text-sm underline">Cambiar cliente</button>}
    >
      <div className="space-y-3">
        <p className="text-sm text-stone-600">
          Cliente #{cliente.cliente_id} · {cliente.tipo_cliente}
        </p>

        <dl className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-stone-500">Credencial</dt>
            <dd className="space-y-1">
              <Etiqueta tono={credencial?.estado === 'ACTIVA' ? 'exito' : 'aviso'}>{credencial?.estado ?? 'SIN CREDENCIAL'}</Etiqueta>
              {credencial && <p className="text-xs text-stone-500">Vence {fecha(credencial.fecha_vencimiento)}</p>}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Préstamos</dt>
            <dd className={enLimite ? 'font-semibold text-red-700' : 'font-semibold'}>
              {cliente.prestamos_activos} de {cliente.limite_prestamos}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Multas</dt>
            <dd className={cliente.multas_pendientes > 0 ? 'font-semibold text-red-700' : 'font-semibold'}>
              {cliente.multas_pendientes > 0 ? dinero(cliente.multas_pendientes) : 'Ninguna'}
            </dd>
          </div>
        </dl>

        {cliente.puede_prestar ? (
          <Mensaje tipo="exito">Puede llevarse libros.</Mensaje>
        ) : (
          <Mensaje tipo="error">
            <strong>No se le puede prestar.</strong> {cliente.motivo_bloqueo}
          </Mensaje>
        )}
      </div>
    </Tarjeta>
  );
}
