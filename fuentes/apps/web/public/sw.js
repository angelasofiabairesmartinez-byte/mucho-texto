// Service worker de Mucho Texto (PWA instalable).
// - La API (/api) nunca se guarda: siempre va a la red.
// - Los archivos de la app (/assets) se guardan la primera vez que se piden.
// - Las páginas usan la red y, sin conexión, la última versión guardada.
const VERSION = 'mucho-texto-v1';
const BASICOS = ['/', '/manifest.webmanifest', '/icono-192.png', '/icono-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASICOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api')) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copia = r.clone();
          caches.open(VERSION).then((c) => c.put('/', copia));
          return r;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  if (url.pathname.startsWith('/assets/') || /\.(png|svg|webmanifest)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then(
        (guardado) =>
          guardado ??
          fetch(e.request).then((r) => {
            if (r.ok) {
              const copia = r.clone();
              caches.open(VERSION).then((c) => c.put(e.request, copia));
            }
            return r;
          }),
      ),
    );
  }
});
