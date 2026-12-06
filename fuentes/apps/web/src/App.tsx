
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './layout/Layout';
import { menu } from './layout/menu';
import { RutaProtegida } from './auth/RutaProtegida';
import { useSesion } from './auth/sesion';
import { PantallaPendiente } from './ui/PantallaPendiente';
import { Mensaje } from './ui/Mensaje';
import { Cargando } from './ui/Cargando';
import { PantallaInicioSesion } from './pantallas/02-inicio-sesion/Pantalla';
import { PantallaRegistroGoogle } from './pantallas/02-completar-registro/Pantalla';

function RutaLogin() {
  const sesion = useSesion();

  if (sesion.cargando) {
    return <Cargando tipo="sesion" className="min-h-screen justify-center" />;
  }

  if (sesion.error) {
    return (
      <Mensaje tipo="error">
        No se pudo verificar tu cuenta. Intenta nuevamente.
      </Mensaje>
    );
  }

  if (sesion.registroPendiente) {
    return <Navigate to="/completar-registro" replace />;
  }

  if (sesion.autenticado) {
    return <Navigate to="/" replace />;
  }

  return <PantallaInicioSesion />;
}

function RutaRegistro() {
  const sesion = useSesion();

  if (sesion.cargando) {
    return <Cargando tipo="sesion" className="min-h-screen justify-center" />;
  }

  if (sesion.error) {
    return (
      <Mensaje tipo="error">
        No se pudo verificar el estado de tu cuenta. Intenta nuevamente.
      </Mensaje>
    );
  }

  if (!sesion.registroPendiente) {
    return <Navigate to={sesion.autenticado ? '/' : '/entrar'} replace />;
  }

  return <PantallaRegistroGoogle />;
}

export function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<RutaLogin />} />
      <Route path="/completar-registro" element={<RutaRegistro />} />

      <Route element={<Layout />}>
        {menu
          .filter((item) => item.ruta !== '/entrar')
          .map((item) => (
            <Route
              key={item.ruta}
              path={item.ruta}
              element={
                <RutaProtegida roles={item.roles}>
                  {item.componente ? (
                    <item.componente />
                  ) : (
                    <PantallaPendiente
                      numero={item.numero}
                      titulo={item.etiqueta}
                    />
                  )}
                </RutaProtegida>
              }
            />
          ))}

        <Route
          path="*"
          element={<PantallaPendiente numero="--" titulo="Página no encontrada" />}
        />
      </Route>
    </Routes>
  );
}
