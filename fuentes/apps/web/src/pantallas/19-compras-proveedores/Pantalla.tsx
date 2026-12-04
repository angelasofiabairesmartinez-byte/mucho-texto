// Pantalla 19 · Compras y proveedores (Bloque 4)
// RF-19.1 Gestión de proveedores · RF-19.2 Nueva compra
// RF-19.3 Registrar compra · RF-19.4 Compras recientes
// MOCK por ahora: ver src/api/comprasProveedores.ts (cada hook dice cómo conectarlo).
import { useState } from 'react';
import { useOpcionesCompras } from '../../api/comprasProveedores';
import { Mensaje } from '../../ui/Mensaje';
import { ComprasRecientes } from './ComprasRecientes';
import { NuevaCompra } from './NuevaCompra';
import { Proveedores } from './Proveedores';

const pestanas = [
  { id: 'compra', texto: 'Nueva compra', corto: 'Comprar' },
  { id: 'recientes', texto: 'Compras recientes', corto: 'Recientes' },
  { id: 'proveedores', texto: 'Proveedores', corto: 'Proveedores' },
] as const;
type Pestana = (typeof pestanas)[number]['id'];

export function ComprasProveedores() {
  const [activa, setActiva] = useState<Pestana>('compra');
  // Saltos entre pestañas: "Nueva compra a este proveedor" y "Ver la compra"
  const [compraDe, setCompraDe] = useState<{ proveedorId: number; vez: number } | null>(null);
  const [verCompra, setVerCompra] = useState<{ id: number; vez: number } | null>(null);
  const opciones = useOpcionesCompras();

  if (opciones.isPending) return <Mensaje>Cargando…</Mensaje>;
  if (opciones.isError) return <Mensaje tipo="error">{opciones.error.message}</Mensaje>;

  return (
    <div className="max-w-6xl space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-semibold">Compras y proveedores</h1>
          <p className="text-sm text-stone-500">{opciones.data.sucursal.nombre}</p>
        </div>
        <div role="tablist" aria-label="Sección" className="flex w-full rounded-md border border-stone-300 bg-white p-1 sm:inline-flex sm:w-auto">
          {pestanas.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activa === p.id}
              onClick={() => setActiva(p.id)}
              className={`whitespace-nowrap rounded px-3 py-1.5 sm:px-4 text-sm ${activa === p.id ? 'bg-stone-900 text-white' : 'text-stone-700'}`}
            >
              {/* En el teléfono va el nombre corto para que quepan las tres */}
              <span className="sm:hidden">{p.corto}</span>
              <span className="hidden sm:inline">{p.texto}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Se dejan montadas para no perder una compra a medias al cambiar de pestaña */}
      <div hidden={activa !== 'compra'}>
        <NuevaCompra
          key={compraDe?.vez ?? 0}
          opciones={opciones.data}
          proveedorInicial={compraDe?.proveedorId}
          alRegistrar={(id) => {
            setVerCompra((v) => ({ id, vez: (v?.vez ?? 0) + 1 }));
            setActiva('recientes');
          }}
        />
      </div>
      <div hidden={activa !== 'recientes'}>
        <ComprasRecientes key={verCompra?.vez ?? 0} abrirCompra={verCompra?.id} />
      </div>
      <div hidden={activa !== 'proveedores'}>
        <Proveedores
          nuevaCompra={(proveedorId) => {
            setCompraDe((c) => ({ proveedorId, vez: (c?.vez ?? 0) + 1 }));
            setActiva('compra');
          }}
        />
      </div>
    </div>
  );
}
