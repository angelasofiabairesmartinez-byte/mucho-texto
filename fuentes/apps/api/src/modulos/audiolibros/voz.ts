// Cliente del servicio de voz (Kokoro, contenedor "voz" de docker-compose).
// docker compose --profile ia up -d voz
// Se pide WAV para medir la duración exacta de cada capítulo; al final
// todo el libro se codifica en un solo MP3.
import { Mp3Encoder } from '@breezystack/lamejs';
import { ErrorApp } from '../../compartido/errores.js';

const URL_VOZ = process.env.VOZ_URL ?? 'http://localhost:8880';
export const VOZ_DEL_ENV = process.env.VOZ_NOMBRE ?? 'ef_dora';

export type AudioCapitulo = { pcm: Int16Array; muestrasPorSegundo: number };

// Convierte un texto en audio (PCM de 16 bits, mono).
export async function narrar(texto: string, voz = VOZ_DEL_ENV, velocidad = 1): Promise<AudioCapitulo> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_VOZ}/v1/audio/speech`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'kokoro', input: texto, voice: voz, response_format: 'wav', speed: velocidad, stream: false }),
      signal: AbortSignal.timeout(15 * 60 * 1000),
    });
  } catch {
    throw new ErrorApp(503, 'VOZ_APAGADA', 'El servicio de voz no responde. Enciéndelo con: docker compose --profile ia up -d voz');
  }
  if (!respuesta.ok) throw new ErrorApp(502, 'VOZ_ERROR', `El servicio de voz respondió con error ${respuesta.status}.`);
  return leerWav(Buffer.from(await respuesta.arrayBuffer()));
}

// Lee un WAV PCM de 16 bits mono: busca los bloques "fmt " y "data".
function leerWav(b: Buffer): AudioCapitulo {
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') {
    throw new ErrorApp(502, 'VOZ_ERROR', 'El servicio de voz no devolvió un WAV válido.');
  }
  let muestrasPorSegundo = 24_000;
  let i = 12;
  while (i + 8 <= b.length) {
    const id = b.toString('ascii', i, i + 4);
    const tamano = b.readUInt32LE(i + 4);
    if (id === 'fmt ') {
      const canales = b.readUInt16LE(i + 10);
      const bits = b.readUInt16LE(i + 22);
      if (canales !== 1 || bits !== 16) throw new ErrorApp(502, 'VOZ_ERROR', 'Formato de audio no esperado.');
      muestrasPorSegundo = b.readUInt32LE(i + 12);
    }
    if (id === 'data') {
      // Si el tamaño viene sin calcular (audio por partes), se toma hasta el final.
      const fin = Math.min(b.length, i + 8 + (tamano === 0 || tamano === 0xffffffff ? b.length : tamano));
      const datos = new Uint8Array(b.subarray(i + 8, fin - ((fin - i - 8) % 2))); // copia alineada
      return { pcm: new Int16Array(datos.buffer), muestrasPorSegundo };
    }
    i += 8 + tamano + (tamano % 2);
  }
  throw new ErrorApp(502, 'VOZ_ERROR', 'El audio no tiene datos.');
}

// Une los capítulos y los codifica en MP3 (mono, 64 kbps: buena voz y archivos livianos).
export function codificarMp3(partes: Int16Array[], muestrasPorSegundo: number): Buffer {
  const codificador = new Mp3Encoder(1, muestrasPorSegundo, 64);
  const salida: Buffer[] = [];
  const bloque = 1152 * 64;
  for (const pcm of partes) {
    for (let i = 0; i < pcm.length; i += bloque) {
      const mp3 = codificador.encodeBuffer(pcm.subarray(i, i + bloque));
      if (mp3.length) salida.push(Buffer.from(mp3));
    }
  }
  salida.push(Buffer.from(codificador.flush()));
  return Buffer.concat(salida);
}
