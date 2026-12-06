/* Service worker: guarda todas las apps en el teléfono para usarlas sin internet */
const VERSION = '20261205zc';
const FILES = ["./", "fotos.html", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "casagrande.html", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "lugeon.html", "manifest.webmanifest", "pwa.js", "reporte.html", "sarta.html", "soplado.html", "index.html"];
const CACHE = 'apps-campo-' + VERSION;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('apps-campo-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero lo guardado (funciona sin señal); si no está, se pide a internet.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(r => {
      if (r) return r;
      if (e.request.mode === 'navigate') return caches.match('./');
      return fetch(e.request);
    }).catch(() => caches.match('./'))
  );
});
