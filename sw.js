/* Service worker: guarda todas las apps en el teléfono para usarlas sin internet */
const VERSION = '20261226mo';
const FILES = ["./", "fotos.html", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "casagrande.html", "vibrante.html", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "lugeon.html", "manifest.webmanifest", "pwa.js", "ayudas.js", "ayuda-calc.js", "revisar.js", "tomar.js", "secciones.js", "iconos.js", "esquemas.js", "proyectos.js", "resumen.js", "inicio.js", "sync.js", "lib/firebase.js", "reporte.html", "relevo.html", "estado.html", "logueo.html", "logueo-motor.js", "figuras-logueo.js", "manuales.html", "manuales/logueo.html", "manuales/lefranc.html", "figuras-lefranc.js", "manuales/lugeon.html", "figuras-lugeon.js", "manuales/equipos.html", "figuras-equipos.js", "figuras-campo.js", "manuales/piezometros.html", "figuras-piezometros.js", "manuales/soplado.html", "figuras-soplado.js", "manuales/perforacion.html", "figuras-perforacion.js", "manuales/muestreo.html", "figuras-muestreo.js", "manuales/orientado.html", "figuras-orientado.js", "manuales/laboratorio.html", "figuras-laboratorio.js", "manuales/supervisor.html", "manuales/spt.html", "manuales/lpt.html", "manuales/shelby.html", "manuales/cptu.html", "manuales/calicatas.html", "manuales/densidad.html", "manuales/infiltracion.html", "manuales/veleta.html", "figuras-calicatas.js", "figuras-instrumentos.js", "calicata-muestras.js", "plan.css", "tuberia.html", "tuberia-motor.js", "suelo.html", "descarga.html", "suelo-motor.js", "descarga-motor.js", "plantillas/spt.xlsx", "plantillas/lpt.xlsx", "plantillas/shelby.xlsx", "plantillas/dt.xlsx", "muestreo.html", "muestreo-motor.js", "plantillas/tuberia.xlsx", "plantillas/plan_muestreo.xlsx", "manuales/geofisica.html", "manuales/cuerda.html", "manuales/diseno_pz.html", "manuales/lecturas_pz.html", "manuales/descarga.html", "manuales/seguridad.html", "manuales/instrumentacion.html", "manuales/parametros.html", "manuales/testigos.html", "figuras-supervisor.js", "figuras-ensayos.js", "figuras-cuerda.js", "figuras-diseno.js", "figuras-avanzado.js", "figuras-testigos.js", "figuras-muestras.js", "guia-tareas.js", "preguntas.js", "animaciones.js", "figuras-refuerzo.js", "img/jrc_perfiles.webp", "img/suelo_ang.webp", "img/suelo_plas.webp", "img/cartilla_roca_1.webp", "img/cartilla_roca_2.webp", "img/cartilla_suelos_1.webp", "img/cartilla_suelos_2.webp", "plantillas/relevo.xlsx", "sarta.html", "soplado.html", "index.html", "perm.html", "perm-motor.js", "plantillas/cht.xlsx", "plantillas/fht.xlsx", "plantillas/pt.xlsx", "calicatas.html", "calicata.js", "calicata-motor.js", "calicata-dib.js", "calicata-ayuda.js", "sucs.js", "plantillas/cal_registro.xlsx", "plantillas/cal_cono.xlsx", "plantillas/cal_agua.xlsx", "plantillas/cal_infil.xlsx", "plantillas/cal_veleta.xlsx", "tema.css", "img/maq_frontal.webp", "img/maq_camion.webp", "img/maq_mastil.webp", "fonts/roboto-latin-400-normal.woff2", "fonts/roboto-latin-500-normal.woff2", "fonts/roboto-latin-700-normal.woff2"];
const PUBLICADA = '2026-12-26T12:46:15-05:00';
const CACHE = 'apps-campo-' + VERSION;

self.addEventListener('install', e => {
  // cache:'reload' = bajar siempre la copia nueva del servidor, no una guardada por el navegador
  // se baja archivo por archivo para mostrar el % en la app
  const avisar = n => self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ tipo: 'progreso', hechos: n, total: FILES.length }))).catch(() => {});
  e.waitUntil(caches.open(CACHE).then(async c => {
    let n = 0; const cola = FILES.slice();
    const trabajar = async () => { while (cola.length) { const f = cola.shift(); const r = await fetch(new Request(f, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(f, r); n++; avisar(n); } };
    await Promise.all([trabajar(), trabajar(), trabajar()]);
    await c.put('__instalada', new Response(String(Date.now())));
  }).then(() => self.skipWaiting()));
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
