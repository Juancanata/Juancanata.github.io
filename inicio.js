/* Inicio: la plataforma arriba y el pozo por dentro abajo, unidos por la misma tubería.
   Aquí van la escena, el paso de una a otra, los datos del sondaje y las hojas (pozo, próximo ensayo, lo que falta hoy).
   La lista de apps, los íconos, la perforadora y las hojas vienen de pwa.js. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, f2 = function (x) { return (Math.round(x * 100) / 100).toFixed(2); }, f1 = function (x) { return (Math.round(x * 10) / 10).toFixed(1); };
  var num = function (t) { var x = parseFloat(String(t).replace(',', '.')); return isNaN(x) || x < 0 ? null : Math.round(x * 100) / 100; };
  var corto = function (x) { return String(+(+x).toFixed(2)); };
  var hora = function (d) { var m = Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  var quieto = function () { return document.documentElement.dataset.anim === 'no' || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], IC = window.campoIconos, ico = window.campoIcono;
  var APP = {}; window.campoApps.forEach(function (a) { APP[a.u] = a; });

  /* ---------- grupos ---------- */
  var ZONAS = [
    { n: 'Máquina', x: 112, y: 100, w: 132, h: 336, px: 80, py: 120, a: ['estado.html', 'sarta.html', 'soplado.html?tab=niv'] },
    { n: 'Cajas', x: 8, y: 446, w: 140, h: 104, px: 34, py: 62, a: ['logueo.html', 'fotos.html'] },
    { n: 'Carpa', x: 6, y: 312, w: 104, h: 122, px: 16, py: 84, a: ['reporte.html', 'relevo.html'] },
    { n: 'Ensayos', x: 262, y: 304, w: 126, h: 120, px: 12, py: 94, c: 0 },
    { n: 'Piezómetro', x: 244, y: 424, w: 142, h: 126, px: 6, py: 84, c: 1 }];
  var CAPAS = [
    { n: 'Ensayos', k: 'k2', c: 'var(--c2)', a: ['lugeon.html', 'perm.html', 'soplado.html'] },
    { n: 'Piezómetros', k: 'k3', c: 'var(--c3)', a: ['casagrande.html', 'vibrante.html'] },
    { n: 'Manuales', k: '', c: 'var(--c4)', a: [{ u: 'manuales.html?tarea=', n: '¿Qué haré hoy?', d: IC.hoy }, { u: 'manuales.html', n: 'Manuales', d: IC.man }, { u: '', n: 'Más', d: IC.mas }] }];
  var S = { ab: false, z: 0, c: 0 }; try { var g0 = JSON.parse(sessionStorage.getItem('inicioG') || 'null'); if (g0) S = { ab: !!g0.ab, z: Math.min(2, +g0.z || 0), c: Math.min(2, +g0.c || 0) }; } catch (e) {}
  function guardar() { try { sessionStorage.setItem('inicioG', JSON.stringify(S)); } catch (e) {} }
  function tarjeta(a, i, sub) { a = typeof a === 'string' ? APP[a] : a; var dentro = '<i>' + ico(a.d, 28) + '</i>' + a.n + (sub ? '<small' + (/^✓/.test(sub) ? ' class="ok"' : '') + '>' + sub + '</small>' : ''), st = ' style="animation-delay:' + i * 0.07 + 's"';
    return a.u ? '<a class="cd" href="' + a.u + '"' + st + '>' + dentro + '</a>' : '<button type="button" class="cd" data-mas' + st + '>' + dentro + '</button>'; }

  /* ---------- escena de la plataforma (390 × 566; el pozo está en x=165) ---------- */
  function escena(n) {
    return '<svg viewBox="0 0 390 566" width="390" height="566" aria-hidden="true">' +
      (n ? '<g class="astro"><circle cx="318" cy="146" r="22" fill="#F2EFEC"/><circle cx="308" cy="139" r="20" fill="#0B0A09"/></g>' : '<g class="astro"><circle cx="318" cy="146" r="36" fill="#F6B594"/><circle cx="318" cy="146" r="23" fill="#ED6631"/></g>') +
      '<path d="M-2000 306H-560L-470 232L-400 286L-320 214L-250 280L-180 226L-110 290L-50 250L0 306L54 236L92 270L150 200L206 272L262 226L318 282L390 240L450 300L520 220L590 284L660 236L730 296L800 250L900 306H2400V380H-2000Z" fill="var(--h1)"/>' +
      '<path d="M150 200L167 220L152 227L139 214Z M262 226L277 242L262 246L251 237Z M54 236L67 250L54 252L45 246Z M-320 214L-304 232L-319 238L-332 227Z M-470 232L-456 246L-470 250L-480 241Z M520 220L536 238L521 244L508 232Z M660 236L674 250L660 254L650 246Z" fill="var(--nv)"/>' +
      '<path d="M-2000 334H-200L-80 300L0 334L70 294L130 324L214 288L300 330L390 300L500 334L620 298L760 334H2400V390H-2000Z" fill="var(--h2)"/>' +
      '<path d="M-2000 352H0Q195 334 390 352H2400V566H-2000Z" fill="var(--g1)"/><path d="M-2000 470H0Q195 452 390 470H2400V640H-2000Z" fill="var(--g2)"/>' +
      (n ? '<path class="luz" d="M165 112L40 440H292Z" fill="#F6B594" opacity=".13"/>' : '') +
      '<path d="M22 350h78v40H22z" fill="var(--ts)"/><path d="M12 352L61 318L110 352Z" fill="var(--te)"/><path d="M61 318L110 352H61Z" fill="var(--ts)" opacity=".6"/><path d="M46 390v-26h30v26z" fill="#ED6631"/><path d="M61 364v26" stroke="var(--ne)" stroke-width="1.5"/><path d="M12 352v40M110 352v40" stroke="var(--ac)" stroke-width="2.5"/>' +
      // cuadro de Lugeon: bastidor con válvula, caudalímetro y manómetro, y la guarda amarilla alrededor (las patas quedan libres)
      '<path d="M280 386C262 392 236 416 184 428" fill="none" stroke="var(--ne)" stroke-width="5" stroke-linecap="round"/><path d="M283 372v24M377 372v24M296 372v18M364 372v18" stroke="var(--ac)" stroke-width="4.5"/>' +
      '<path d="M279 316h102v58H279z" fill="var(--cu)"/><path d="M279 332h102M279 368h102" stroke="var(--ac)" stroke-width="3.5"/>' +
      '<path d="M289 372V352H372" fill="none" stroke="var(--ac)" stroke-width="6" stroke-linejoin="round"/><path d="M289 372v8" stroke="var(--ne)" stroke-width="6"/><path d="M294 352v-11" stroke="var(--ac)" stroke-width="3.5"/><path d="M286 340h16" stroke="var(--rod)" stroke-width="4.5" stroke-linecap="round"/><path d="M306 349l11-5" stroke="var(--rod)" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M320 346h22a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-22a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4z" fill="#2F6FB0"/><circle cx="331" cy="345" r="9.5" fill="#D9A441"/><circle cx="331" cy="345" r="7" fill="#fff"/><path class="cauda" d="M331 345v-5.5" stroke="#ED6631" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M364 350v-10" stroke="var(--ac)" stroke-width="3.5"/><circle cx="364" cy="334" r="9.5" fill="#fff" stroke="var(--ne)" stroke-width="2.5"/><path class="aguja" d="M364 336v-7" stroke="#ED6631" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g stroke="#F2B90C" stroke-width="1.3" opacity=".62"><path d="M279 366L287 374M279 356L297 374M279 346L307 374M279 336L317 374M279 326L327 374M279 316L337 374M289 316L347 374M299 316L357 374M309 316L367 374M319 316L377 374M329 316L381 368M339 316L381 358M349 316L381 348M359 316L381 338M369 316L381 328M379 316L381 318"/><path d="M289 316L279 326M299 316L279 336M309 316L279 346M319 316L279 356M329 316L279 366M339 316L281 374M349 316L291 374M359 316L301 374M369 316L311 374M379 316L321 374M381 324L331 374M381 334L341 374M381 344L351 374M381 354L361 374M381 364L371 374"/></g><path d="M279 316h102v58H279z" fill="none" stroke="#F2B90C" stroke-width="4" stroke-linejoin="round"/><path d="M274 311h112v6H274z" fill="#F2B90C"/>' +
      '<path d="M306 362h50v13h-50z" fill="#1E6B34" stroke="#fff" stroke-width="1.2"/><text x="331" y="371.6" text-anchor="middle" font-family="Roboto,Arial,sans-serif" font-size="8.6" font-weight="700" fill="#fff">LUGEON</text>' +
      '<g class="mq per' + (n ? ' n' : '') + '">' + window.campoMaquina(true) + '</g>' +
      '<path d="M20 502h116v14H20z" fill="var(--ac)"/><path d="M16 488h124v14H16z" fill="var(--te)" stroke="var(--ac)" stroke-width="1.5"/><path d="M30 452h96l14 36H16z" fill="var(--te)" stroke="var(--ac)" stroke-width="2"/><path d="M34 459h34M74 459h48M31 467h52M89 467h36M28 475h26M60 475h68M25 483h60M91 483h41" stroke="#B9AFA5" stroke-width="5"/><path d="M70 456v6M85 464v6M56 472v6M88 480v6" stroke="#ED6631" stroke-width="3.5"/>' +
      '<path d="M298 500h52l12 16h-76z" fill="var(--ac)"/><path d="M313 456h22v46h-22z" fill="#ED6631"/><path d="M308 448h32v10h-32z" fill="var(--ne)" stroke="var(--ac)" stroke-width="1.5"/><path d="M320 474h8v8h-8z" fill="var(--ne)"/><g class="senal" fill="none" stroke="var(--te)" stroke-width="2.6" stroke-linecap="round" style="transform-origin:324px 444px"><path d="M312 436a17 17 0 0 1 24 0"/><path d="M305 428a27 27 0 0 1 38 0"/></g>' +
      '<path d="M206 522l9-30l9 30z" fill="#ED6631"/><path d="M210 510h10" stroke="#fff" stroke-width="4"/><path d="M201 522h28v4h-28z" fill="#ED6631"/></svg>' +
      ZONAS.map(function (z, i) { return '<button type="button" class="zo" data-z="' + i + '" style="left:' + z.x + 'px;top:' + z.y + 'px;width:' + z.w + 'px;height:' + z.h + 'px"' + (z.c === undefined ? '' : ' aria-label="' + z.n + ': bajar al pozo"') + '><span class="ch" style="' + (z.x > 200 && z.c !== undefined ? 'right:' + (z.c ? 4 : 2) + 'px' : 'left:' + z.px + 'px') + ';top:' + z.py + 'px">' + z.n + (z.c === undefined ? '' : ico('M12 5v14M6 13l6 6 6-6', 15).replace('stroke-width="2"', 'stroke-width="3"')) + '</span></button>'; }).join('') +
      '<button type="button" id="bAstro" aria-label="Cambiar entre turno noche y día" style="position:absolute;left:284px;top:112px;width:68px;height:68px;border-radius:50%"></button>';
  }

  /* ---------- lo que hay dentro del pozo según la capa ---------- */
  function ensayoSvg(x, p, b) {
    var y = [0, 1, 2, 3].map(function (k) { return Math.round(p + 26 + (b - p - 32) * k / 3); }), c = y.map(function (q) { return '<path d="M' + (x - 15) + ' ' + q + 'q-10 -4 -18 0t-2 -2M' + (x + 15) + ' ' + q + 'q10 -4 18 0t2 -2"/>'; }).join('');
    return '<g style="animation:baja .8s cubic-bezier(.3,.8,.3,1)"><path d="M' + x + ' 0V' + (b - 8) + '" stroke="var(--rod)" stroke-width="8"/><path d="M' + x + ' ' + (p + 22) + 'V' + (b - 8) + '" stroke="#7DB3E8" stroke-width="4" stroke-dasharray="4 5" style="animation:chorro .7s linear infinite"/><rect x="' + (x - 15) + '" y="' + p + '" width="30" height="18" rx="8" fill="#ED6631" style="transform-origin:' + x + 'px ' + (p + 9) + 'px;animation:infla .7s .7s backwards"/></g><g fill="none" stroke="#7DB3E8" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 8" style="animation:chorro .8s linear infinite">' + c + '</g>';
  }
  function piezoSvg(x, ben, are, b) {
    var ran = '', a = x - 14, m = Math.round((are + b) / 2); for (var q = are + 10; q < b - 6; q += 7) ran += 'M' + (x - 5) + ' ' + q + 'h10';
    return '<g style="animation:baja .9s cubic-bezier(.3,.8,.3,1)"><path d="M' + a + ' 0h28v' + ben + 'h-28z" fill="var(--sello)"/><path d="M' + a + ' ' + ben + 'h28v' + (are - ben) + 'h-28z" fill="#8A5A3A"/><path d="M' + a + ' ' + are + 'h28v' + (b - 3 - are) + 'h-28z" fill="#E5CBA8"/><path d="M' + (x - 6) + ' 0h12v' + (b - 5) + 'h-12z" fill="#F2EFEC" stroke="#2B2724" stroke-width="1.5"/><path d="' + ran + '" stroke="#2B2724" stroke-width="2.4"/></g>' +
      '<g class="senal" fill="none" stroke="#ED6631" stroke-width="3" stroke-linecap="round" style="transform-origin:' + x + 'px ' + m + 'px"><path d="M' + (x - 24) + ' ' + (m - 13) + 'a22 22 0 0 0 0 26M' + (x + 24) + ' ' + (m - 13) + 'a22 22 0 0 1 0 26"/></g>';
  }

  /* ---------- medidas: la escena se ajusta a la pantalla y su pozo queda en línea con el de abajo ---------- */
  var L = null;
  function medir() {
    var W = $('esc').clientWidth, H = $('esc').clientHeight; if (!W) { W = innerWidth; H = innerHeight; }
    var bajo = innerHeight < 560; document.body.classList.toggle('bajo', bajo); if (bajo) { lista(); return; }
    var cb = $('cab').querySelector('.a').getBoundingClientRect().bottom, ph = $('hoja').offsetHeight, s = Math.max(0.55, Math.min(W / 390, (H - ph - cb - 4) / 454, 1.7)), base = H - ph + 14 * s, xa = (W - 390 * s) / 2 + 165 * s;
    var st = cb - 79, anc = Math.min(W, 620), sl = (W - anc) / 2, xb = sl + anc - 59, sb = H - $('viaje').offsetTop, top = Math.round(st + 88), h3 = Math.floor((H - top - sb - 12) / 3);
    L = { W: W, H: H, s: s, dx: xa - xb, dy: H - ph + 32, xb: xb, sl: sl, top: top, h3: h3 };
    var p = $('plat'); p.style.transform = 'translate(' + (W - 390 * s) / 2 + 'px,' + (base - 566 * s) + 'px) scale(' + s + ')'; p.style.setProperty('--k', Math.max(1, 13.5 / (15 * s)).toFixed(3));
    var sub = $('sub'); sub.style.left = L.dx + 'px'; sub.style.top = L.dy + 'px'; var al = Math.max(84, Math.min(146, h3 - 76)); sub.style.setProperty('--alto', al + 'px'); sub.classList.toggle('chico', al < 104);
    estrellas(W, base - 566 * s + 200 * s, cb); capas(); camara(0, true);
  }
  function estrellas(W, y1, cb) {
    var o = $('ciel'), n = $('esc').classList.contains('n'), t = ''; if (o) o.remove(); if (!n) return;
    for (var i = 0, x = 12345, rn = function (m) { x = (x * 16807) % 2147483647; return x / 2147483647 * m; }, N = Math.round(W * y1 / 4200); i < N; i++) { var sx = rn(W), sy = rn(y1), g = i % 5 === 0; if (sx < 290 && sy < cb) continue; t += '<circle' + (g ? ' class="tw" style="animation-delay:' + rn(3).toFixed(1) + 's"' : '') + ' cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + (0.7 + rn(1)).toFixed(1) + '" fill="#fff" opacity="' + (0.45 + rn(0.55)).toFixed(1) + '"/>'; }
    var d = document.createElement('div'); d.id = 'ciel'; d.style.cssText = 'position:absolute;inset:0'; d.innerHTML = '<svg width="100%" height="100%" aria-hidden="true" style="position:absolute;inset:0">' + t + '</svg>'; $('mundo').insertBefore(d, $('plat'));
  }
  function capas() {
    var der = L.W - (L.xb - 38), h = '<div class="cap" style="top:0;height:' + L.top + 'px"><i class="k1" style="background-color:var(--c1);border-top:4px solid var(--ac)"></i></div>';
    CAPAS.forEach(function (c, i) {
      h += '<section class="cap" aria-label="' + c.n + '" style="top:' + (L.top + i * L.h3) + 'px;height:' + (i === 2 ? L.H : L.h3) + 'px"><i class="' + c.k + '" style="background-color:' + c.c + '"></i><svg viewBox="0 0 390 12" preserveAspectRatio="none" aria-hidden="true"><path d="M-1600 12V6H0Q40 0 82 6T170 5T258 7T340 4T390 6H2400V12Z" fill="' + c.c + '"/></svg>' +
        '<button type="button" class="pi" data-c="' + i + '" tabindex="-1" aria-hidden="true"></button><div class="in" style="left:' + L.sl + 'px;right:' + der + 'px"><div class="li"><button type="button" data-c="' + i + '"><span class="ch">' + c.n + '</span></button><span id="cN' + i + '"></span></div><div class="ap c' + c.a.length + '">' + c.a.map(function (a) { return tarjeta(a, 0, ''); }).join('') + '</div></div></section>'; });
    h += '<div id="hue" aria-hidden="true"><div class="pa" style="left:' + (L.xb - 17) + 'px;height:' + L.H + 'px"></div><div class="hu" style="left:' + (L.xb - 17) + 'px"></div><div class="ag" style="left:' + (L.xb - 14) + 'px;top:' + (L.top + L.h3 + 26) + 'px"></div><div class="ba" style="left:' + (L.xb - 4) + 'px"></div><div class="br" style="left:' + L.xb + 'px"><svg viewBox="0 0 44 30" width="44" height="30"><path d="M5 2h34v13q0 5-5 11h-24q-5-6-5-11z" fill="#ED6631"/><path d="M14 13v13M22 13v13M30 13v13" stroke="#000" stroke-width="3"/></svg><span style="--dx:-20px;left:-16px"></span><span style="--dx:20px;left:12px;animation-delay:.3s"></span></div><svg id="den" width="' + L.W + '" height="' + L.H + '" style="left:0;top:0"></svg></div>';
    $('sub').innerHTML = h; capa(true); datos();
  }
  function capa(callado) {
    var i = S.c, t = L.top, h = L.h3, f = i === 0 ? t + h - 20 : i === 1 ? t + 2 * h - 22 : t + 2 * h + Math.min(h - 40, 120), ay = t + h + 26, q = $('hue');
    document.querySelectorAll('#sub .li [data-c]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.c === i); });
    q.querySelector('.hu').style.height = f + 'px'; q.querySelector('.ag').style.height = Math.max(0, f - ay - 3) + 'px';
    q.querySelector('.ba').style.height = f + 'px'; q.querySelector('.br').style.top = f + 'px'; q.querySelector('.ba').hidden = q.querySelector('.br').hidden = i !== 2;
    $('den').innerHTML = i === 0 ? ensayoSvg(L.xb, t + 34, f) : i === 1 ? piezoSvg(L.xb, t + h + Math.round(h * .28), t + h + Math.round(h * .46), f) : '';
  }

  /* ---------- la cámara baja al pozo o sube a la plataforma ---------- */
  function camara(off, sin) {
    var m = $('mundo'), e = $('esc'), ab = S.ab; if (sin) m.style.transition = 'none';
    m.style.transform = ab ? 'translate(' + -L.dx + 'px,' + (-L.dy + off) + 'px)' : 'translate(0,' + off + 'px)'; if (sin) { void m.offsetWidth; if (!off) m.style.transition = ''; }
    e.classList.toggle('ab', ab); $('plat').inert = ab; $('hoja').inert = ab; $('sub').inert = !ab; $('hoja').style.transform = ab ? 'translateY(110%)' : '';
    var a = $('cab').querySelector('.a'), b = $('cab').querySelector('.b'); a.style.opacity = ab ? 0 : 1; a.style.transform = ab ? 'translateY(-40px)' : ''; a.inert = ab; b.style.opacity = ab ? 1 : 0; b.style.transform = ab ? '' : 'translateY(40px)'; b.setAttribute('aria-hidden', !ab); $('prHueco').style.opacity = ab ? 0 : 1; $('prHueco').inert = ab;
    $('viaje').querySelector('i').style.transform = ab ? 'rotate(180deg)' : ''; $('viajeTx').textContent = ab ? 'Subir a la plataforma' : 'Bajar al pozo';
  }
  function ir(ab, c) { S.ab = ab; if (c !== undefined) { S.c = c; capa(); } guardar(); $('mundo').style.transition = ''; camara(0); }

  /* ---------- textos y datos del sondaje ---------- */
  var R = null, SEL = -1, raf = 0, ALTO = 320;
  function pozo(k) { // k: 0 a 1, para la animación de la broca
    if (!$('pz')) return;
    var p = R.prof * k, x = R.prox, top = Math.max(20, R.prof, x.fin ? 0 : x.h) * 1.1, S = ALTO / top, na = R.na[R.na.length - 1], h = '';
    var by = p * S, wy = na && na.v < p ? Math.max(0, na.v) * S : null;
    h += '<span class="hue"></span><span class="cas" style="height:' + by + 'px"></span>' + (wy !== null ? '<span class="agu" style="top:' + wy + 'px;height:' + Math.max(0, by - wy - 4) + 'px"></span>' : '') + '<span class="sar" style="height:' + by + 'px"></span><span class="bro" style="top:' + by + 'px"></span>';
    VIS.forEach(function (t, i) { h += '<span class="tr ' + t.c + (i === SEL ? ' on' : '') + '" style="top:' + (t.a * S + 1) + 'px;height:' + Math.max(3, (t.b - t.a) * S - 2) + 'px"></span>'; });
    var E = [[R.prof, f1(R.prof), 'pf']]; if (na && na.v >= 0) E.push([na.v, f1(na.v), 'na']); if (!x.fin && x.h > R.prof + 0.01) E.push([x.h, f1(x.h), '']);
    var y0 = -20; E.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e) { var y = Math.max(y0 + 17, Math.min(ALTO - 18, e[0] * S - 9)); y0 = y; h += '<b class="et ' + e[2] + '" style="top:' + y + 'px">' + e[1] + ' m</b>'; });
    $('pz').innerHTML = h; $('pz').dataset.s = S; $('prNum').textContent = f2(p); if ($('prBar')) $('prBar').style.width = (R.prog ? Math.min(100, p / R.prog * 100) : 0) + '%';
  }
  var VIS = [];
  function selTxt() { if (!$('selTx')) return; var t = VIS[SEL]; $('selTx').innerHTML = t ? '<b>' + corto(t.a) + ' – ' + corto(t.b) + ' m</b><span>' + (t.c === 'px' ? 'Próximo ensayo' : t.c === 'no' ? 'Sin ensayar' : Ensayos.corto(t.e.tipo) + ' hecho') + '</span>' : (R.prox.h > R.prox.d ? '<b>Sin ensayos</b><span>todavía</span>' : '<b>Revisa el tramo</b><span>Próximo ensayo</span>'); }
  function animar() { cancelAnimationFrame(raf); if (quieto()) { pozo(1); return; } var t0 = performance.now(); (function paso(t) { var k = Math.min(1, Math.max(0, (t - t0) / 900)); pozo(1 - Math.pow(1 - k, 3)); if (k < 1) raf = requestAnimationFrame(paso); })(t0); }


  function pendientes() { // lo que falta en esta guardia (se marca solo; también se puede marcar a mano)
    if (!R) return []; var T = Turno.actual(), g = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, rep = g('estado_rep_' + R.cod), rel = g('relevos') || [], tt = T.t === 'D' ? 'TD' : 'TN';
    var fr = T.t === 'D' ? T.iso : (function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })(T.fin);
    var okRep = !!(rep && (rep.rows || []).some(function (r) { return r.fecha === T.fecha && r.turno === tt; })), okRel = rel.some(function (r) { return r.turno === T.t && r.fecha === fr && String(r.area || '').trim().toUpperCase() === R.cod; });
    var en = Ensayos.hechos(R.id, R.cod).filter(function (e) { return (e.fecha === T.iso || (T.t === 'N' && e.fecha === fr)) && (!e.turno || /^n/i.test(e.turno) === (T.t === 'N')); }).pop(), x = R.prox;
    var M = g('hoy_marcas') || {}; if (M.k !== T.clave + R.id) M = { k: T.clave + R.id };
    return [['rep', 'Reporte diario', 'reporte.html', okRep], ['ens', en ? 'Ensayo ' + corto(en.d) + ' – ' + corto(en.h) + ' m' : x.fin ? '' : 'Ensayo ' + corto(x.d) + ' – ' + corto(x.h) + ' m', 'lugeon.html', !!en], ['rel', 'Cambio de guardia', 'relevo.html', okRel]].filter(function (k) { return k[1]; }).map(function (k) { return { id: k[0], t: k[1], u: k[2], solo: k[3], ok: k[3] || !!M[k[0]], M: M }; });
  }
  function datos() { // todo lo que se lee del sondaje en la pantalla
    var P = pendientes(), dep = function (i) { var x = P.filter(function (q) { return q.id === i; })[0]; return x ? (x.ok ? '✓ Listo' : 'Falta hoy') : ''; }, na = R && R.na[R.na.length - 1], x = R && R.prox, z = ZONAS[S.z], sub = [[R && R.prof ? f2(R.prof) + ' m' : 'Avance', 'Tubos y pateros', na ? f2(na.v) + ' m' : 'Sin lecturas'], ['Roca y suelo', 'Con su nombre'], [dep('rep') || 'Word y flash', dep('rel') || 'Relevo']][S.z];
    document.querySelectorAll('#plat .zo').forEach(function (b) { var q = ZONAS[+b.dataset.z]; if (q.c === undefined) b.setAttribute('aria-pressed', +b.dataset.z === S.z); });
    $('zNom').textContent = z.n; $('zSub').innerHTML = !R ? '<button type="button" data-hoja="son">Elegir sondaje ›</button>' : S.z === 0 ? '<button type="button" data-hoja="pozo">' + f2(R.prof) + ' m' + (R.prog ? ' de ' + corto(R.prog) + ' m' : '') + ' ›</button>' : S.z === 1 ? 'Testigos' : 'Turno ' + (Turno.actual().t === 'N' ? 'noche' : 'día');
    if ($('zApps').dataset.z !== String(S.z) || !$('zApps').firstChild) { $('zApps').innerHTML = '<div class="ap c' + z.a.length + '">' + z.a.map(function (a, i) { return tarjeta(a, i, sub[i]); }).join('') + '</div>'; $('zApps').dataset.z = S.z; }
    else $('zApps').querySelectorAll('small').forEach(function (e, i) { e.textContent = sub[i]; e.className = /^✓/.test(sub[i]) ? 'ok' : ''; });
    var u = window.campoUltimas()[0], ur = null, s = $('seguir'); try { ur = JSON.parse(localStorage.getItem('ultimoReporte') || 'null'); } catch (e) {}
    s.hidden = !u; if (u) { s.href = u === 'reporte.html' && ur && ur.id ? 'reporte.html?seguir=' + encodeURIComponent(ur.id) : u; s.innerHTML = ico('M8 5l11 7-11 7z', 16) + '<span><span class="sg">Seguir </span>' + (window.campoCorto[u] || APP[u].n) + '</span>'; s.setAttribute('aria-label', 'Seguir donde te quedaste: ' + APP[u].l); }
    var fal = P.filter(function (q) { return !q.ok; }).length, b = $('bHoy'); b.hidden = !P.length; b.innerHTML = '<span>' + (fal ? 'Hoy te falta' : 'Hoy, todo listo') + '</span><em' + (fal ? '' : ' class="ok"') + '>' + (fal || '✓') + '</em>';
    var solo = s.hidden && b.hidden, m = $('bMas'); m.classList.toggle('c', !solo); m.innerHTML = ico(IC.mas, 22) + (solo ? '<span>Más opciones</span>' : '');
    $('cabPozo').textContent = R ? R.cod + ' · ' + f2(R.prof) + ' m' + (R.prog ? ' de ' + corto(R.prog) + ' m' : '') : 'Sin sondaje elegido';
    if ($('cN0')) { $('cN0').innerHTML = !R ? '' : x.fin ? '<span class="nota">Ensayos completos</span>' : '<button type="button" class="nota" data-hoja="prox">Próximo: ' + corto(x.d) + ' – ' + corto(x.h) + ' m ›</button>';
      $('cN1').innerHTML = !R || !R.prog ? '' : '<span class="nota">' + (R.prof >= R.prog - 0.01 ? 'Toca instalar' : 'Al final del pozo') + '</span>'; $('cN2').innerHTML = '<span class="nota">Sin internet también</span>'; }
  }
  function pintar() { // guardia, tema y sondaje
    var T = Turno.actual(), n = T.t === 'N', p = Proyectos.activo(); R = null; try { R = resumenSondaje(p); } catch (e) { console.error(e); }
    $('esc').classList.toggle('n', n); $('plat').innerHTML = escena(n);
    $('saludo').textContent = (n ? 'Buenas noches' : 'Buenos días') + ', Juan'; $('turTx').textContent = 'Turno ' + (n ? 'noche' : 'día') + ' · ' + DIAS[T.ini.getDay()] + ' ' + T.ini.getDate();
    document.querySelectorAll('#turMenu button').forEach(function (b) { var on = b.dataset.t === (T.mano ? T.t : ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = n ? '#0B0A09' : '#FBE3D6';
    $('zApps').innerHTML = ''; datos(); medir();
  }
  function lista() { // celular echado o pantalla muy baja
    var G = [ZONAS[0], ZONAS[1], ZONAS[2]].concat(CAPAS); $('lista').innerHTML = '<b style="font-size:20px">' + $('saludo').textContent + '</b>' + G.map(function (g) { return '<h2>' + g.n + '</h2><div class="ap">' + g.a.map(function (a) { return tarjeta(a, 0, ''); }).join('') + '</div>'; }).join('');
  }

  /* ---------- próximo ensayo ---------- */
  function plan(d, h) { // qué perforar y si el ensayo entra en la guardia
    var T = Turno.actual(), ya = new Date(), falta = Math.round((h - R.prof) * 100) / 100, hs = function (ms) { return ms / 3600000; }, quedan = hs(T.fin - ya), dur = R.hEns;
    if (!(h > d)) return ['Revisa el tramo', '«Hasta» debe ser mayor que «Desde».', 1];
    if (falta <= 0.005) return ['No hace falta perforar más', 'El pozo ya está a ' + f2(R.prof) + ' m: puedes ensayar ahora.' + (falta < -0.05 ? ' Con packer simple, el tramo llega hasta el fondo.' : '') + (quedan < dur ? ' Quedan ' + f1(Math.max(0, quedan)) + ' h y el ensayo toma cerca de ' + corto(dur) + ' h: lo terminaría la guardia siguiente.' : ''), 0];
    var tit = 'Perfora hasta ' + f2(h) + ' m (faltan ' + f2(falta) + ' m)', v = R.ritmo / 12;
    if (quedan <= 0) return [tit, 'La guardia ya terminó: queda para la siguiente.', 0]; if (!(v > 0)) return [tit, '', 0];
    var u = R.ult, prev = new Date(T.ini.getTime() - 43200000), pf = String(prev.getDate()).padStart(2, '0') + '/' + String(prev.getMonth() + 1).padStart(2, '0') + '/' + prev.getFullYear(), sigue = u && u.fecha === pf && u.turno === (T.t === 'D' ? 'TN' : 'TD');
    var base = sigue ? T.ini.getTime() : Math.max(T.ini.getTime(), ya.getTime()), lle = base + falta / v * 3600000, tarde = lle < ya.getTime(); if (tarde) lle = ya.getTime();
    var fin = R.prof + v * hs(T.fin - base), max = R.prof + v * (hs(T.fin - base) - dur), lim = max > R.prof + 0.5 && max > d + 0.5 && max < h - 0.05 ? ' Para ensayar en esta guardia, perfora como máximo hasta ' + f1(max) + ' m.' : '';
    if (lle > T.fin.getTime()) return [tit, 'No alcanza en esta guardia: a tu ritmo terminas en ' + f1(fin) + ' m.' + lim, 0];
    var libre = hs(T.fin - lle), tx = tarde ? 'A tu ritmo ya deberías estar ahí.' : 'Llegas cerca de las ' + hora(new Date(lle)) + '.';
    return [tit, tx + (libre >= dur ? ' El ensayo (cerca de ' + corto(dur) + ' h) entra en esta guardia.' : ' Quedan ' + f1(libre) + ' h y el ensayo toma cerca de ' + corto(dur) + ' h: no entra en esta guardia.' + lim), 0];
  }
  function textos() {
    if (!$('pTit')) return;
    var x = R.prox, d = x.d, h = x.h, b = x.base, q = plan(d, h), u = x.ult, n = $('dNota');
    $('camara').textContent = h > d ? 'cámara de ' + f2(h - d) + ' m' : '';
    n.className = 'nt' + (d > b + 0.005 ? ' mal' : ''); n.textContent = d > b + 0.005 ? 'Quedarían ' + f2(d - b) + ' m sin ensayar (' + f2(b) + ' – ' + f2(d) + '). Súbelo hasta ' + f2(b) + '.' : d < b - 0.005 ? 'Sube ' + f2(b - d) + ' m: se repite ' + f2(d) + ' – ' + f2(b) + '.' : u ? 'Donde terminó el último. Súbelo si la roca no deja obturar.' : 'Es el primer ensayo del pozo.';
    $('pTit').textContent = q[0]; $('pTx').textContent = q[1]; $('iH').parentNode.classList.toggle('mal', !!q[2]);
    $('aSarta').href = 'sarta.html?d=' + d + '&h=' + Math.max(h, R.prof); $('aSarta').classList.toggle('off', !!q[2]);
    $('volver').hidden = !(Math.abs(d - b) > 0.005 || Math.abs(h - x.hProg) > 0.005);
  }
  function visibles() { VIS = R.tramos.filter(function (t) { return t.e || t.prox || (!t.fut && !t.no); }).map(function (t) { return { a: t.a, b: t.b, e: t.e, c: t.e ? 'ok' : t.prox ? 'px' : 'no' }; }); }
  function mover(d, h, cual) {
    var x = R.prox; Ensayos.guardarProximo(R.id, x.base, d, h); R = resumenSondaje(Proyectos.activo()); visibles(); SEL = VIS.findIndex(function (t) { return t.c === 'px'; }); textos(); datos();
    if (cual !== 'd') $('iD').value = f2(R.prox.d); if (cual !== 'h') $('iH').value = f2(R.prox.h);
  }
  function campo(id, l) { return '<div class="paso"><span>' + l + '</span><button type="button" class="btn" data-m="' + id + '-" aria-label="' + l + ': medio metro menos">−</button><label class="nm"><input id="' + id + '" inputmode="decimal" autocomplete="off" data-pr-sug="0" aria-label="' + l + ', en metros"><i>m</i></label><button type="button" class="btn" data-m="' + id + '+" aria-label="' + l + ': medio metro más">+</button></div>'; }


  /* ---------- hojas ---------- */
  var HOJA = {
    son: function () { Proyectos.selector(); },
    pozo: function () {
      if (!R) return HOJA.son(); visibles(); SEL = VIS.findIndex(function (t) { return t.c === 'px'; }); if (SEL < 0) SEL = VIS.length - 1;
      var x = R.prox, na = R.na[R.na.length - 1], n1 = R.na[R.na.length - 2], dif = na && n1 ? na.v - n1.v : null, hay = VIS.some(function (t) { return t.c === 'no'; });
      window.campoHoja('Cómo va ' + R.cod, '<section class="tj pzc"><div class="iz"><a href="estado.html" class="lk"><div class="gr"><span id="prNum"></span> m</div><div class="nt">' + (R.prog ? 'de ' + corto(R.prog) + ' m programados' : 'falta la prof. programada') + '</div><div class="av"><i id="prBar"></i></div><div class="nt">' + (R.ult ? 'Reporte del ' + R.ult.fecha.slice(0, 5) + ', ' + (R.ult.turno === 'TN' ? 'noche' : 'día') : 'Aún sin reportes') + '</div></a>' +
        '<a href="soplado.html?tab=niv" class="lk"><div class="nt">Nivel de agua</div>' + (na ? '<div class="na">' + f2(na.v) + ' m</div><div class="nt">' + (dif === null ? 'Primera lectura' : Math.abs(dif) < 0.005 ? 'Igual que la guardia anterior' : (dif > 0 ? 'Bajó ' : 'Subió ') + f2(Math.abs(dif)) + ' m desde la lectura anterior') + '</div>' : '<div class="nt">Sin lecturas todavía</div>') + '<b class="ir">Ver historial ›</b></a>' +
        '<div class="sel" id="selTx" aria-live="polite"></div></div><button type="button" id="pz" class="pz" aria-label="Esquema del pozo: toca un tramo para ver su ensayo"></button></section>' +
        '<div class="ley" style="margin:12px 0"><span><i class="ok"></i>Ensayado</span>' + (hay ? '<span><i class="no"></i>Sin ensayar</span>' : '') + (x.fin ? '' : '<span><i class="px"></i>Próximo</span>') + '</div>' + (x.fin ? '<p class="nt">Ensayos completos: el último llegó a ' + f2(x.base) + ' m, el final programado.</p>' : '<button type="button" class="btn pri" data-hoja="prox" style="width:100%">Ver el próximo ensayo ›</button>'), function () { cancelAnimationFrame(raf); });
      selTxt(); animar();
      $('pz').onclick = function (e) { var r = this.getBoundingClientRect(), m = e.detail ? (e.clientY - r.top) / (+this.dataset.s) : -1, k = -1; VIS.forEach(function (t, i) { if (m >= t.a && m < t.b) k = i; }); if (k < 0 && !e.detail) k = (SEL + 1) % VIS.length; if (k >= 0 && k < VIS.length) { SEL = k; cancelAnimationFrame(raf); pozo(1); selTxt(); } };
    },
    prox: function () {
      if (!R) return HOJA.son(); var x = R.prox, u = x.ult; visibles();
      window.campoHoja('Próximo ensayo', '<section class="tj px"><div class="cb"><p class="nt">' + (u ? 'Último: ' + Ensayos.corto(u.tipo) + ' ' + corto(u.d) + ' – ' + corto(u.h) + ' m.' : 'Todavía no hay ensayos registrados.') + '</p><span class="nt" id="camara"></span></div>' + campo('iD', 'Desde') + '<p class="nt" id="dNota" aria-live="polite"></p>' + campo('iH', 'Hasta') +
        '<p class="nt">Según programa, el siguiente ensayo es de ' + corto(x.paso) + ' m: hasta ' + f2(x.hProg) + ' m.' + (x.cambia !== null && x.sig ? ' Desde ' + corto(x.cambia) + ' m cambia a ' + corto(x.sig) + ' m.' : '') + ' <button type="button" id="volver" class="tl" hidden>Volver al programa</button></p>' +
        '<div class="pl" aria-live="polite"><b id="pTit"></b><span id="pTx"></span></div><a class="btn pri" id="aSarta" href="sarta.html">Calcular la sarta ›</a></section>', datos);
      $('iD').value = f2(x.d); $('iH').value = f2(x.h); textos();
      $('iD').oninput = function () { var v = num(this.value); if (v !== null) mover(v, R.prox.h, 'd'); }; $('iH').oninput = function () { var v = num(this.value); if (v !== null) mover(R.prox.d, v, 'h'); };
      ['iD', 'iH'].forEach(function (i) { $(i).onfocus = function () { this.select(); }; $(i).onblur = function () { this.value = f2(i === 'iD' ? R.prox.d : R.prox.h); }; });
      $('cHoja').querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { var m = b.dataset.m, s = m.slice(-1) === '+' ? 0.5 : -0.5, d = R.prox.d, h = R.prox.h, q = function (v) { return Math.max(0, Math.round((v + s) * 100) / 100); }; if (m.slice(0, 2) === 'iD') d = q(d); else h = q(h); mover(d, h); }; });
      $('volver').onclick = function () { localStorage.removeItem('estado_prox_' + R.id); R = resumenSondaje(Proyectos.activo()); datos(); HOJA.prox(); };
    },
    hoy: function () {
      var pin = function () { return pendientes().map(function (k) { return '<div class="hy' + (k.ok ? ' ok' : '') + '"><button type="button" data-h="' + k.id + '"' + (k.solo ? ' disabled' : '') + ' aria-pressed="' + k.ok + '" aria-label="Marcar ' + k.t + '"><i><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7"/></svg></i></button><a href="' + k.u + '">' + k.t + '<span aria-hidden="true">›</span></a></div>'; }).join(''); };
      window.campoHoja('Hoy te falta', '<section class="tj" style="padding:4px 14px" id="hoyL">' + pin() + '</section><p class="nt" style="margin:12px 4px 0">Se marca solo cuando lo haces en la app. También puedes marcarlo tú.</p>', datos);
      $('hoyL').onclick = function (e) { var b = e.target.closest('[data-h]'); if (!b) return; var M = pendientes()[0].M; M[b.dataset.h] = !M[b.dataset.h]; localStorage.setItem('hoy_marcas', JSON.stringify(M)); this.innerHTML = pin(); datos(); };
    }
  };

  /* ---------- toques ---------- */
  var pr = Proyectos.boton(true); pr.onclick = function () { Proyectos.selector(); }; $('prHueco').appendChild(pr);
  $('bMas').onclick = function () { window.campoMas(); }; $('bHoy').onclick = function () { HOJA.hoy(); };
  document.addEventListener('click', function (e) {
    var h = e.target.closest('[data-hoja]'); if (h) { HOJA[h.dataset.hoja](); return; } if (e.target.closest('[data-mas]')) { if (!e.target.closest('#cHoja')) window.campoMas(); return; }
    if (!e.target.closest('.tur')) { $('turMenu').hidden = true; $('turBtn').setAttribute('aria-expanded', false); } });
  $('plat').addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (b) { var z = ZONAS[+b.dataset.z]; if (z.c !== undefined) ir(true, z.c); else { S.z = +b.dataset.z; guardar(); datos(); } return; }
    if (e.target.closest('#bAstro')) { var T = Turno.actual(), o = T.t === 'N' ? 'D' : 'N', hh = new Date().getHours(); turno((hh >= 7 && hh < 19 ? 'D' : 'N') === o ? '' : o); } });
  $('sub').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b && +b.dataset.c !== S.c) { S.c = +b.dataset.c; guardar(); capa(); } });
  $('viaje').onclick = function () { ir(!S.ab); };
  function turno(t) { Turno.poner(t); if (window.aplicarTema) window.aplicarTema(); pintar(); }
  $('turBtn').onclick = function () { var m = $('turMenu'); m.hidden = !m.hidden; this.setAttribute('aria-expanded', !m.hidden); };
  $('turMenu').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $('turMenu').hidden = true; $('turBtn').setAttribute('aria-expanded', false); turno(b.dataset.t); });
  // deslizar el dedo: la escena lo sigue un poco y, si pasa de 60 px, cambia
  var y0 = null, x0 = 0, corrio = false, E = $('esc');
  E.addEventListener('pointerdown', function (e) { if (!e.isPrimary || e.target.closest('#turMenu')) return; y0 = e.clientY; x0 = e.clientX; corrio = false; });
  window.addEventListener('pointermove', function (e) { if (y0 === null || !L) return; var d = e.clientY - y0; if (!corrio && (Math.abs(d) < 12 || Math.abs(d) < Math.abs(e.clientX - x0))) return; corrio = true; if (!quieto()) camara((S.ab ? d > 0 : d < 0) ? d * 0.4 : d * 0.08, true); });
  function suelta(e) { if (y0 === null) return; var d = e.clientY - y0; y0 = null; if (!corrio) return; if (e.type === 'pointerup' && (S.ab ? d > 60 : d < -60)) ir(!S.ab); else { $('mundo').style.transition = ''; camara(0); } setTimeout(function () { corrio = false; }, 60); }
  window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta);
  E.addEventListener('click', function (e) { if (corrio) { e.preventDefault(); e.stopPropagation(); } }, true); E.addEventListener('dragstart', function (e) { e.preventDefault(); });
  var tw = 0; E.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) < 12 || Date.now() - tw < 1300 || (e.deltaY > 0) === S.ab) return; tw = Date.now(); ir(e.deltaY > 0); }, { passive: true });
  document.addEventListener('keydown', function (e) { if ($('cHoja') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) return; if (e.key === 'ArrowDown' && !S.ab) ir(true); else if (e.key === 'ArrowUp' && S.ab) ir(false); });

  pintar(); Proyectos.alCambiar(pintar);
  var ta = innerWidth, ha = innerHeight; window.addEventListener('resize', function () { if (/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName) && innerWidth === ta) return; if (innerWidth === ta && innerHeight === ha) return; ta = innerWidth; ha = innerHeight; medir(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) pintar(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medir(); });
  var cl = Turno.actual().clave; setInterval(function () { var n = Turno.actual().clave; if (n !== cl) { cl = n; if (window.aplicarTema) window.aplicarTema(); if (!$('cHoja')) pintar(); } else if (R && !R.prox.fin) textos(); }, 60000);

  /* ---------- ¿ya está guardada para usarse sin internet? (solo se avisa si falta) ---------- */
  (function () { var e = $('est'); if (!('serviceWorker' in navigator) || !('caches' in window)) { e.hidden = false; e.textContent = 'Este navegador no permite usar las apps sin internet. Usa Safari o Chrome actualizado.'; return; }
    function ver() { caches.keys().then(function (k) { var ok = k.some(function (x) { return x.indexOf('apps-campo-') === 0; }); e.hidden = ok; if (!ok) e.textContent = 'Guardando las apps para usarlas sin internet… deja esta página abierta unos segundos.'; }).catch(function () {}); }
    setTimeout(ver, 3000); setTimeout(ver, 8000); navigator.serviceWorker.ready.then(ver); })();
})();
