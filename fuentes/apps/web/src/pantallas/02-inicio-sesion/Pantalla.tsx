import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { pedir } from '../../api/cliente';
import { authClient } from '../../auth/auth-client';
import { Campo } from '../../ui/Campo';
import { Boton } from '../../ui/Boton';
import { Mensaje } from '../../ui/Mensaje';
import { FondoEntrada } from '../../ui/FondoEntrada';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';

export function PantallaInicioSesion() {
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [cargandoGoogle, setCargandoGoogle] = useState(false);
  const [verContrasena, setVerContrasena] = useState(false);
  // Google solo aparece si la API tiene sus claves en el .env
  const proveedores = useQuery({
    queryKey: ['sesion', 'proveedores'],
    staleTime: Infinity,
    queryFn: () => pedir<{ google: boolean }>('/sesion/proveedores'),
  });

  const destino = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';

  async function iniciarSesion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError('');
    setCargando(true);

    try {
      const resultado = await authClient.signIn.email({
        email: correo,
        password: contrasena,
      });

      if (resultado.error) {
        setError(resultado.error.message ?? 'No se pudo iniciar sesión.');
        return;
      }

      // Lo que se cargó sin sesión (ficha, inicio) se vuelve a pedir con la sesión nueva
      await qc.invalidateQueries();
      navigate(destino, { replace: true });
    } catch {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  async function iniciarSesionGoogle() {
    setError('');
    setCargandoGoogle(true);

    try {
      const resultado = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}${destino}`,
      });

      if (resultado.error) {
        setError(resultado.error.message ?? 'No se pudo iniciar sesión con Google.');
      }
    } catch {
      setError('No se pudo conectar con Google.');
    } finally {
      setCargandoGoogle(false);
    }
  }

  return (
    <FondoEntrada>
      <header className="flex flex-col items-center text-center">
        <img src="/logo.png" alt="" className="w-20" />
        <p className="mt-2 font-serif text-sm font-semibold tracking-[0.16em] text-cafe">
          MUCHO <span className="text-dorado">TEXTO</span>
        </p>
        <h1 className="mt-4 text-3xl">¡Hola de nuevo!</h1>
        <p className="mt-1 text-[15px] text-sub">Identifícate, lector misterioso.</p>
      </header>

      <div className="mt-7 space-y-4">
        {error && <Mensaje tipo="error">{error}</Mensaje>}

        {proveedores.data?.google && (
          <>
            <button
              type="button"
              onClick={iniciarSesionGoogle}
              disabled={cargando || cargandoGoogle}
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-borde bg-tarjeta px-4 text-[15px] font-semibold text-texto transition hover:bg-stone-50 disabled:opacity-50"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]">
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
                <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
                <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
                <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
              </svg>
              {cargandoGoogle ? 'Conectando con Google…' : 'Continuar con Google'}
            </button>
            <div className="flex items-center gap-3 text-xs text-sub">
              <span className="h-px flex-1 bg-borde" />o con tu correo<span className="h-px flex-1 bg-borde" />
            </div>
          </>
        )}

        <form onSubmit={iniciarSesion} className="space-y-4">
          <Campo
            etiqueta="Correo electrónico"
            name="correo"
            type="email"
            autoComplete="username"
            placeholder="lector@correo.com"
            icono={<Mail size={17} />}
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />

          <Campo
            etiqueta="Contraseña"
            name="contrasena"
            type={verContrasena ? 'text' : 'password'}
            autoComplete="current-password"
            icono={<Lock size={17} />}
            extra={
              <button
                type="button"
                onClick={() => setVerContrasena((v) => !v)}
                aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="grid h-8 w-8 place-items-center rounded-lg text-icono hover:text-texto"
              >
                {verContrasena ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
            required
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />

          <Boton type="submit" disabled={cargando || cargandoGoogle} className="h-12 w-full text-[15px]">
            {cargando ? 'Entrando…' : 'Entrar'} {!cargando && <ArrowRight size={18} />}
          </Boton>
        </form>

        {proveedores.data?.google && (
          <p className="text-center text-sm text-sub">¿Primera vez? Entra con Google y te creamos tu cuenta.</p>
        )}
      </div>
    </FondoEntrada>
  );
}
