/* Service worker: guarda la app en el teléfono para usarla sin internet. La app llega cifrada y se abre con la llave de la cuenta (puerta.js) */
const VERSION = '20270102ro';
const PUBLICADA = '2027-01-02T13:02:26-05:00';
importScripts('puerta.js');
const PRE = Puerta.PRE, CACHE = PRE + VERSION, ENTRADA = 'puerta-' + VERSION;
const FILES = ['entrar.html', 'puerta.js', 'lib/firebase.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  const avisar = (n, t) => self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ tipo: 'progreso', hechos: n, total: t }))).catch(() => {});
  e.waitUntil((async () => {
    const c = await caches.open(ENTRADA);
    await Promise.all(FILES.map(async f => { const r = await fetch(new Request(f, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(f, r); }));
    const priv = await Puerta.lee();
    if (priv) await Puerta.instala(priv, avisar);
    else if (await conPuerta()) throw new Error('Sin la llave: sigue la versión que ya está en el equipo'); // se actualiza la próxima vez que abra con internet
    await self.skipWaiting();
  })());
});
/* la versión guardada sabe traer la llave por su cuenta: no se le quita la app a quien quizá está en campo */
async function conPuerta() { for (const n of await caches.keys()) if (n.startsWith(PRE)) { const c = await caches.open(n); if (await c.match('puerta.js') || await c.match('__abierta')) return true; } return false; }

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const nuevas = (await Puerta.abiertas()).filter(x => x.p > PUBLICADA).map(x => x.n);
    await Promise.all((await caches.keys()).filter(n => (n.startsWith(PRE) && n !== CACHE && !nuevas.includes(n)) || (n.startsWith('puerta-') && n !== ENTRADA)).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// La app pregunta qué versión está guardada en el teléfono
self.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'version' && e.ports && e.ports[0]) e.ports[0].postMessage({ v: VERSION, pub: PUBLICADA });
});

// Primero lo guardado (funciona sin señal); si no está, se pide a internet. Sin la app abierta en el equipo, toda dirección lleva a la entrada.
const BASE = new URL('./', self.location).pathname;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.host === 'tiles.maps.eox.at') { e.respondWith(foto(e.request)); return; } // foto del mapa: lo ya visto queda para usarlo sin señal
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  const p = url.pathname.slice(BASE.length);
  if (e.request.mode === 'navigate' && /^gastos\/?$/i.test(p) && p !== 'gastos/') { e.respondWith(Response.redirect(new URL('gastos/' + url.search, self.location.href).href)); return; } // sin la barra final o con mayúscula también es la app de gastos
  if (/^(gastos|c)\//.test(p) || p === 'sw.js' || p === 'llave.json') return; // otra app, y lo que se necesita siempre fresco
  e.respondWith((async () => {
    const ir = e.request.mode === 'navigate', en = await caches.open(ENTRADA), ab = (await Puerta.abiertas())[0];
    const r = (ab && p !== 'entrar.html' && await ab.c.match(p || './', { ignoreSearch: true })) || await en.match(p || '-', { ignoreSearch: true });
    if (r) return r;
    if (ir) return (ab && await ab.c.match('./')) || Response.redirect(new URL('entrar.html' + (/^[a-z]+\.html$/.test(p) ? '?a=' + encodeURIComponent(p + url.search) : ''), self.location.href).href);
    return fetch(e.request);
  })());
});

async function foto(req) {
  const c = await caches.open('fondo-mapa'), r = await c.match(req.url, { ignoreVary: true }); if (r) return r;
  const n = await fetch(req); if (n.ok && n.type !== 'opaque') { await c.put(req.url, n.clone()); const k = await c.keys(); if (k.length > 700) await Promise.all(k.slice(0, 100).map(q => c.delete(q))); } return n;
}
