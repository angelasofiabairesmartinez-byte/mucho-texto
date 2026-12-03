# Voz con IA para los audiolibros: Piper (texto a voz, código abierto, sin costo).
# Corre en la compu, sin internet después de construir la imagen.
FROM python:3.12-slim

ARG VOZ=es_MX-ald-medium
ENV VOZ=${VOZ}

RUN pip install --no-cache-dir "piper-tts[http]==1.8.0"

# La voz se descarga una sola vez, al construir la imagen.
WORKDIR /voces
RUN python -m piper.download_voices ${VOZ}

EXPOSE 5000
CMD ["sh", "-c", "python -m piper.http_server --host 0.0.0.0 --port 5000 --data-dir /voces -m ${VOZ}"]
