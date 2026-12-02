
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Campo } from '../../ui/Campo';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { useSesion } from '../../auth/sesion';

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
    <main className="flex min-h-screen items-center justify-center bg-stone-50 p-4">
      <section className="w-full max-w-md space-y-6 rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold">Completa tu registro</h1>
          <p className="text-sm text-stone-600">
            Tu cuenta de Google está autenticada. Necesitamos estos datos
            para crear tu perfil de cliente.
          </p>
          <p className="text-sm font-medium text-stone-700">
            {sesion.nombre}
          </p>
        </header>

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

          <Boton type="submit" disabled={cargando} className="w-full">
            {cargando ? 'Registrando...' : 'Completar registro'}
          </Boton>
        </form>
      </section>
    </main>
  );
}
