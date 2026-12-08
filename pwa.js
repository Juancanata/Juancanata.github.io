/* Apps de campo: modo sin internet, botón de inicio y descargas en iPhone */
(function () {
  'use strict';
  var standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // 1. Guardar las apps en el teléfono para usarlas sin internet
  if ('serviceWorker' in navigator) {
    // Si se instaló una versión nueva, recargar una vez para mostrarla
    var habiaSW = !!navigator.serviceWorker.controller, recargo = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (habiaSW && !recargo) { recargo = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) aviso('Hay una versión nueva.', 'Actualizar', function () { location.reload(); });
        });
      });
    }).catch(function () {});
  }

  // 2. Barra de arriba: volver al inicio y revisar la versión (en la app instalada no hay barra del navegador)
  var esInicio = /\/(index\.html)?$/.test(location.pathname);
  function botonInicio() {
    if (esInicio || document.getElementById('pwaHome')) return;
    var d = document.createElement('div');
    d.id = 'pwaHome';
    d.setAttribute('style', 'display:flex;align-items:center;justify-content:space-between;gap:8px;background:#16536b;color:#fff;font:600 14px Arial,sans-serif;padding:calc(env(safe-area-inset-top) + 8px) 14px 8px');
    var a = document.createElement('a');
    a.href = './'; a.textContent = '‹ Apps de campo';
    a.setAttribute('style', 'color:#fff;text-decoration:none');
    var b = document.createElement('button');
    b.id = 'pwaVer'; b.type = 'button'; b.textContent = 'Versión ↻';
    b.setAttribute('style', 'background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.55);border-radius:6px;padding:4px 10px;font:600 13px Arial,sans-serif');
    b.onclick = revisarVersion;
    d.appendChild(a); d.appendChild(b);
    document.body.insertBefore(d, document.body.firstChild);
    document.body.classList.add('pwaBar');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botonInicio); else botonInicio();

  // 3. Descargas en el iPhone: abrir el menú Compartir (Guardar en Archivos, WhatsApp, correo...)
  function aviso(texto, boton, accion) {
    var v = document.getElementById('pwaAviso');
    if (v) v.remove();
    v = document.createElement('div');
    v.id = 'pwaAviso';
    v.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:10000;background:#16536b;color:#fff;font:14px Arial,sans-serif;padding:12px;border-radius:10px;display:flex;gap:10px;align-items:center;box-shadow:0 2px 10px rgba(0,0,0,.3)');
    var s = document.createElement('span'); s.style.flex = '1'; s.textContent = texto;
    var b = document.createElement('button'); b.textContent = boton;
    b.setAttribute('style', 'background:#fff;color:#16536b;border:0;border-radius:6px;padding:8px 12px;font:600 14px Arial,sans-serif');
    var x = document.createElement('button'); x.textContent = '×';
    x.setAttribute('style', 'background:transparent;color:#fff;border:0;font-size:20px;padding:0 4px');
    b.onclick = function () { v.remove(); accion(); };
    x.onclick = function () { v.remove(); };
    v.appendChild(s); v.appendChild(b); v.appendChild(x); document.body.appendChild(v);
  }
  // 4. Versión: comparar la guardada en el teléfono con la publicada
  function versionInstalada() {
    return new Promise(function (res) {
      var listo = false, c = navigator.serviceWorker && navigator.serviceWorker.controller;
      function fin(v) { if (!listo) { listo = true; res(v || null); } }
      if (c && window.MessageChannel) {
        var ch = new MessageChannel();
        ch.port1.onmessage = function (e) { fin(e.data); };
        try { c.postMessage({ tipo: 'version' }, [ch.port2]); } catch (e) {}
      }
      setTimeout(function () {
        if (!window.caches) return fin(null);
        caches.keys().then(function (k) {
          k = k.filter(function (x) { return x.indexOf('apps-campo-') === 0; }).map(function (x) { return x.slice(11); }).sort();
          fin(k[k.length - 1]);
        }).catch(function () { fin(null); });
      }, 700);
    });
  }
  function versionPublicada() {
    return fetch('sw.js?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { var m = t.match(/VERSION\s*=\s*'([^']+)'/); if (!m) throw 0; return m[1]; });
  }
  function fmtV(v) { var m = /^(\d{4})(\d{2})(\d{2})(.*)$/.exec(v || ''); return m ? v + ' (' + m[3] + '/' + m[2] + '/' + m[1] + ')' : (v || 'no instalada'); }
  function panel(html, botones) {
    var o = document.getElementById('pwaPanel');
    if (o) o.remove();
    o = document.createElement('div'); o.id = 'pwaPanel';
    o.setAttribute('style', 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px');
    var b = document.createElement('div');
    b.setAttribute('style', 'background:#fff;color:#1d1d1f;max-width:420px;width:100%;border-radius:12px;padding:16px;font:15px/1.45 Arial,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3)');
    b.innerHTML = html;
    var f = document.createElement('div'); f.setAttribute('style', 'display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap');
    (botones || []).forEach(function (x, i) {
      var k = document.createElement('button'); k.type = 'button'; k.textContent = x[0];
      k.setAttribute('style', 'border:1px solid #16536b;border-radius:7px;padding:8px 14px;font:600 14px Arial,sans-serif;' + (i === 0 ? 'background:#16536b;color:#fff' : 'background:#fff;color:#16536b'));
      k.onclick = function () { o.remove(); if (x[1]) x[1](); };
      f.appendChild(k);
    });
    b.appendChild(f); o.appendChild(b); document.body.appendChild(o);
  }
  function actualizar() {
    panel('<b>Descargando la versión nueva…</b><br>No cierres la app. Se recargará sola en unos segundos.');
    if (!('serviceWorker' in navigator)) return location.reload();
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return location.reload();
      return reg.update().then(function () {
        setTimeout(function () {
          panel('<b>La actualización está tardando.</b><br>Cierra la app por completo y vuelve a abrirla con señal.', [['Recargar', function () { location.reload(); }], ['Cerrar']]);
        }, 25000);
      });
    }).catch(function () { location.reload(); });
  }
  var AVISO_RECARGA = '<br><span style="font-size:13px;color:#555">Al actualizar, la app se recarga. Lo escrito en el reporte diario se guarda como borrador; las fotos elegidas hay que volver a elegirlas.</span>';
  function revisarVersion() {
    panel('Revisando la versión…');
    Promise.all([versionInstalada(), versionPublicada().catch(function () { return null; })]).then(function (r) {
      var inst = r[0], pub = r[1];
      if (!pub) panel('<b>Sin señal</b><br>No se puede revisar ahora.<br>Versión en tu teléfono: ' + fmtV(inst) + '.', [['Cerrar']]);
      else if (inst === pub) panel('<b style="color:#2e7d32">✓ Tienes la versión final.</b><br>Versión ' + fmtV(inst) + '.<br>No hay actualizaciones pendientes.', [['Cerrar']]);
      else panel('<b style="color:#9a5b00">Hay una actualización pendiente.</b><br>En tu teléfono: ' + fmtV(inst) + '<br>Publicada: ' + fmtV(pub) + AVISO_RECARGA, [['Actualizar ahora', actualizar], ['Después']]);
    });
  }
  window.pwaRevisarVersion = revisarVersion;
  window.pwaVersionInstalada = versionInstalada;
  // Al abrir con señal, avisar si hay una versión pendiente
  setTimeout(function () {
    if (!navigator.onLine || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    Promise.all([versionInstalada(), versionPublicada()]).then(function (r) {
      if (r[0] && r[1] && r[0] !== r[1]) aviso('Hay una actualización pendiente (' + r[1] + ').', 'Actualizar', actualizar);
    }).catch(function () {});
  }, 3000);

  if (ios && standalone && navigator.canShare) {
    var clickOriginal = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      var a = this, href = a.href || '';
      if (!a.hasAttribute('download') || !/^(blob:|data:)/.test(href)) return clickOriginal.call(a);
      var nombre = a.getAttribute('download') || 'archivo';
      fetch(href).then(function (r) { return r.blob(); }).then(function (blob) {
        var f = new File([blob], nombre, { type: blob.type || 'application/octet-stream' });
        if (!navigator.canShare({ files: [f] })) return clickOriginal.call(a);
        var compartir = function () { return navigator.share({ files: [f] }); };
        compartir().catch(function (e) {
          if (e && e.name === 'AbortError') return;
          aviso('Archivo listo: ' + nombre, 'Guardar', function () { compartir().catch(function () {}); });
        });
      }).catch(function () { clickOriginal.call(a); });
    };
  }
})();
