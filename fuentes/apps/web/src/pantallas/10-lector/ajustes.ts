// RF-10.4 Ajustes de lectura: tamaño de letra y modo noche.
// Se recuerdan en este navegador; si no hay almacenamiento, viven en memoria.
import { useEffect, useState } from 'react';

const CLAVE = 'muchotexto.lector';
type Ajustes = { tamano: 0 | 1 | 2; noche: boolean };

function leer(): Ajustes {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<Ajustes> | null;
    return { tamano: guardado?.tamano ?? 1, noche: guardado?.noche ?? false };
  } catch {
    return { tamano: 1, noche: false };
  }
}

export function useAjustesLectura() {
  const [ajustes, setAjustes] = useState<Ajustes>(leer);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(ajustes));
    } catch {
      // Sin almacenamiento disponible.
    }
  }, [ajustes]);

  return {
    ...ajustes,
    cambiarTamano: (paso: 1 | -1) =>
      setAjustes((a) => ({ ...a, tamano: Math.min(2, Math.max(0, a.tamano + paso)) as Ajustes['tamano'] })),
    alternarNoche: () => setAjustes((a) => ({ ...a, noche: !a.noche })),
  };
}
