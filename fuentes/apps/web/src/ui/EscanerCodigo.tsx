// Campo para leer un código con la cámara (QR o código de barras)
// o escribiéndolo a mano. Se usa en el mostrador: pantallas 14, 15, 16 y 17.
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { Html5Qrcode } from 'html5-qrcode';
import { Boton } from './Boton';
import { Mensaje } from './Mensaje';

type Props = {
  etiqueta: string;
  placeholder?: string;
  textoBoton?: string;
  ocupado?: boolean;
  onCodigo: (codigo: string) => void;
};

export function EscanerCodigo({ etiqueta, placeholder, textoBoton = 'Buscar', ocupado, onCodigo }: Props) {
  const idLector = `lector-${useId().replace(/:/g, '')}`;
  const [texto, setTexto] = useState('');
  const [camara, setCamara] = useState(false);
  const [errorCamara, setErrorCamara] = useState<string | null>(null);
  const lector = useRef<Html5Qrcode | null>(null);
  const avisar = useRef(onCodigo);
  avisar.current = onCodigo;

  // Enciende la cámara solo mientras "camara" está activo y la apaga al salir.
  // La librería se descarga solo la primera vez que se usa (es pesada).
  useEffect(() => {
    if (!camara) return;
    let cancelado = false;
    let encendida = false;
    let l: Html5Qrcode | null = null;
    import('html5-qrcode')
      .then(({ Html5Qrcode }) => {
        if (cancelado) return;
        l = new Html5Qrcode(idLector);
        lector.current = l;
        return l
          .start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 250, height: 150 } },
            (leido) => {
              setCamara(false); // un código por lectura
              avisar.current(leido.trim());
            },
            () => {}, // cada cuadro sin código llega aquí: se ignora
          )
          .then(() => {
            encendida = true;
            if (cancelado) l?.stop().then(() => l?.clear()).catch(() => {});
          });
      })
      .catch(() => {
        if (cancelado) return;
        setErrorCamara('No se pudo usar la cámara. Revisa el permiso del navegador o escribe el código a mano.');
        setCamara(false);
      });
    return () => {
      cancelado = true;
      if (encendida) l?.stop().then(() => l?.clear()).catch(() => {});
      lector.current = null;
    };
  }, [camara, idLector]);

  function enviar(e: FormEvent) {
    e.preventDefault();
    const codigo = texto.trim();
    if (!codigo) return;
    onCodigo(codigo);
    setTexto('');
  }

  return (
    <div className="space-y-2">
      <form onSubmit={enviar} className="flex flex-wrap items-end gap-2">
        <label className="w-full space-y-1 sm:w-auto sm:min-w-0 sm:flex-1">
          <span className="text-sm font-medium">{etiqueta}</span>
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={placeholder}
            inputMode="numeric"
            autoComplete="off"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
          />
        </label>
        <Boton type="submit" disabled={ocupado || !texto.trim()}>{textoBoton}</Boton>
        <button
          type="button"
          onClick={() => {
            setErrorCamara(null);
            setCamara((v) => !v);
          }}
          className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm"
          aria-pressed={camara}
        >
          {camara ? 'Cerrar cámara' : 'Usar cámara'}
        </button>
      </form>
      {camara && <div id={idLector} className="overflow-hidden rounded-md border border-stone-200" />}
      {errorCamara && <Mensaje tipo="error">{errorCamara}</Mensaje>}
    </div>
  );
}

// Carnet del cliente (formato acordado con Bloque 3, pantalla 08):
//   - QR del carnet: "MT-CRED-{credencial_id}", ej. MT-CRED-15 -> id de la CREDENCIAL
//   - Número escrito a mano: id del CLIENTE
export type Carnet = { tipo: 'credencial' | 'cliente'; id: number };

export function leerCarnet(codigo: string): Carnet | null {
  const texto = codigo.trim();
  const qr = /^MT-CRED-(\d+)$/i.exec(texto);
  if (qr) return { tipo: 'credencial', id: Number(qr[1]) };
  if (/^\d+$/.test(texto) && Number(texto) > 0) return { tipo: 'cliente', id: Number(texto) };
  return null;
}
