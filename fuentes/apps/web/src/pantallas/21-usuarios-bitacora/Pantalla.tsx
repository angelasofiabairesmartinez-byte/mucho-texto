// Pantalla 21 · Usuarios y bitácora (Bloque 4)
// RF-21.1 Listar cuentas · RF-21.2 Crear cuenta · RF-21.3 Cambiar rol
// RF-21.4 Activar o desactivar · RF-21.5 Restablecer contraseña
// RF-21.6 Empleados · RF-21.7 Bitácora
// MOCK por ahora: ver src/api/usuariosBitacora.ts (cada hook dice cómo conectarlo).
import { useState } from 'react';
import { useOpcionesUsuarios } from '../../api/usuariosBitacora';
import { Mensaje } from '../../ui/Mensaje';
import { Bitacora } from './Bitacora';
import { Cuentas } from './Cuentas';
import { Empleados } from './Empleados';

const pestanas = [
  { id: 'cuentas', texto: 'Cuentas' },
  { id: 'empleados', texto: 'Empleados' },
  { id: 'bitacora', texto: 'Bitácora' },
] as const;
type Pestana = (typeof pestanas)[number]['id'];

// "vez" obliga a volver a abrir aunque se pida lo mismo dos veces seguidas
export type Salto<T> ={ valor: T; vez: number } | null;
const saltar = <T,>(valor: T) => (s: Salto<T>) => ({ valor, vez: (s?.vez ?? 0) + 1 });

export function UsuariosBitacora() {
  const [activa, setActiva] = useState<Pestana>('cuentas');
  // Saltos entre pestañas: abrir una cuenta, crear la cuenta de un empleado, ver la bitácora de un usuario
  const [abrirCuenta, setAbrirCuenta] = useState<Salto<number>>(null);
  const [cuentaPara, setCuentaPara] = useState<Salto<number>>(null);
  const [bitacoraDe, setBitacoraDe] = useState<Salto<string>>(null);
  const opciones = useOpcionesUsuarios();

  if (opciones.isPending) return <Mensaje>Cargando…</Mensaje>;
  if (opciones.isError) return <Mensaje tipo="error">{opciones.error.message}</Mensaje>;

  return (
    <div className="max-w-6xl space-y-6">
      <header className="space-y-3">
        <h1 className="text-xl font-semibold">Usuarios y bitácora</h1>
        <div role="tablist" aria-label="Sección" className="flex w-full rounded-md border border-stone-300 bg-white p-1 sm:inline-flex sm:w-auto">
          {pestanas.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={activa === p.id}
              onClick={() => setActiva(p.id)}
              className={`flex-1 whitespace-nowrap rounded px-3 py-1.5 text-sm sm:flex-none sm:px-4 ${activa === p.id ? 'bg-stone-900 text-white' : 'text-stone-700'}`}
            >
              {p.texto}
            </button>
          ))}
        </div>
      </header>

      {/* Se dejan montadas para no perder filtros ni formularios a medias al cambiar de pestaña */}
      <div hidden={activa !== 'cuentas'}>
        <Cuentas
          opciones={opciones.data}
          abrir={abrirCuenta}
          crearPara={cuentaPara}
          verBitacora={(usuario) => {
            setBitacoraDe(saltar(usuario));
            setActiva('bitacora');
          }}
        />
      </div>
      <div hidden={activa !== 'empleados'}>
        <Empleados
          opciones={opciones.data}
          verCuenta={(usuarioId) => {
            setAbrirCuenta(saltar(usuarioId));
            setActiva('cuentas');
          }}
          crearCuenta={(empleadoId) => {
            setCuentaPara(saltar(empleadoId));
            setActiva('cuentas');
          }}
        />
      </div>
      <div hidden={activa !== 'bitacora'}>
        <Bitacora key={bitacoraDe?.vez ?? 0} usuarioInicial={bitacoraDe?.valor} />
      </div>
    </div>
  );
}
