import { Link } from 'react-router';
import { Vacio } from './Vacio';

// Página que no existe (o que todavía no tiene pantalla)
export function PantallaPendiente({ numero, titulo }: { numero: string; titulo: string }) {
  const noExiste = numero === '--';
  return (
    <section className="space-y-4">
      <h1>{titulo}</h1>
      <Vacio
        emoji="🔍"
        accion={
          <Link to="/" className="mt-2 rounded-xl bg-boton px-4 py-2.5 text-sm font-semibold text-boton-texto">
            Volver al inicio
          </Link>
        }
      >
        {noExiste ? 'Esta página se la llevaron prestada y no la devolvieron (404).' : `La pantalla ${numero} todavía no está lista.`}
      </Vacio>
    </section>
  );
}
