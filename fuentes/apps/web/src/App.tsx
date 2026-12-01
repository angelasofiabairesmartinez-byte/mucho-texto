
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './layout/Layout';
import { menu } from './layout/menu';
import { RutaProtegida } from './auth/RutaProtegida';
import { useSesion } from './auth/sesion';
import { PantallaPendiente } from './ui/PantallaPendiente';
import { PantallaInicioSesion } from './pantallas/02-inicio-sesion/Pantalla';

function RutaLogin() {
  const sesion = useSesion();

  if (sesion.cargando) {
    return <PantallaPendiente numero="02" titulo="Comprobando sesión" />;
  }

  if (sesion.autenticado) {
    return <Navigate to="/" replace />;
  }

  return <PantallaInicioSesion />;
}

export function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<RutaLogin />} />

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
