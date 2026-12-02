// Pantalla 14 · Préstamos y devoluciones (Bloque 4)
// RF-14.1 Identificar al cliente · RF-14.2 Validaciones del préstamo · RF-14.3 Agregar ejemplares
// RF-14.4 Registrar préstamo · RF-14.5 Bloqueo por límite · RF-14.6 Registrar devolución
// RF-14.7 Multa automática · RF-14.8 Reserva en espera
// MOCK por ahora: ver src/api/prestamos.ts (cada hook dice cómo conectarlo).
import { useState } from 'react';
import { Devolucion } from './Devolucion';
import { Prestamo } from './Prestamo';

const pestanas = [
  { id: 'prestamo', texto: 'Préstamo' },
  { id: 'devolucion', texto: 'Devolución' },
] as const;

export function PrestamosDevoluciones() {
  const [activa, setActiva] = useState<(typeof pestanas)[number]['id']>('prestamo');

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-3">
        <h1 className="text-xl font-semibold">Préstamos y devoluciones</h1>
        <div role="tablist" aria-label="Tipo de operación" className="inline-flex rounded-md border border-stone-300 bg-white p-1">
          {pestanas.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activa === p.id}
              onClick={() => setActiva(p.id)}
              className={`rounded px-4 py-1.5 text-sm ${activa === p.id ? 'bg-stone-900 text-white' : 'text-stone-700'}`}
            >
              {p.texto}
            </button>
          ))}
        </div>
      </header>

      {/* Se dejan montadas las dos para no perder lo escrito al cambiar de pestaña */}
      <div hidden={activa !== 'prestamo'}><Prestamo /></div>
      <div hidden={activa !== 'devolucion'}><Devolucion /></div>
    </div>
  );
}
