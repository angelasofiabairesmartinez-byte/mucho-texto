// Muestra UNA sola vez la contraseña temporal (al crear la cuenta o al restablecerla).
import { useState } from 'react';

export function ContrasenaTemporal({ usuario, correo, contrasena }: { usuario: string; correo: string | null; contrasena: string }) {
  const [copiada, setCopiada] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(contrasena);
      setCopiada(true);
    } catch {
      setCopiada(false); // sin permiso para el portapapeles: se copia a mano
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-medium">Contraseña temporal de "{usuario}"</p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded bg-white px-3 py-1.5 font-mono text-base tracking-wider text-stone-900 select-all">{contrasena}</code>
        <button type="button" className="text-sm underline" onClick={copiar}>{copiada ? 'Copiada ✓' : 'Copiar'}</button>
      </div>
      <p>
        Entrégasela en persona: entra con {correo ? <strong>{correo}</strong> : 'su correo'} y esta contraseña.
        Solo se muestra ahora: si se pierde, hay que restablecerla otra vez.
      </p>
    </div>
  );
}
