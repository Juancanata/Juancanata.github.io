/* Service worker: guarda todas las apps en el teléfono para usarlas sin internet */
const VERSION = '20261209lj';
const FILES = ["./", "fotos.html", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "casagrande.html", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "lugeon.html", "manifest.webmanifest", "pwa.js", "proyectos.js", "sync.js", "lib/firebase.js", "reporte.html", "sarta.html", "soplado.html", "index.html", "perm.html", "perm-motor.js", "plantillas/cht.xlsx", "plantillas/fht.xlsx", "tema.css", "fonts/roboto-latin-400-normal.woff2", "fonts/roboto-latin-500-normal.woff2", "fonts/roboto-latin-700-normal.woff2"];
const PUBLICADA = '2026-12-09T18:26:26-05:00';
const CACHE = 'apps-campo-' + VERSION;

self.addEventListener('install', e => {
  // cache:'reload' = bajar siempre la copia nueva del servidor, no una guardada por el navegador
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))
    .then(() => c.put('__instalada', new Response(String(Date.now()))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('apps-campo-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// La app pregunta qué versión está guardada en el teléfono
self.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'version' && e.ports && e.ports[0]) e.ports[0].postMessage({ v: VERSION, pub: PUBLICADA });
});

// Primero lo guardado (funciona sin señal); si no está, se pide a internet.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (/\/sw\.js$/.test(url.pathname)) return; // para revisar la versión publicada
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(r => {
      if (r) return r;
      if (e.request.mode === 'navigate') return caches.match('./');
      return fetch(e.request);
    }).catch(() => caches.match('./'))
  );
});
