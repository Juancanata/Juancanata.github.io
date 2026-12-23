/* Apps de campo: modo sin internet, menú ☰ (actualizaciones), botón de inicio y descargas en iPhone */
(function () {
  'use strict';
  var standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Tema Stantec: claro / oscuro / automático (sigue al celular)
  var TEMAS = { auto: 'Automático (según la guardia)', claro: 'Claro', oscuro: 'Oscuro' };
  function temaAct() { try { return localStorage.getItem('tema') || 'auto'; } catch (e) { return 'auto'; } }
  // Automático: claro en la guardia de día y oscuro en la de noche (07:00–19:00, o la que elegiste en el inicio)
  function temaVer() { var t = temaAct(); if (t !== 'auto') return t; var h = new Date().getHours(), m = null; try { m = JSON.parse(localStorage.getItem('turno_mano') || 'null'); } catch (e) {} return (m && m.hasta > Date.now() ? m.t === 'N' : h < 7 || h >= 19) ? 'oscuro' : 'claro'; }
  window.aplicarTema = function () { document.documentElement.dataset.tema = temaVer(); };
  window.aplicarTema();
  function animNo() { return document.documentElement.dataset.anim === 'no'; }
  if (!document.querySelector('link[href="tema.css"]')) { var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'tema.css'; document.head.appendChild(lk); }
  function cambiarTema() {
    var orden = ['auto', 'claro', 'oscuro'], t = orden[(orden.indexOf(temaAct()) + 1) % 3];
    try { localStorage.setItem('tema', t); } catch (e) {}
    window.aplicarTema();
  }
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

  // Avance de la descarga de una versión nueva (lo manda sw.js)
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.tipo !== 'progreso') return;
    var p = Math.round(d.hechos / d.total * 100);
    // primera instalación (todavía no hay versión guardada): también se muestra la animación
    if (!document.getElementById('pwaVid') && !navigator.serviceWorker.controller && p < 100) window.campoAnim.abrir('Guardando las apps en el teléfono…', 'Deja esta página abierta unos segundos.');
    if (document.getElementById('pwaVid')) { animCarga(p); if (p >= 100 && !navigator.serviceWorker.controller) window.campoAnim.cerrar(); return; }
    var t = document.getElementById('pwaPct'), b = document.getElementById('pwaBarra');
    if (t) t.textContent = p + '%'; if (b) b.style.width = p + '%';
  });

  // Animación de la perforadora durante la descarga (img/carga.mp4, 16 s):
  // 0–50 % el camión avanza con la barra (su centro va en el borde naranja), 50–100 % baja patas y levanta el mástil,
  // al 100 % perfora en bucle (12–16 s del video) hasta que la app se recarga.
  var ANIM = { cur: 0, meta: 0, corre: false, url: null, bucle: false, tb: 0, fin: -1, alCerrar: null };
  function tiempoCarga(p) { return p <= 50 ? p / 50 * 7.5 : 7.5 + (p - 50) / 50 * 4.5; }
  function videoCarga(v) {
    if (!v) return;
    v.muted = true;
    v.addEventListener('loadeddata', function () { if (!ANIM.bucle) v.play().then(function () { if (!ANIM.bucle) v.pause(); }).catch(function () {}); }, { once: true });
    if (ANIM.url) { v.src = ANIM.url; return; }
    fetch('img/carga.mp4').then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (bl) { ANIM.url = URL.createObjectURL(bl); v.src = ANIM.url; }).catch(function () {});
  }
  function animCarga(p) {
    ANIM.meta = Math.max(ANIM.meta, Math.min(100, p));
    if (ANIM.corre) return;
    ANIM.corre = true;
    (function paso() {
      var v = document.getElementById('pwaVid'), ahora = performance.now();
      if (!v) { ANIM.corre = false; ANIM.cur = 0; ANIM.meta = 0; ANIM.bucle = false; ANIM.fin = -1; if (ANIM.alCerrar) { ANIM.alCerrar(); ANIM.alCerrar = null; } return; }
      if (ANIM.fin >= 0 && ANIM.cur >= 100 && (v.readyState < 1 || (ANIM.tb && ahora - ANIM.tb >= ANIM.fin))) { var pp = document.getElementById('pwaPanel'); if (pp) pp.remove(); requestAnimationFrame(paso); return; }
      if (ANIM.cur < ANIM.meta) ANIM.cur = Math.min(ANIM.meta, ANIM.cur + Math.max(0.15, (ANIM.meta - ANIM.cur) * 0.06));
      var b = document.getElementById('pwaBarra'), t = document.getElementById('pwaPct');
      if (b) b.style.width = ANIM.cur + '%'; if (t) t.textContent = Math.floor(ANIM.cur) + '%';
      // 0–50 %: el camión es una imagen que se mueve con la barra (su centro en el borde naranja) y gira las ruedas
      var cam = document.getElementById('pwaCam'), manejando = ANIM.cur < 50;
      if (cam) {
        cam.style.display = manejando ? '' : 'none'; v.style.visibility = manejando ? 'hidden' : 'visible';
        if (manejando) {
          cam.style.left = (ANIM.cur - 23.24) + '%';
          if (ANIM.cur !== ANIM.prev && ahora - (ANIM.tr || 0) > 50) { ANIM.rueda = ((ANIM.rueda || 0) + 1) % 6; ANIM.tr = ahora; cam.style.backgroundPosition = (ANIM.rueda * 20) + '% 0'; }
          ANIM.prev = ANIM.cur;
          if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - 7.5) > 0.05) v.currentTime = 7.5;
          requestAnimationFrame(paso); return;
        }
      }
      if (v.readyState >= 1) {
        if (ANIM.cur >= 100) {
          if (!ANIM.bucle) { ANIM.bucle = true; ANIM.tb = ahora; v.currentTime = 12; v.play().catch(function () {}); }
          else if (v.ended || v.currentTime >= 15.9) { v.currentTime = 12; v.play().catch(function () {}); }
        } else {
          var tt = tiempoCarga(ANIM.cur);
          if (!v.seeking && Math.abs(v.currentTime - tt) > 0.045) v.currentTime = tt;
        }
      }
      requestAnimationFrame(paso);
    })();
  }

  // Para usar la animación en cualquier carga: campoAnim.abrir(título, texto) → .pct(0–100) → await .cerrar()
  // cerrar() llega al 100 %, perfora un momento y se cierra; cerrar(0) cierra al toque (p. ej. si hubo un error)
  window.campoAnim = {
    abrir: function (titulo, texto) {
      panel('<div id="pwaAnimBox" style="position:relative;width:100%;aspect-ratio:720/290;background:#fff;border-radius:12px;overflow:hidden;margin-bottom:12px">' +
        '<video id="pwaVid" muted playsinline preload="auto" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;visibility:hidden"></video>' +
        '<div id="pwaCam" style="position:absolute;top:0;height:100%;width:46.875%;left:-23.24%;background:url(img/carga_camion.webp) 0 0/600% 100% no-repeat"></div>' +
        '<div style="position:absolute;left:0;right:0;top:83%;height:7px;background:#E2DDDB;overflow:hidden"><div id="pwaBarra" style="height:100%;width:0;background:#ED6631"></div></div>' +
        '<span id="pwaPct" style="position:absolute;top:8px;right:12px;font:700 24px Roboto,Arial,sans-serif;color:#3A3A3A">0%</span></div>' +
        '<b id="pwaAnimTit"></b><br><span id="pwaAnimTx"></span>');
      document.getElementById('pwaAnimTit').textContent = titulo || 'Cargando…';
      document.getElementById('pwaAnimTx').textContent = texto || '';
      if (ANIM.alCerrar) { ANIM.alCerrar(); ANIM.alCerrar = null; }
      ANIM.cur = 0; ANIM.meta = 0; ANIM.bucle = false; ANIM.tb = 0; ANIM.fin = -1;
      videoCarga(document.getElementById('pwaVid')); animCarga(0);
    },
    pct: function (p) { if (document.getElementById('pwaVid')) animCarga(p); },
    texto: function (titulo, texto) { var a = document.getElementById('pwaAnimTit'), b = document.getElementById('pwaAnimTx'); if (a && titulo) a.textContent = titulo; if (b && texto != null) b.textContent = texto; },
    cerrar: function (ms) {
      if (!document.getElementById('pwaVid')) return Promise.resolve();
      if (ms === 0) { var pp = document.getElementById('pwaPanel'); if (pp) pp.remove(); return Promise.resolve(); }
      return new Promise(function (res) { var prev = ANIM.alCerrar; ANIM.alCerrar = function () { if (prev) prev(); res(); }; ANIM.fin = ms == null ? 1300 : ms; animCarga(100); });
    }
  };

  // 2. Barra de arriba y menú ☰ (en la app instalada no hay barra del navegador)
  var esInicio = /\/(index\.html)?$/.test(location.pathname);
  // Opciones del menú (para agregar más: window.pwaMenu.push({t:'Texto', f:funcion}))
  var MENU = window.pwaMenu = [
    { t: '🔄  Buscar actualizaciones', f: function () { revisarVersion(); } },
    { t: '📲  Instalar en el iPhone', f: function () { panel('<b>Instalar en el iPhone</b><ol style="padding-left:20px;margin:8px 0">' +
        '<li>Abre <b>juancanata.github.io</b> en <b>Safari</b>, con internet.</li>' +
        '<li>Toca <b>Compartir</b> (cuadro con flecha) → <b>Agregar a pantalla de inicio</b>.</li>' +
        '<li>Abre el ícono <b>Campo</b> y entra una vez a cada app.</li>' +
        '<li>Prueba en modo avión antes de subir a campo.</li></ol>' +
        (standalone ? '<span style="font-size:13px;color:var(--ok,#1E6B34)">✓ Ya la tienes instalada en este teléfono.</span>' : ''), [['Cerrar']]); } },
    { t: '📝  Nombres de archivos', f: function () { if (window.Proyectos && window.Proyectos.verNombres) window.Proyectos.verNombres(); } },
    { t: function () { return '🌓  Tema: ' + TEMAS[temaAct()]; }, f: function () { cambiarTema(); var b = document.getElementById('pwaMenuBtn') || document.getElementById('pwaTabMenu'); if (b) abrirMenu(b); }, queda: true },
    { t: function () { return '✨  Animaciones: ' + (animNo() ? 'No' : 'Sí'); }, f: function () { var no = !animNo(); try { if (no) localStorage.setItem('anim', 'no'); else localStorage.removeItem('anim'); } catch (e) {} if (no) document.documentElement.dataset.anim = 'no'; else delete document.documentElement.dataset.anim; var b = document.getElementById('pwaMenuBtn') || document.getElementById('pwaTabMenu'); if (b) abrirMenu(b); }, queda: true }
  ];
  // Un dato con error se sacude un momento al terminar de escribirlo
  document.addEventListener('change', function (e) { var i = e.target, c = i.closest && i.closest('div'); if (!c) return; setTimeout(function () { var er = c.querySelector(':scope>.err'); if (!er || !er.textContent.trim()) return; i.classList.remove('sacude'); void i.offsetWidth; i.classList.add('sacude'); }, 30); });
  function botonMenu(enBarra) {
    var m = document.createElement('button');
    m.id = 'pwaMenuBtn'; m.type = 'button'; m.setAttribute('aria-label', 'Menú'); m.textContent = '☰';
    m.setAttribute('style', enBarra
      ? 'background:transparent;color:#fff;border:0;font:24px/1 Arial,sans-serif;padding:0;width:44px;height:44px;margin-right:-8px;cursor:pointer'
      : 'position:fixed;top:calc(env(safe-area-inset-top) + 20px);right:max(12px, calc((100vw - 1100px) / 2));z-index:9000;background:#000;color:#fff;border:0;border-bottom:3px solid #ED6631;border-radius:8px;width:42px;height:38px;font:22px/1 Arial,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.25);cursor:pointer');
    m.onclick = function (e) { e.stopPropagation(); abrirMenu(m); };
    return m;
  }
  function abrirMenu(btn) {
    var o = document.getElementById('pwaMenu');
    if (o) { o.remove(); return; }
    o = document.createElement('div'); o.id = 'pwaMenu';
    var r = btn.getBoundingClientRect(), abajo = r.top > window.innerHeight / 2;
    o.setAttribute('style', 'position:fixed;' + (abajo ? 'bottom:' + Math.round(window.innerHeight - r.top + 6) : 'top:' + Math.round(r.bottom + 6)) + 'px;right:' + Math.max(12, Math.round(window.innerWidth - r.right)) + 'px;z-index:10002;background:var(--card,#fff);color:var(--fg,#000);border:1px solid var(--line,#E2DDDB);border-radius:12px;min-width:250px;box-shadow:0 6px 22px rgba(0,0,0,.35);overflow:hidden;font:15px Roboto,Arial,sans-serif');
    MENU.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = typeof it.t === 'function' ? it.t() : it.t;
      b.setAttribute('style', 'display:block;width:100%;text-align:left;background:transparent;color:var(--fg,#000);border:0;border-bottom:1px solid var(--line,#E2DDDB);padding:14px;font:500 15px Roboto,Arial,sans-serif;cursor:pointer');
      b.onclick = function () { o.remove(); it.f(); };
      o.appendChild(b);
    });
    var v = document.createElement('div'); v.setAttribute('style', 'padding:9px 14px;font-size:12px;color:var(--muted,#55504B);background:var(--soft,#F7F5F3)'); v.textContent = 'Versión …';
    o.appendChild(v); document.body.appendChild(o);
    infoInstalada().then(function (i) { v.textContent = i.v ? 'Versión ' + i.v + (i.pub ? ' · ' + fmtF(i.pub) : '') : 'Versión no instalada aún'; });
    setTimeout(function () { document.addEventListener('click', function cerrar(e) { if (!o.contains(e.target)) { o.remove(); document.removeEventListener('click', cerrar); } }); }, 0);
  }
  // Último cálculo abierto (para "Seguir donde te quedaste" en el inicio)
  try { var pag = location.pathname.split('/').pop(); if (/^(soplado|sarta|lugeon|casagrande|perm)\.html$/.test(pag)) localStorage.setItem('ultimoCalculo', pag + (pag === 'soplado.html' && /[?&]tab=niv\b/.test(location.search) ? '?tab=niv' : '')); } catch (e) {}
  function botonInicio() {
    if (document.getElementById('pwaMenuBtn')) return;
    var tm = document.getElementById('pwaTabMenu');
    if (tm) { tm.onclick = function (e) { e.stopPropagation(); abrirMenu(tm); }; return; }
    if (esInicio) { document.body.appendChild(botonMenu(false)); return; }
    var d = document.createElement('div');
    d.id = 'pwaHome';
    d.setAttribute('style', 'position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#000;color:#fff;border-bottom:3px solid #ED6631;font:500 15px Roboto,Arial,sans-serif;padding:calc(env(safe-area-inset-top) + 18px) 14px 10px');
    // Ruta arriba: Apps de campo › nombre de la app (el primer tramo vuelve al inicio, en su pestaña)
    var PAG = { 'soplado.html': [/[?&]tab=niv\b/.test(location.search) ? 'Nivel de agua' : 'Soplado del pozo', 'cal'], 'sarta.html': ['Sarta', 'cal'], 'lugeon.html': ['Lugeon', 'cal'], 'casagrande.html': ['Casagrande', 'cal'], 'perm.html': ['Lefranc', 'cal'], 'vibrante.html': ['Cuerda vibrante', 'cal'], 'reporte.html': ['Reporte diario', 'rep'], 'fotos.html': ['Fotos de cajas', 'rep'], 'relevo.html': ['Cambio de guardia', 'rep'], 'estado.html': ['Estado del sondaje', 'rep'], 'logueo.html': ['Logueo', 'rep'], 'manuales.html': ['Manuales', 'rep'] };
    var pg = PAG[location.pathname.split('/').pop()];
    var ruta = document.createElement('a');
    ruta.href = './'; ruta.className = 'pwaRuta';
    ruta.onclick = function () { try { if (pg) localStorage.setItem('inicioTab', pg[1]); } catch (e) {} };
    var a = document.createElement('span'); a.className = pg ? 'pwaRuta1' : '';
    a.textContent = pg ? '‹ Apps de campo ›' : '‹ Apps de campo';
    ruta.appendChild(a);
    if (pg) { var nom = document.createElement('b'); nom.className = 'pwaRuta2'; nom.textContent = pg[0]; ruta.appendChild(nom); }
    // en la computadora va al costado; en el celular, debajo (por el espacio)
    if (!document.getElementById('pwaRutaCss')) { var cs = document.createElement('style'); cs.id = 'pwaRutaCss';
      cs.textContent = '.pwaRuta{display:flex;align-items:baseline;gap:8px;min-width:0;flex:1;color:#fff;text-decoration:none;white-space:nowrap}' +
        '.pwaRuta1{color:#fff}.pwaRuta2{font-weight:600;overflow:hidden;text-overflow:ellipsis}' +
        '@media (max-width:640px){.pwaRuta{flex-direction:column;align-items:flex-start;gap:0;line-height:1.2}.pwaRuta1{font-size:12px;color:#cfcac6}.pwaRuta2{font-size:16px;max-width:100%}}';
      document.head.appendChild(cs); }
    d.appendChild(ruta); d.appendChild(botonMenu(true));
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
    v.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:10000;background:#1C1A18;color:#F2EFEC;border-left:4px solid #ED6631;font:14px Roboto,Arial,sans-serif;padding:12px;border-radius:10px;display:flex;gap:10px;align-items:center;box-shadow:0 2px 10px rgba(0,0,0,.3)');
    var s = document.createElement('span'); s.style.flex = '1'; s.textContent = texto;
    var b = document.createElement('button'); b.textContent = boton;
    b.setAttribute('style', 'background:#ED6631;color:#000;border:0;border-radius:8px;padding:8px 12px;font:700 14px Roboto,Arial,sans-serif');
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
    if (i.pub) s += '<br><span style="font-size:13px;color:var(--muted,#55504B)">Publicada el ' + fmtF(i.pub) + '</span>';
    if (i.inst) s += '<br><span style="font-size:13px;color:var(--muted,#55504B)">Cargada en tu teléfono el ' + fmtF(i.inst) + '</span>';
    return s;
  }
  function panel(html, botones, cerrarEn) {
    var o = document.getElementById('pwaPanel');
    if (o) o.remove();
    o = document.createElement('div'); o.id = 'pwaPanel';
    o.setAttribute('style', 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px');
    var b = document.createElement('div');
    b.setAttribute('style', 'background:var(--card,#fff);color:var(--fg,#000);border:1px solid var(--line,#E2DDDB);max-width:420px;width:100%;border-radius:14px;padding:16px;font:15px/1.45 Roboto,Arial,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35)');
    b.innerHTML = html;
    var f = document.createElement('div'); f.setAttribute('style', 'display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap');
    (botones || []).forEach(function (x, i) {
      var k = document.createElement('button'); k.type = 'button'; k.textContent = x[0];
      k.setAttribute('style', 'border-radius:10px;padding:9px 16px;font:700 14px Roboto,Arial,sans-serif;' + (i === 0 ? 'background:#ED6631;color:#000;border:1px solid #ED6631' : 'background:transparent;color:var(--fg,#000);border:1px solid var(--line,#C9C4BD)'));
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
    window.campoAnim.abrir('Descargando la versión nueva…', 'No cierres la app. Se recargará sola al llegar al 100%.');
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
  var AVISO_RECARGA = '<br><span style="font-size:13px;color:var(--muted,#55504B)">Al actualizar, la app se recarga. Lo que llevas en el reporte diario se guarda solo, también las fotos.</span>';
  function revisarVersion() {
    panel('Revisando la versión…');
    Promise.all([infoInstalada(), infoPublicada().catch(function () { return null; })]).then(function (r) {
      var inst = r[0] || {}, pub = r[1];
      if (!pub) panel('<b>Sin señal</b><br>No se puede revisar ahora.<br><br>' + lineas(inst, 'En tu teléfono'), [['Cerrar']]);
      else if (inst.v === pub.v) panel('<b style="color:var(--ok,#1E6B34)">✓ Tienes la versión final.</b><br>No hay actualizaciones pendientes.<br><br>' + lineas({ v: inst.v, pub: inst.pub || pub.pub, inst: inst.inst }, 'Versión') + '<br><span style="font-size:12px;color:var(--muted,#55504B)">Este aviso se cierra solo.</span>', [['Cerrar']], 5000);
      else panel('<b style="color:var(--warn,#7A4300)">Hay una actualización pendiente.</b><br><br>' + lineas(inst, 'En tu teléfono') + '<br><br>' + lineas(pub, 'Nueva') + AVISO_RECARGA, [['Actualizar ahora', actualizar], ['Después']]);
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
  // Sincronización entre equipos (Firebase)
  if (!window.Proyectos) { var pj = document.createElement('script'); pj.src = 'proyectos.js'; document.head.appendChild(pj); }
  if (!window.campoSync) { var sy = document.createElement('script'); sy.src = 'sync.js'; document.head.appendChild(sy); }
})();
