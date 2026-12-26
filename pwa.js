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
    if (!document.getElementById('pwaAnimBox') && !navigator.serviceWorker.controller && p < 100) window.campoAnim.abrir('Guardando las apps en el teléfono…', 'Deja esta página abierta unos segundos.');
    if (document.getElementById('pwaAnimBox')) { animCarga(p); if (p >= 100 && !navigator.serviceWorker.controller) window.campoAnim.cerrar(); return; }
    var t = document.getElementById('pwaPct'), b = document.getElementById('pwaBarra');
    if (t) t.textContent = p + '%'; if (b) b.style.width = p + '%';
  });

  /* ---------- la perforadora de la app: la misma en el inicio y en la pantalla de carga ----------
     Coordenadas: el pozo está en x=165 y las orugas pisan en y=428. Colores: --mNe (oscuro), --mAc (gris), --mTe (claro). */
  function maquina(collar) {
    return '<path d="M100 376h134v32H100z" fill="var(--mNe)"/><path d="M100 384h134v5H100z" fill="#ED6631"/><path d="M192 340h42v36h-42z" fill="#ED6631"/><path d="M199 348h28M199 356h28M199 364h28" stroke="var(--mNe)" stroke-width="2.5"/>' +
      '<path d="M104 352h26v24h-26z" fill="var(--mAc)"/><circle cx="112" cy="361" r="3" fill="#ED6631"/><circle cx="122" cy="361" r="3" fill="var(--mNe)"/>' +
      '<path d="M110 406h116a11 11 0 0 1 0 22H110a11 11 0 0 1 0-22z" fill="var(--mNe)"/><path class="mqOru" d="M110 406h116a11 11 0 0 1 0 22H110a11 11 0 0 1 0-22z" fill="none" stroke="var(--mAc)" stroke-width="2.6" stroke-dasharray="8 1.8"/>' +
      '<g fill="var(--mAc)"><circle cx="112" cy="417" r="5"/><circle cx="136" cy="417" r="4"/><circle cx="165" cy="417" r="4"/><circle cx="194" cy="417" r="4"/><circle cx="222" cy="417" r="5"/></g>' +
      '<g class="mqMas"><path d="M152 122v300M178 122v300" stroke="#ED6631" stroke-width="5"/><path d="M152 140l26 22l-26 22l26 22l-26 22l26 22l-26 22l26 22l-26 22l26 22l-26 22l26 22" fill="none" stroke="var(--mAc)" stroke-width="1.8"/>' +
      '<path d="M142 112h46v12h-46z" fill="var(--mNe)" stroke="var(--mAc)" stroke-width="1.5"/><circle cx="165" cy="106" r="6" fill="#F6B594"/>' +
      '<path d="M165 176V424" stroke="var(--mTe)" stroke-width="7"/><path class="mqBar" d="M165 176V424" stroke="var(--mNe)" stroke-width="7" stroke-dasharray="3 17"/>' +
      '<g class="mqCab"><path d="M145 158h40v30h-40z" fill="var(--mNe)" stroke="#ED6631" stroke-width="3"/><path d="M155 188h20v8h-20z" fill="var(--mAc)"/></g></g>' +
      (collar ? '<ellipse cx="165" cy="434" rx="19" ry="6" fill="#000"/><path d="M156 422h18v11h-18z" fill="var(--mAc)"/><g fill="#7DB3E8"><circle class="mqGo" cx="178" cy="428" r="2.4"/><circle class="mqGo" cx="178" cy="428" r="2" style="animation-delay:.45s"/><circle class="mqGo" cx="178" cy="428" r="2.6" style="animation-delay:.9s"/></g>' : '');
  }
  window.campoMaquina = maquina;
  var esNoche = function () { return document.documentElement.dataset.tema === 'oscuro'; };
  (function () { var c = document.createElement('style'); c.id = 'campoMaqCss';
    c.textContent = '.mq{--mNe:#2B2724;--mAc:#6E675F;--mTe:#fff}.mq.n{--mNe:#131110;--mAc:#A39B92;--mTe:#D9D3CC}' +
      '.mq.per .mqCab{animation:mqCab 9s ease-in-out infinite}.mq.per .mqBar{animation:mqBar .5s linear infinite}.mq.per .mqGo{animation:mqGo 1.3s infinite}' +
      '@keyframes mqCab{50%{transform:translateY(118px)}}@keyframes mqBar{to{stroke-dashoffset:-20}}@keyframes mqGo{from{transform:translate(0,0);opacity:1}to{transform:translate(26px,12px);opacity:0}}' +
      '#pwaAnimBox{position:relative;width:100%;border-radius:14px;overflow:hidden;margin-bottom:14px}#pwaAnimBox svg{display:block;width:100%;height:auto}#pwaAnimBox .mq.per .mqCab{animation-duration:1.8s}#pwaAnimBox .mq.n{--mNe:#4A443E;--mAc:#B8B0A7}' +
      '#pwaPct{position:absolute;top:8px;right:12px;font:700 24px Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums}' +
      '@media (prefers-reduced-motion:reduce){.mq *{animation:none!important}}';
    document.head.appendChild(c); })();

  /* Pantalla de carga: 0–50 % la perforadora avanza sobre la barra (su centro va en el borde naranja), 50–100 % se detiene y levanta
     el mástil, y al 100 % perfora hasta que la app se recarga o termina la carga. */
  var ANIM = { cur: 0, meta: 0, corre: false, tb: 0, fin: -1, alCerrar: null };
  /* ¿Se está trabajando en calicatas? (su app, o los manuales y el inicio con una calicata elegida). Devuelve sus datos o null */
  function calicata() {
    var g = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, pg = location.pathname.split('/').pop(), id = g('calicata_activa'), d = id && g('sondaje_' + id);
    d = d && d.tipo === 'calicata' ? d : null; return pg === 'calicatas.html' || (g('proyecto_tipo') === 'calicata' && /^(|index\.html|manuales\.html)$/.test(pg)) ? d || {} : null;
  }
  window.campoCalicata = calicata;
  function escenaCarga() {
    var K = calicata(); if (K && window.CalDib) return window.CalDib.carga.html(esNoche(), /manual/i.test(K.metodo || '')); // en calicatas: la excavadora, o la cuadrilla si es a mano
    var n = esNoche(), c = n ? ['#0B0A09', '#2B2724', '#1C1A18', '#8C857D', '#4A3524', '#35302C', 'rgba(255,255,255,.16)', '#000', '#C9C4BD', '#34302C'] : ['#FBE3D6', '#B7AFA7', '#D3CCC5', '#fff', '#E5CBA8', '#D3CCC5', 'rgba(0,0,0,.17)', '#F7F5F3', '#55504B', '#C9C4BD'];
    return '<svg viewBox="0 0 360 194" aria-hidden="true" class="mq' + (n ? ' n' : '') + '" id="pwaMaq"><path d="M0 0H360V194H0z" fill="' + c[0] + '"/>' +
      (n ? '<g fill="#fff"><circle cx="24" cy="26" r="1.1"/><circle cx="70" cy="14" r="1.4"/><circle cx="104" cy="40" r="1"/><circle cx="150" cy="18" r="1.2"/><circle cx="212" cy="26" r="1.3"/><circle cx="276" cy="12" r="1"/><circle cx="334" cy="52" r="1.2"/></g><circle cx="248" cy="48" r="14" fill="#F2EFEC"/><circle cx="242" cy="44" r="12.4" fill="#0B0A09"/>' : '<circle cx="248" cy="48" r="22" fill="#F6B594"/><circle cx="248" cy="48" r="14" fill="#ED6631"/>') +
      '<path d="M0 108L50 70L92 98L142 56L190 100L238 72L290 104L360 66V140H0Z" fill="' + c[1] + '"/><path d="M142 56L155 70L142 75L132 65Z M238 72L250 84L238 87L229 80Z M50 70L61 80L50 83L42 76Z" fill="' + c[3] + '"/><path d="M0 128L64 108L120 124L196 104L276 126L360 110V140H0Z" fill="' + c[2] + '"/>' +
      '<path d="M0 144H360V194H0z" fill="' + c[4] + '"/><path d="M0 170Q40 164 90 169T190 168T290 170T360 167V194H0z" fill="' + c[5] + '"/><g fill="' + c[6] + '"><circle cx="30" cy="157" r="2"/><circle cx="82" cy="153" r="1.4"/><circle cx="118" cy="161" r="2"/><circle cx="238" cy="156" r="2"/><circle cx="276" cy="162" r="1.4"/><circle cx="326" cy="155" r="2"/></g><path d="M20 194l22-22M96 194l20-24M232 194l20-24M306 194l22-24" stroke="' + c[6] + '" stroke-width="1.5"/>' +
      '<g id="pwaHue"><path id="pwaHueR" d="M174.5 144h11v0h-11z" fill="' + c[7] + '" stroke="' + c[8] + '" stroke-width="1.4"/><path id="pwaHueB" d="M180 144v0" stroke="' + c[8] + '" stroke-width="3"/><path id="pwaHueC" d="M0 0h11v5l-2 3h-7l-2-3z" fill="#ED6631" transform="translate(174.5 -20)"/></g>' +
      '<path d="M0 138H360V145H0z" fill="' + c[9] + '"/><path id="pwaBarra" d="M0 138H0V145H0z" fill="#ED6631"/><g id="pwaRig">' + maquina(false) + '</g></svg>';
  }
  function cuadroCarga(ahora) {
    if (document.getElementById('cgHue')) { window.CalDib.carga.cuadro(document.getElementById('pwaMaq'), ANIM.cur, ahora, ANIM.tb ? ahora - ANIM.tb : 0); document.getElementById('pwaPct').textContent = Math.floor(ANIM.cur) + '%'; return; }
    var p = ANIM.cur, x = p < 50 ? p * 3.6 : 180, k = Math.max(0, Math.min(1, (p - 50) / 45)), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, g = document.getElementById('pwaRig'); if (!g) return;
    g.setAttribute('transform', 'translate(' + (x - 59.4).toFixed(2) + ' ' + (138 - 154.1).toFixed(2) + ') scale(.36)');
    g.querySelector('.mqMas').setAttribute('transform', 'rotate(' + (-90 * (1 - e)).toFixed(2) + ' 165 326)');
    g.querySelector('.mqOru').setAttribute('stroke-dashoffset', (-x * 2.78).toFixed(1));
    document.getElementById('pwaBarra').setAttribute('d', 'M0 138H' + (p * 3.6).toFixed(1) + 'V145H0z');
    var h = ANIM.tb ? Math.min(40, (ahora - ANIM.tb) / 1000 * 26) : 0;   // al 100 % el pozo baja de verdad
    if (h) { document.getElementById('pwaHueR').setAttribute('d', 'M174.5 144h11v' + h.toFixed(1) + 'h-11z'); document.getElementById('pwaHueB').setAttribute('d', 'M180 144v' + h.toFixed(1)); document.getElementById('pwaHueC').setAttribute('transform', 'translate(174.5 ' + (143 + h).toFixed(1) + ')'); }
    document.getElementById('pwaPct').textContent = Math.floor(p) + '%';
  }
  function animCarga(p) {
    ANIM.meta = Math.max(ANIM.meta, Math.min(100, p));
    if (ANIM.corre) return;
    ANIM.corre = true;
    (function paso() {
      var ahora = performance.now();
      if (!document.getElementById('pwaAnimBox')) { ANIM.corre = false; ANIM.cur = 0; ANIM.meta = 0; ANIM.tb = 0; ANIM.fin = -1; if (ANIM.alCerrar) { ANIM.alCerrar(); ANIM.alCerrar = null; } return; }
      if (ANIM.fin >= 0 && ANIM.tb && ahora - ANIM.tb >= ANIM.fin) { var pp = document.getElementById('pwaPanel'); if (pp) pp.remove(); requestAnimationFrame(paso); return; }
      if (ANIM.cur < ANIM.meta) ANIM.cur = Math.min(ANIM.meta, ANIM.cur + Math.max(0.15, (ANIM.meta - ANIM.cur) * 0.06));
      if (ANIM.cur >= 100 && !ANIM.tb) { ANIM.tb = ahora; document.getElementById('pwaMaq').classList.add('per'); }
      cuadroCarga(ahora);
      requestAnimationFrame(paso);
    })();
  }

  // Para usar la animación en cualquier carga: campoAnim.abrir(título, texto) → .pct(0–100) → await .cerrar()
  // cerrar() llega al 100 %, perfora un momento y se cierra; cerrar(0) cierra al toque (p. ej. si hubo un error)
  window.campoAnim = {
    abrir: function (titulo, texto) {
      panel('<div id="pwaAnimBox">' + escenaCarga() + '<span id="pwaPct" style="color:' + (esNoche() ? '#F2EFEC' : '#000') + '">0%</span></div><b id="pwaAnimTit"></b><br><span id="pwaAnimTx"></span>');
      document.getElementById('pwaAnimTit').textContent = titulo || 'Cargando…';
      document.getElementById('pwaAnimTx').textContent = texto || '';
      if (ANIM.alCerrar) { ANIM.alCerrar(); ANIM.alCerrar = null; }
      ANIM.cur = 0; ANIM.meta = 0; ANIM.tb = 0; ANIM.fin = -1;
      cuadroCarga(0); animCarga(0);
    },
    pct: function (p) { if (document.getElementById('pwaAnimBox')) animCarga(p); },
    texto: function (titulo, texto) { var a = document.getElementById('pwaAnimTit'), b = document.getElementById('pwaAnimTx'); if (a && titulo) a.textContent = titulo; if (b && texto != null) b.textContent = texto; },
    cerrar: function (ms) {
      if (!document.getElementById('pwaAnimBox')) return Promise.resolve();
      if (ms === 0) { var pp = document.getElementById('pwaPanel'); if (pp) pp.remove(); return Promise.resolve(); }
      return new Promise(function (res) { var prev = ANIM.alCerrar; ANIM.alCerrar = function () { if (prev) prev(); res(); }; ANIM.fin = ms == null ? 1300 : ms; animCarga(100); });
    }
  };

  // 2. Barra de arriba y menú ☰ (en la app instalada no hay barra del navegador)
  var esInicio = /\/(index\.html)?$/.test(location.pathname);
  /* ---------- las apps (una sola lista: la usan el inicio y el botón ☰) ---------- */
  var IC = { inicio: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', mas: 'M4 7h16M4 12h16M4 17h16', man: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
    hoy: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 3v4M16 3v4M8.5 13.5l2.5 2.5 4.5-5', cerrar: 'M6 6l12 12M18 6L6 18', act: 'M20 11a8 8 0 0 0-14.3-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4L20 15M20 20v-5h-5', tel: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 6v7M9 10.5l3 3 3-3M10 18h4',
    nom: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', tema: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z', anim: 'M5 3l1.6 3.4L10 8l-3.4 1.6L5 13 3.4 9.6 0 8l3.4-1.6zM16 8l2.2 4.8L23 15l-4.8 2.2L16 22l-2.2-4.8L9 15l4.8-2.2z', nube: 'M7 19a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 8.5 5.3 5.3 0 0 1 17.5 19zM12 16v-5M9.8 12.8L12 10.6l2.2 2.2' };
  var APPS = window.campoApps = [
    { u: 'estado.html', n: 'Estado', l: 'Estado del sondaje', d: 'M3 20h18M6 16v-4M10 16V8M14 16v-6M18 16V5' },
    { u: 'sarta.html', n: 'Sarta', l: 'Sarta', d: 'M9 2v20M15 2v20M6 6h12M6 12h12M6 18h12' },
    { u: 'soplado.html?tab=niv', n: 'Nivel de agua', l: 'Nivel de agua', d: 'M12 3c-3.5 4.5-6 7.8-6 11a6 6 0 0 0 12 0c0-3.2-2.5-6.5-6-11zM9.5 15a2.5 2.5 0 0 0 2.5 2.5' },
    { u: 'logueo.html', n: 'Logueo', l: 'Logueo', d: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 9h18M3 14h18M9 4v16' },
    { u: 'fotos.html', n: 'Fotos de cajas', l: 'Fotos de cajas', d: 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0' },
    { u: 'muestreo.html', n: 'Muestreo', l: 'Plan de muestreo', d: 'M8 4H5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3M9 2.5h6v4H9zM8 11h8M8 15h3M13 15h3M8 18.5h5' },
    { u: 'lugeon.html', n: 'Lugeon', l: 'Lugeon', d: 'M3 20h18M3 20V4M6 16l4-5 3 3 6-7' },
    { u: 'perm.html', n: 'Lefranc', l: 'Lefranc', d: 'M8 2h8M9 2v6l-4 9a3 3 0 0 0 2.7 4h8.6a3 3 0 0 0 2.7-4l-4-9V2M7 15h10' },
    { u: 'descarga.html', n: 'Descarga', l: 'Ensayo de descarga', d: 'M4 21V9h5M9 6v6M9 9h5M14 5v8M11.5 5h5M14 9h3q4 0 4 5M21 17v1M18.500 19v1M2 21h6' },
    { u: 'suelo.html', n: 'SPT y Shelby', l: 'SPT, LPT y Shelby', d: 'M7 2h10v5H7zM12 7v5M9 12h6v6l-3 4-3-4zM4 16v5M20 16v5' },
    { u: 'soplado.html', n: 'Soplado', l: 'Soplado del pozo', d: 'M7 3v18M17 3v18M12 15V6M8.8 9.2 12 6l3.2 3.2M7 18.5h10' },
    { u: 'casagrande.html', n: 'Casagrande', l: 'Casagrande', d: 'M10 2h4v20h-4zM10 15h4M10 17h4M10 19h4M5 6h3M16 6h3' },
    { u: 'vibrante.html', n: 'Cuerda vibrante', l: 'Cuerda vibrante', d: 'M12 2v7M10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-3a1.5 1.5 0 0 1-1.5-1.5v-6a1.5 1.5 0 0 1 1.5-1.5zM11 21h2M5 11c-1 1.6-1 3.4 0 5M19 11c1 1.6 1 3.4 0 5' },
    { u: 'tuberia.html', n: 'Tubería', l: 'Tubería del piezómetro', d: 'M9 2h6v20H9zM9 7h6M9 12h6M9 17h6M11.5 14.5h1M11.5 19.5h1M4 4v16M3 4h2M3 20h2' },
    { u: 'reporte.html', n: 'Reporte diario', l: 'Reporte diario', d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6M9 9h2' },
    { u: 'relevo.html', n: 'Cambio de guardia', l: 'Cambio de guardia', d: 'M4 8h13l-3-3M20 16H7l3 3' },
    { u: 'calicatas.html', n: 'Calicata', l: 'Calicata', d: 'M2 6h20M5 6l3 14h8l3-14M8 11h8M9.5 15.5h5' }];
  window.campoIconos = IC;
  function icono(d, t) { return '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  window.campoIcono = icono;
  function appDe(u) { return APPS.filter(function (a) { return a.u === u; })[0] || null; }
  // Página abierta ahora, y las últimas que usaste (para «Seguir» en el inicio y «Las últimas» en ☰)
  var pagina = location.pathname.split('/').pop(), aqui = pagina === 'soplado.html' && /[?&]tab=niv\b/.test(location.search) ? 'soplado.html?tab=niv' : pagina;
  function ultimas() { try { var L = JSON.parse(localStorage.getItem('ultimasApps') || '[]'); return Array.isArray(L) ? L.filter(appDe) : []; } catch (e) { return []; } }
  window.campoUltimas = ultimas;
  if (appDe(aqui)) try { localStorage.setItem('ultimasApps', JSON.stringify([aqui].concat(ultimas().filter(function (u) { return u !== aqui; })).slice(0, 6))); } catch (e) {}

  /* ---------- hoja que sube desde abajo ---------- */
  (function () { var c = document.createElement('style'); c.id = 'cHojaCss';
    c.textContent = '.cHoja{position:fixed;inset:0;z-index:10002;font:15px/1.4 Roboto,Arial,sans-serif;color:var(--fg,#000)}.cHoja .velo{position:absolute;inset:0;background:rgba(0,0,0,.55);animation:cHv .25s}' +
      '.cHoja>section{position:absolute;left:0;right:0;bottom:0;max-width:620px;margin:0 auto;max-height:calc(100% - env(safe-area-inset-top,0px) - 24px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 16px);background:var(--bg,#F2EFEC);border-radius:26px 26px 0 0;animation:cHs .38s cubic-bezier(.2,.9,.3,1)}' +
      '.cHoja .hc{position:sticky;top:0;z-index:3;margin:0 -16px;padding:10px 16px 8px;background:var(--bg,#F2EFEC);touch-action:none}.cHoja .asa{width:44px;height:5px;border-radius:3px;background:var(--muted,#55504B);opacity:.55;margin:0 auto 6px}.cHoja .hc>div:last-child{display:flex;align-items:center;justify-content:space-between;gap:10px}.cHoja h2{margin:0;font-size:19px;font-weight:700}' +
      '.cHoja .hx{display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin-right:-8px;border:0;background:none;color:inherit;cursor:pointer}' +
      '@keyframes cHs{from{transform:translateY(100%)}}@keyframes cHv{from{opacity:0}}' +
      '.cUl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.cUl a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:98px;padding:8px 4px;border-radius:20px;background:#ED6631;color:#000;font-size:15px;font-weight:700;line-height:1.15;text-align:center;text-decoration:none}' +
      '.cTo{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 6px}.cTo a{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:84px;font-size:13px;font-weight:500;line-height:1.2;text-align:center;color:inherit;text-decoration:none}.cTo span{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;background:var(--accbg,#FDE7DC);color:var(--pri,#B84A1B)}.cTo a[aria-current] span{box-shadow:0 0 0 3px #ED6631}.cGr{border:1px solid var(--line,#D8D3CE);border-radius:14px;margin-top:12px;padding:0 12px}.cGr summary{display:flex;align-items:center;min-height:52px;font-size:16px;font-weight:700;cursor:pointer;list-style:none}.cGr summary::before{content:none!important}.cGr summary::-webkit-details-marker{display:none}.cGr summary::after{content:"";flex:none;width:9px;height:9px;margin:0 4px 0 auto;border:solid var(--pri,#B84A1B);border-width:0 2.5px 2.5px 0;transform:rotate(45deg) translate(-2px,-2px);transition:transform .2s}.cGr[open] summary::after{transform:rotate(225deg) translate(-3px,-3px)}.cGr .cTo{padding:5px 0 14px}.cGr p{margin:0 0 6px;padding-top:12px;border-top:1px solid var(--line,#D8D3CE);font-size:14px;color:var(--muted,#55504B)}.cHoja .hcu{padding-top:6px}' +
      '.cPi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:18px}.cPi>*{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,#E2DDDB);color:inherit;font:700 15px Roboto,Arial,sans-serif;text-decoration:none;cursor:pointer}.cHoja h3{font-size:16px;font-weight:700;margin:16px 4px 10px}.cHoja h3:first-child{margin-top:4px}' +
      '.cMe{background:var(--card,#fff);border:1px solid var(--line,#E2DDDB);border-radius:18px;overflow:hidden}.cMe button{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 14px;border:0;border-top:1px solid var(--line,#E2DDDB);background:none;color:inherit;font:500 16px Roboto,Arial,sans-serif;text-align:left;cursor:pointer}.cMe button:first-child{border-top:0}.cMe i{flex:none;display:flex;color:var(--pri,#B84A1B)}.cMe b{flex:1;font-weight:500}.cMe span{color:var(--muted,#55504B);font-size:14px;text-align:right}' +
      '@media (prefers-reduced-motion:reduce){.cHoja *,.cHoja{animation:none!important}}';
    document.head.appendChild(c); })();
  function hoja(titulo, html, alCerrar) {
    cerrarHoja(true);
    var v = document.createElement('div'), antes = document.activeElement; v.id = 'cHoja'; v.className = 'cHoja';
    v.innerHTML = '<div class="velo"></div><section role="dialog" aria-modal="true" tabindex="-1"><div class="hc"><div class="asa"></div><div><h2></h2><button type="button" class="hx" aria-label="Cerrar">' + icono(IC.cerrar, 24) + '</button></div></div><div class="hcu"></div></section>';
    v.querySelector('h2').textContent = titulo; v.querySelector('section').setAttribute('aria-label', titulo); v.querySelector('.hcu').innerHTML = html;
    v._fin = function () { if (alCerrar) alCerrar(); if (antes && antes.isConnected && antes.focus) antes.focus({ preventScroll: true }); };
    v.querySelector('.velo').onclick = v.querySelector('.hx').onclick = function () { cerrarHoja(); };
    // también se cierra arrastrando el título hacia abajo
    var c = v.querySelector('.hc'), s = v.querySelector('section'), y0 = null;
    c.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; y0 = e.clientY; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', function (e) { if (y0 === null) return; s.style.transform = 'translateY(' + Math.max(0, e.clientY - y0) + 'px)'; });
    c.addEventListener('pointerup', function (e) { if (y0 === null) return; var d = e.clientY - y0; y0 = null; if (d > 90) cerrarHoja(); else s.style.transform = ''; });
    c.addEventListener('pointercancel', function () { y0 = null; s.style.transform = ''; });
    document.body.appendChild(v); s.focus({ preventScroll: true });
    return v;
  }
  function cerrarHoja(callado) { var v = document.getElementById('cHoja'); if (!v) return; v.remove(); if (!callado && v._fin) v._fin(); }
  window.campoHoja = hoja; window.campoCerrarHoja = cerrarHoja;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarHoja(); });

  var corto = window.campoCorto = { 'soplado.html?tab=niv': 'Nivel', 'reporte.html': 'Reporte', 'relevo.html': 'Relevo', 'fotos.html': 'Fotos', 'vibrante.html': 'C. vibrante' };
  // ☰ dentro de una app: saltar a otra sin pasar por el inicio
  function saltar() {
    if (document.getElementById('cHoja')) { cerrarHoja(); return; }
    var K = calicata(); if (K) { menuCal(K); return; }
    var U = ultimas().filter(function (u) { return u !== aqui; }).slice(0, 3);
    var v = hoja('Ir a otra app', (U.length ? '<h3>Las últimas</h3><div class="cUl">' + U.map(function (u) { var a = appDe(u); return '<a href="' + u + '">' + icono(a.d, 30) + (corto[u] || a.n) + '</a>'; }).join('') + '</div><h3>Todas</h3>' : '') +
      '<div class="cTo">' + APPS.map(function (a) { return '<a href="' + a.u + '"' + (a.u === aqui ? ' aria-current="page"' : '') + '><span>' + icono(a.d, 27) + '</span>' + a.n + '</a>'; }).join('') + '</div>' +
      '<div class="cPi"><a href="./">' + icono(IC.inicio, 21) + 'Inicio</a><a href="manuales.html">' + icono(IC.man, 21) + 'Manuales</a><button type="button" data-mas>' + icono(IC.mas, 21) + 'Más</button></div>');
    v.querySelector('[data-mas]').onclick = function () { abrirMas(); };
    v.addEventListener('click', function (e) { var a = e.target.closest('a[aria-current]'); if (a) { e.preventDefault(); cerrarHoja(); } });
  }

  /* en calicatas, el menú es solo de calicatas: sus etapas, sus manuales y los que también le sirven. Los demás están en «Todos los manuales» */
  var ETAPAS = [['ruta', 'Ruta de hoy', 'M6 3v18M6 4h11l-2.5 3.5L17 11H6'], ['dat', 'Datos', 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM9.5 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0'], ['exc', 'Excavar', 'M2 6h20M5 6l3 14h8l3-14M12 10v6M9.5 13.5L12 16l2.5-2.5'], ['estr', 'Registrar', 'M4 4h16v16H4zM4 9.5q4-2 8 0t8 0M4 15q4-2 8 0t8 0'], ['ens', 'Ensayos', 'M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.4 2h12.2a1.5 1.5 0 0 0 1.4-2L14 9V3M7.5 15h9'], ['fot', 'Fotos', 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'], ['cie', 'Cerrar', 'M4 12.5l5.5 5.5L20 7'], ['mue', 'Muestras', 'M7 8h10l2 12H5zM9 8c0-5 6-5 6 0M9 13h6'], ['est', 'Estado', 'M3 20h18M6 16v-4M10 16V8M14 16v-6M18 16V5'], ['proy', 'Proyectos', 'M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z']];
  var MANC = [['calicatas', 'Calicatas', 'M2 6h20M5 6l3 14h8l3-14M8 11h8M9.5 15.5h5'], ['densidad', 'Densidad', 'M8 3h8v5l-3 3h-2L8 8zM11 11h2l5 9H6z'], ['infiltracion', 'Infiltración', 'M5 4v15M19 4v15M5 9h14M9 13v5M12 15v5M15 13v5'], ['veleta', 'Veleta', 'M12 2v20M7 11l5-3 5 3v7l-5 3-5-3z']];
  var MANT = [['muestreo', 'Muestreo', 'M6 7h12v13H6zM8 7V4h8v3M9 12h6M9 15h4'], ['shelby', 'Tubo Shelby', 'M8 3h8v14l-1.5 4h-5L8 17zM8 7h8'], ['logueo', 'Logueo', 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 9h18M3 14h18M9 4v16'], ['laboratorio', 'Laboratorio', 'M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.4 2h12.2a1.5 1.5 0 0 0 1.4-2L14 9V3M7.5 15h9'], ['seguridad', 'Seguridad', 'M12 3l8 3v5.5c0 4.6-3.3 7.9-8 9.5-4.7-1.6-8-4.9-8-9.5V6zM8.8 12l2.3 2.3 4.2-4.6'], ['supervisor', 'Supervisor', 'M4 17h16M6 17v-3a6 6 0 0 1 12 0v3M10 8.4V5h4v3.4M4 17v2h16v-2']];
  function menuCal(K) {
    var app = window.Calicata, ic = function (a, at) { return '<a ' + at + '><span>' + icono(a[2], 27) + '</span>' + a[1] + '</a>'; }, doc = pagina === 'manuales.html' ? new URLSearchParams(location.search).get('m') : null;
    var v = hoja(K.codigo ? 'Calicata ' + K.codigo : 'Calicatas', '<div class="cTo">' + ETAPAS.filter(function (a) { return K.codigo || a[0] === 'proy'; }).map(function (a) { return ic(a, 'href="calicatas.html' + (a[0] === 'ruta' || a[0] === 'proy' ? '' : '#' + a[0]) + '" data-cal="' + a[0] + '"' + (app && app.donde() === a[0] ? ' aria-current="page"' : '')); }).join('') + '</div>' +
      '<details class="cGr"><summary>Manuales de calicatas</summary>' + [MANC, MANT].map(function (L, i) { return (i ? '<p>También te sirven aquí</p>' : '') + '<div class="cTo">' + L.map(function (a) { return ic(a, 'href="manuales.html?m=' + a[0] + '"' + (doc === a[0] ? ' aria-current="page"' : '')); }).join('') + '</div>'; }).join('') + '</details>' +
      '<div class="cPi" style="grid-template-columns:1.4fr 1fr"><a href="manuales.html?g=cal">' + icono(IC.man, 21) + 'Todos los manuales</a><button type="button" data-mas>' + icono(IC.mas, 21) + 'Más</button></div>');
    v.querySelector('[data-mas]').onclick = function () { abrirMas(); };
    v.addEventListener('toggle', function (e) { if (e.target.open && e.target.scrollIntoView) e.target.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, true);
    v.addEventListener('click', function (e) {
      if (e.target.closest('a[aria-current]')) { e.preventDefault(); cerrarHoja(); return; } var a = e.target.closest('[data-cal]'); if (!a) return; var k = a.dataset.cal;
      if (k === 'proy') { e.preventDefault(); cerrarHoja(true); if (app) app.proyectos(); else window.Proyectos.selector(function () { location.href = 'calicatas.html'; }); return; }
      if (app) { e.preventDefault(); e.stopPropagation(); cerrarHoja(true); app.ir(k); }
    });
  }
  window.campoMenu = saltar;

  // Más: opciones de la app (para agregar otra: window.pwaMenu.push({ic:'nube',t:'Texto',s:'valor',f:funcion}))
  var MENU = window.pwaMenu = [
    { ic: 'act', t: 'Buscar actualizaciones', f: function () { revisarVersion(); } },
    { ic: 'nom', t: 'Nombres de archivos', f: function () { if (window.Proyectos && window.Proyectos.verNombres) window.Proyectos.verNombres(); } },
    { ic: 'tema', t: 'Tema', s: function () { return TEMAS[temaAct()]; }, f: cambiarTema, queda: true },
    { ic: 'anim', t: 'Animaciones', s: function () { return animNo() ? 'No' : 'Sí'; }, f: function () { var no = !animNo(); try { if (no) localStorage.setItem('anim', 'no'); else localStorage.removeItem('anim'); } catch (e) {} if (no) document.documentElement.dataset.anim = 'no'; else delete document.documentElement.dataset.anim; }, queda: true }
  ];
  if (!standalone) MENU.push({ ic: 'tel', t: 'Instalar en el teléfono', f: function () { panel('<b>Instalar en el teléfono</b><ol style="padding-left:20px;margin:8px 0">' +
    '<li>Abre <b>juancanata.github.io</b> con internet, en <b>Safari</b> (iPhone) o <b>Chrome</b> (Android).</li>' +
    '<li>iPhone: toca <b>Compartir</b> (cuadro con flecha) → <b>Agregar a pantalla de inicio</b>. Android: menú <b>⋮</b> → <b>Agregar a pantalla principal</b>.</li>' +
    '<li>Abre el ícono <b>Campo</b> y espera a que llegue al 100 %.</li>' +
    '<li>Prueba en modo avión antes de subir a campo.</li></ol>', [['Cerrar']]); } });
  function abrirMas() {
    var val = function (x) { return typeof x === 'function' ? x() : x || ''; };
    var v = hoja('Más', '<div class="cMe">' + MENU.map(function (it, i) { return '<button type="button" data-i="' + i + '"><i>' + icono(IC[it.ic] || IC.mas, 24) + '</i><b>' + val(it.t) + '</b><span>' + val(it.s) + '</span></button>'; }).join('') + '</div><div id="cVer" style="text-align:center;font-size:13px;color:var(--muted,#55504B);padding:14px 0 0">Versión …</div>');
    v.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { var it = MENU[+b.dataset.i]; if (it.queda) { it.f(); b.querySelector('span').textContent = val(it.s); b.querySelector('b').textContent = val(it.t); } else { cerrarHoja(true); it.f(); } }; });
    infoInstalada().then(function (i) { var e = document.getElementById('cVer'); if (e) e.textContent = i.v ? 'Versión ' + i.v + (i.pub ? ' · publicada el ' + fmtF(i.pub) : '') : 'Versión no instalada aún'; });
  }
  window.campoMas = abrirMas;
  // Un dato con error se sacude un momento al terminar de escribirlo
  document.addEventListener('change', function (e) { var i = e.target, c = i.closest && i.closest('div'); if (!c) return; setTimeout(function () { var er = c.querySelector(':scope>.err'); if (!er || !er.textContent.trim()) return; i.classList.remove('sacude'); void i.offsetWidth; i.classList.add('sacude'); }, 30); });
  function botonMenu() {
    var m = document.createElement('button');
    m.id = 'pwaMenuBtn'; m.type = 'button'; m.setAttribute('aria-label', 'Menú'); m.innerHTML = icono(IC.mas, 26);
    m.setAttribute('style', 'display:flex;align-items:center;justify-content:center;background:transparent;color:#fff;border:0;padding:0;width:44px;height:44px;margin-right:-8px;cursor:pointer');
    m.onclick = function (e) { e.stopPropagation(); saltar(); };
    return m;
  }
  function botonInicio() {
    if (esInicio || document.getElementById('pwaMenuBtn')) return;   // el inicio tiene su propio menú
    var d = document.createElement('div');
    d.id = 'pwaHome';
    d.setAttribute('style', 'position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#000;color:#fff;border-bottom:3px solid #ED6631;font:500 15px Roboto,Arial,sans-serif;padding:calc(env(safe-area-inset-top) + 18px) 14px 10px');
    // Ruta arriba: Apps de campo › nombre de la app (el primer tramo vuelve al inicio, donde lo dejaste)
    var ap = appDe(aqui), pg = ap ? ap.l : pagina === 'manuales.html' ? 'Manuales' : '', casa = calicata() && pagina !== 'calicatas.html' ? 'Calicatas' : 'Apps de campo';
    var ruta = document.createElement('a');
    ruta.href = './'; ruta.className = 'pwaRuta';
    var a = document.createElement('span'); a.className = pg ? 'pwaRuta1' : '';
    a.textContent = '‹ ' + casa + (pg ? ' ›' : '');
    ruta.appendChild(a);
    if (pg) { var nom = document.createElement('b'); nom.className = 'pwaRuta2'; nom.textContent = pg; ruta.appendChild(nom); }
    // en la computadora va al costado; en el celular, debajo (por el espacio)
    if (!document.getElementById('pwaRutaCss')) { var cs = document.createElement('style'); cs.id = 'pwaRutaCss';
      cs.textContent = '.pwaRuta{display:flex;align-items:baseline;gap:8px;min-width:0;flex:1;color:#fff;text-decoration:none;white-space:nowrap}' +
        '.pwaRuta1{color:#fff}.pwaRuta2{font-weight:600;overflow:hidden;text-overflow:ellipsis}' +
        '@media (max-width:640px){.pwaRuta{flex-direction:column;align-items:flex-start;gap:0;line-height:1.2}.pwaRuta1{font-size:12px;color:#cfcac6}.pwaRuta2{font-size:16px;max-width:100%}}';
      document.head.appendChild(cs); }
    d.appendChild(ruta); d.appendChild(botonMenu());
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
