
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Campo } from '../../ui/Campo';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { useSesion } from '../../auth/sesion';
import { FondoEntrada } from '../../ui/FondoEntrada';

export function PantallaRegistroGoogle() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const sesion = useSesion();

  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function completarRegistro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await fetch('/api/registro/cliente', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ apellido, telefono }),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setError(
          resultado.error?.mensaje ?? 'No se pudo completar el registro.',
        );
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: ['estado-registro'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['sesion'],
      });

      navigate('/', { replace: true });
    } catch {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <FondoEntrada>
      <header className="flex flex-col items-center text-center">
        <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-full border border-borde bg-stone-100">
          <img src="/avatar.png" alt="" className="w-16" />
        </span>
        <h1 className="mt-4 text-[27px]">¡Ya casi eres de la casa!</h1>
        <p className="mt-1 text-sm text-sub">Tu cuenta de Google ya está lista. Solo faltan dos datos para crear tu perfil de cliente.</p>
        {sesion.nombre && (
          <p className="mt-3 rounded-full border border-borde bg-stone-50 px-3 py-1 text-xs font-semibold text-stone-700">{sesion.nombre}</p>
        )}
      </header>

      <div className="mt-6 space-y-4">
        {error && <Mensaje tipo="error">{error}</Mensaje>}

        <form onSubmit={completarRegistro} className="space-y-4">
          <Campo
            etiqueta="Apellido"
            name="apellido"
            type="text"
            autoComplete="family-name"
            maxLength={60}
            required
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
          />

          <Campo
            etiqueta="Teléfono"
            name="telefono"
            type="tel"
            autoComplete="tel"
            maxLength={25}
            required
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />

          <Boton type="submit" disabled={cargando} className="h-12 w-full">
            {cargando ? 'Registrando…' : 'Completar registro'}
          </Boton>
        </form>
      </div>
    </FondoEntrada>
  );
}
