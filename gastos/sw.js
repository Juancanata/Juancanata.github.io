/* Guarda la app de gastos en el teléfono para abrirla sin señal. Los gastos no pasan por aquí. */
const VERSION='f7a2fbc5b0',FILES=["./", "config.js", "demo.json", "fonts/grotesk-600.woff2", "fonts/grotesk-700.woff2", "fonts/inter-400.woff2", "fonts/inter-500.woff2", "fonts/inter-600.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "manifest.webmanifest", "nube.js", "xlsx.js"],CACHE='gastos-'+VERSION;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(new Request(f,{cache:'reload'}));if(!r.ok)throw new Error(f+' '+r.status);await c.put(f,r)}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gastos-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/sw.js'))return;
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request)))});
