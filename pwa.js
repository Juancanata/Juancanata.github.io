/* Apps de campo: modo sin internet, menú ☰ (actualizaciones), botón de inicio y descargas en iPhone */
(function () {
  'use strict';
  var standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Para saber el alto de la barra de estado del iPhone (y no poner nada debajo, donde iOS difumina)
  var vp = document.querySelector('meta[name="viewport"]');
  if (vp && !/viewport-fit/.test(vp.content)) vp.content += ', viewport-fit=cover';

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

  // 2. Barra de arriba y menú ☰ (en la app instalada no hay barra del navegador)
  var esInicio = /\/(index\.html)?$/.test(location.pathname);
  // Opciones del menú (para agregar más: window.pwaMenu.push({t:'Texto', f:funcion}))
  var MENU = window.pwaMenu = [{ t: '🔄  Buscar actualizaciones', f: function () { revisarVersion(); } }];
  function botonMenu(enBarra) {
    var m = document.createElement('button');
    m.id = 'pwaMenuBtn'; m.type = 'button'; m.setAttribute('aria-label', 'Menú'); m.textContent = '☰';
    m.setAttribute('style', enBarra
      ? 'background:transparent;color:#fff;border:0;font:24px/1 Arial,sans-serif;padding:0 2px;cursor:pointer'
      : 'position:fixed;top:calc(env(safe-area-inset-top) + 20px);right:12px;z-index:9000;background:#16536b;color:#fff;border:0;border-radius:8px;width:42px;height:38px;font:22px/1 Arial,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.25);cursor:pointer');
    m.onclick = function (e) { e.stopPropagation(); abrirMenu(m); };
    return m;
  }
  function abrirMenu(btn) {
    var o = document.getElementById('pwaMenu');
    if (o) { o.remove(); return; }
    o = document.createElement('div'); o.id = 'pwaMenu';
    var r = btn.getBoundingClientRect();
    o.setAttribute('style', 'position:fixed;top:' + Math.round(r.bottom + 6) + 'px;right:12px;z-index:10002;background:#fff;color:#1d1d1f;border-radius:10px;min-width:240px;box-shadow:0 4px 18px rgba(0,0,0,.3);overflow:hidden;font:15px Arial,sans-serif');
    MENU.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = it.t;
      b.setAttribute('style', 'display:block;width:100%;text-align:left;background:#fff;color:#16536b;border:0;border-bottom:1px solid #e3e7ea;padding:13px 14px;font:600 15px Arial,sans-serif;cursor:pointer');
      b.onclick = function () { o.remove(); it.f(); };
      o.appendChild(b);
    });
    var v = document.createElement('div'); v.setAttribute('style', 'padding:9px 14px;font-size:12px;color:#777;background:#f6f7f8'); v.textContent = 'Versión …';
    o.appendChild(v); document.body.appendChild(o);
    infoInstalada().then(function (i) { v.textContent = i.v ? 'Versión ' + i.v + (i.pub ? ' · ' + fmtF(i.pub) : '') : 'Versión no instalada aún'; });
    setTimeout(function () { document.addEventListener('click', function cerrar(e) { if (!o.contains(e.target)) { o.remove(); document.removeEventListener('click', cerrar); } }); }, 0);
  }
  function botonInicio() {
    if (document.getElementById('pwaMenuBtn')) return;
    if (esInicio) { document.body.appendChild(botonMenu(false)); return; }
    var d = document.createElement('div');
    d.id = 'pwaHome';
    d.setAttribute('style', 'display:flex;align-items:center;justify-content:space-between;gap:8px;background:#16536b;color:#fff;font:600 14px Arial,sans-serif;padding:calc(env(safe-area-inset-top) + 18px) 14px 10px');
    var a = document.createElement('a');
    a.href = './'; a.textContent = '‹ Apps de campo';
    a.setAttribute('style', 'color:#fff;text-decoration:none');
    d.appendChild(a); d.appendChild(botonMenu(true));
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
  function fmtF(x) { var d = new Date(typeof x === 'number' ? x : String(x)); if (isNaN(d)) return ''; var z = function (n) { return String(n).padStart(2, '0'); };
    return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function infoInstalada() {
    return new Promise(function (res) {
      var listo = false, c = navigator.serviceWorker && navigator.serviceWorker.controller;
      function fin(i) {
        if (listo) return; listo = true; i = i || {};
        if (!i.v || !window.caches) return res(i);
        caches.open('apps-campo-' + i.v).then(function (k) { return k.match('__instalada'); })
          .then(function (r) { return r ? r.text() : null; }).then(function (t) { if (t) i.inst = +t; res(i); }).catch(function () { res(i); });
      }
      if (c && window.MessageChannel) {
        var ch = new MessageChannel();
        ch.port1.onmessage = function (e) { var d = e.data; fin(typeof d === 'string' ? { v: d } : d); };
        try { c.postMessage({ tipo: 'version' }, [ch.port2]); } catch (e) {}
      }
      setTimeout(function () {
        if (!window.caches) return fin(null);
        caches.keys().then(function (k) {
          k = k.filter(function (x) { return x.indexOf('apps-campo-') === 0; }).map(function (x) { return x.slice(11); }).sort();
          fin({ v: k[k.length - 1] });
        }).catch(function () { fin(null); });
      }, 700);
    });
  }
  function infoPublicada() {
    return fetch('sw.js?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { var m = t.match(/VERSION\s*=\s*'([^']+)'/), p = t.match(/PUBLICADA\s*=\s*'([^']+)'/); if (!m) throw 0; return { v: m[1], pub: p ? p[1] : null }; });
  }
  function lineas(i, quien) {
    var s = quien + ': <b>' + (i.v || 'no instalada') + '</b>';
    if (i.pub) s += '<br><span style="font-size:13px;color:#555">Publicada el ' + fmtF(i.pub) + '</span>';
    if (i.inst) s += '<br><span style="font-size:13px;color:#555">Cargada en tu teléfono el ' + fmtF(i.inst) + '</span>';
    return s;
  }
  function panel(html, botones, cerrarEn) {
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
    if (cerrarEn) setTimeout(function () { if (o.parentNode) o.remove(); }, cerrarEn);
  }
  function toastOk(texto) {
    var v = document.getElementById('pwaOk'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'pwaOk'; v.textContent = texto;
    v.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:10000;background:#2e7d32;color:#fff;font:600 14px Arial,sans-serif;padding:12px 14px;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,.3);text-align:center');
    document.body.appendChild(v); setTimeout(function () { if (v.parentNode) v.remove(); }, 5000);
  }
  function actualizar() {
    panel('<b>Descargando la versión nueva…</b><br>No cierres la app. Se recargará sola en unos segundos.');
    try { sessionStorage.setItem('pwaActualizado', '1'); } catch (e) {}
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
    Promise.all([infoInstalada(), infoPublicada().catch(function () { return null; })]).then(function (r) {
      var inst = r[0] || {}, pub = r[1];
      if (!pub) panel('<b>Sin señal</b><br>No se puede revisar ahora.<br><br>' + lineas(inst, 'En tu teléfono'), [['Cerrar']]);
      else if (inst.v === pub.v) panel('<b style="color:#2e7d32">✓ Tienes la versión final.</b><br>No hay actualizaciones pendientes.<br><br>' + lineas({ v: inst.v, pub: inst.pub || pub.pub, inst: inst.inst }, 'Versión') + '<br><span style="font-size:12px;color:#888">Este aviso se cierra solo.</span>', [['Cerrar']], 5000);
      else panel('<b style="color:#9a5b00">Hay una actualización pendiente.</b><br><br>' + lineas(inst, 'En tu teléfono') + '<br><br>' + lineas(pub, 'Nueva') + AVISO_RECARGA, [['Actualizar ahora', actualizar], ['Después']]);
    });
  }
  window.pwaRevisarVersion = revisarVersion;
  window.pwaInfoInstalada = infoInstalada;
  window.pwaFecha = fmtF;
  // Después de actualizar: aviso verde de 5 segundos
  var recienActualizado = false;
  try { recienActualizado = sessionStorage.getItem('pwaActualizado') === '1'; if (recienActualizado) sessionStorage.removeItem('pwaActualizado'); } catch (e) {}
  if (recienActualizado) setTimeout(function () { infoInstalada().then(function (i) { toastOk('✓ Listo, actualizado a la versión ' + (i.v || '') + (i.pub ? ' (' + fmtF(i.pub) + ')' : '') + '.'); }); }, 1200);
  // Al abrir con señal, avisar si hay una versión pendiente
  setTimeout(function () {
    if (!navigator.onLine || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    Promise.all([infoInstalada(), infoPublicada()]).then(function (r) {
      if (r[0] && r[0].v && r[1] && r[0].v !== r[1].v) aviso('Hay una actualización pendiente (' + r[1].v + ').', 'Actualizar', actualizar);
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
