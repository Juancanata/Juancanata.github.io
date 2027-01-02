/* Puerta de la app. La usan la página de entrada y sw.js.
   La app está cifrada en c/: una llave de contenido abre los archivos, y esa llave va en llave.json cerrada para la llave de la cuenta.
   La de la cuenta vive en su espacio de Firebase (usuarios/{uid}/app/llave), que solo abre su sesión, y una copia queda en el equipo
   mientras la sesión está abierta, para poder actualizar sin volver a entrar. */
(function (G) {
  'use strict';
  var S = G.crypto && G.crypto.subtle, te = new TextEncoder(), td = new TextDecoder(), PRE = 'apps-campo-';
  function de64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); var b = atob(t + '==='.slice((t.length + 3) % 4)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

  /* ---------- copia de la llave en el equipo ---------- */
  function bd(modo, f) { return new Promise(function (ok, ko) { var r = indexedDB.open('campo-puerta', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onerror = function () { ko(r.error); }; r.onsuccess = function () { var d = r.result, t = d.transaction('kv', modo), q = f(t.objectStore('kv')); t.oncomplete = function () { d.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { d.close(); ko(t.error); }; }; }); }
  function lee() { return bd('readonly', function (s) { return s.get('priv'); }).catch(function () { return null; }); }
  function guarda(v) { return bd('readwrite', function (s) { return v ? s.put(v, 'priv') : s.delete('priv'); }); }

  /* ---------- abrir ---------- */
  async function baja(u) { var r = await fetch(new Request(u, { cache: 'no-cache' })); if (!r.ok) { var e = new Error(u + ' ' + r.status); e.http = r.status; throw e; } return r; }
  async function llave(priv) { // de la llave de la cuenta a la que abre los archivos
    var L = await (await baja('llave.json')).json(), k = await S.importKey('jwk', JSON.parse(priv), { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), e = await S.importKey('raw', de64(L.e), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    var z = await S.deriveBits({ name: 'ECDH', public: e }, k, 256), h = await S.importKey('raw', z, 'HKDF', false, ['deriveKey']), w = await S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: de64(L.e), info: te.encode('campo') }, h, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var c = await S.decrypt({ name: 'AES-GCM', iv: de64(L.i) }, w, de64(L.c)); return S.importKey('raw', c, 'AES-GCM', false, ['decrypt']);
  }
  async function abre(k, n) { var b = new Uint8Array(await (await baja('c/' + n)).arrayBuffer()), p = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: te.encode(n) }, k, b.subarray(12))); return p[0] ? new Uint8Array(await new Response(new Blob([p.subarray(1)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : p.subarray(1); } // primer byte: 1 si va comprimido

  /* ---------- instalar: deja la app abierta en el equipo; lo que no cambió se copia de la versión anterior ---------- */
  async function abiertas() { // versiones abiertas en este equipo, la más nueva primero
    var L = []; await Promise.all((await caches.keys()).filter(function (n) { return n.indexOf(PRE) === 0; }).map(async function (n) { var c = await caches.open(n), r = await c.match('__abierta'); if (r) L.push({ n: n, c: c, p: await r.text() }); })); return L.sort(function (a, b) { return a.p < b.p ? 1 : -1; });
  }
  async function instala(priv, avisa) {
    var k = await llave(priv), I = JSON.parse(td.decode(await abre(k, 'indice'))), ya = await abiertas(); if (ya.some(function (x) { return x.n === PRE + I.v; })) return I;
    var c = await caches.open(PRE + I.v), H = {}, n = 0, cola = I.f.slice(), ant = ya[0]; if (ant) { var r = await ant.c.match('__indice'); if (r) (await r.json()).f.forEach(function (f) { H[f.h] = f.p; }); }
    var va = async function () { while (cola.length) { var f = cola.shift(), r = await c.match(f.p); if (r) { n++; continue; } /* quedó de un intento cortado */ r = H[f.h] != null ? await ant.c.match(f.p) : null; await c.put(f.p, r || new Response(await abre(k, f.h), { headers: { 'Content-Type': f.t } })); n++; if (avisa) avisa(n, I.f.length); } };
    await Promise.all([va(), va(), va(), va()]); await c.put('__indice', new Response(JSON.stringify(I))); await c.put('__abierta', new Response(I.pub)); return I;
  }
  /* cerrar: fuera la app y la llave de este equipo */
  async function cierra() { await guarda(null).catch(function () {}); if (!(await caches.keys()).some(function (n) { return n.indexOf('puerta-') === 0; })) return; await Promise.all((await caches.keys()).filter(function (n) { return n.indexOf(PRE) === 0; }).map(function (n) { return caches.delete(n); })); }
  G.Puerta = { PRE: PRE, lee: lee, guarda: guarda, instala: instala, abiertas: abiertas, cierra: cierra };
})(self);
