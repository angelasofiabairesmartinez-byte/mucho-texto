// Divide el texto de un libro en capítulos (para narrarlos uno por uno o
// para el índice del lector). Un capítulo empieza en una línea como
// "Capítulo 3" o "CAPÍTULO III: El regreso".
import { MAX_CARACTERES_CAPITULO } from '@muchotexto/shared';

export type CapituloTexto = { titulo: string; texto: string };

const ENCABEZADO = /^\s*cap[ií]tulo\s+([0-9]+|[ivxlc]+|[a-záéíóúñ]+)\b.*$/i;

// partir: corta los capítulos muy largos (solo hace falta para la voz).
export function dividirCapitulos(texto: string, partir = true): CapituloTexto[] {
  const lineas = texto.replace(/\r\n?/g, '\n').split('\n');
  const capitulos: CapituloTexto[] = [];
  let actual: { titulo: string; lineas: string[] } | null = null;

  for (const linea of lineas) {
    if (ENCABEZADO.test(linea)) {
      if (actual) capitulos.push(cerrar(actual));
      actual = { titulo: linea.trim().replace(/[.:]\s*$/, ''), lineas: [] };
    } else {
      if (!actual) actual = { titulo: 'Inicio', lineas: [] };
      actual.lineas.push(linea);
    }
  }
  if (actual) capitulos.push(cerrar(actual));

  // Se descartan capítulos vacíos (por ejemplo, un índice al inicio).
  const conTexto = capitulos.filter((c) => c.texto.length > 0);
  return partir ? conTexto.flatMap(partirSiEsLargo) : conTexto;
}

function cerrar(c: { titulo: string; lineas: string[] }): CapituloTexto {
  return { titulo: c.titulo, texto: c.lineas.join('\n').replace(/\n{3,}/g, '\n\n').trim() };
}

// Si un capítulo pasa del máximo, se parte por párrafos: "Capítulo 2 (parte 1)", ...
function partirSiEsLargo(c: CapituloTexto): CapituloTexto[] {
  if (c.texto.length <= MAX_CARACTERES_CAPITULO) return [c];
  const partes: string[] = [];
  let actual = '';
  for (const parrafo of c.texto.split(/\n\s*\n/)) {
    if (actual && actual.length + parrafo.length + 2 > MAX_CARACTERES_CAPITULO) {
      partes.push(actual);
      actual = '';
    }
    // Un párrafo enorme se corta por oraciones.
    if (parrafo.length > MAX_CARACTERES_CAPITULO) {
      for (const oracion of parrafo.match(/[^.!?…]+[.!?…]*\s*/g) ?? [parrafo]) {
        if (actual.length + oracion.length > MAX_CARACTERES_CAPITULO) {
          partes.push(actual);
          actual = '';
        }
        actual += oracion;
      }
    } else {
      actual = actual ? `${actual}\n\n${parrafo}` : parrafo;
    }
  }
  if (actual) partes.push(actual);
  return partes.map((texto, i) => ({ titulo: `${c.titulo} (parte ${i + 1})`, texto: texto.trim() }));
}

// Minutos aproximados de audio: unas 900 letras por minuto de narración.
export const minutosEstimados = (caracteres: number, velocidad: number) => Math.max(1, Math.round(caracteres / 900 / velocidad));
