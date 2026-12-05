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

  // 2. Botón para volver al inicio (en la app instalada no hay barra del navegador)
  var esInicio = /\/(index\.html)?$/.test(location.pathname);
  function botonInicio() {
    if (esInicio || document.getElementById('pwaHome')) return;
    var a = document.createElement('a');
    a.id = 'pwaHome'; a.href = './'; a.textContent = '‹ Apps de campo';
    a.setAttribute('style', 'display:block;background:#16536b;color:#fff;font:600 14px Arial,sans-serif;padding:calc(env(safe-area-inset-top) + 8px) 14px 8px;text-decoration:none');
    document.body.insertBefore(a, document.body.firstChild);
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
