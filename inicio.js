/* Inicio: cielo de la guardia, sondaje animado, próximo ensayo y lo que falta hoy */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, f2 = function (x) { return (Math.round(x * 100) / 100).toFixed(2); }, f1 = function (x) { return (Math.round(x * 10) / 10).toFixed(1); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (t) { var x = parseFloat(String(t).replace(',', '.')); return isNaN(x) || x < 0 ? null : Math.round(x * 100) / 100; };
  var corto = function (x) { return String(+(+x).toFixed(2)); };
  var hora = function (d) { var m = Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  var quieto = function () { return document.documentElement.dataset.anim === 'no' || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  /* ---------- cielo ---------- */
  function cielo() {
    var T = Turno.actual(), n = T.t === 'N', c = n ? ['#0B0A09', '#2B2724', '#8C857D', '#1C1A18'] : ['#FBE3D6', '#B7AFA7', '#FFFFFF', '#D3CCC5'], s = '';
    if (n) { for (var i = 0, x = 12345, rn = function (m) { x = (x * 16807) % 2147483647; return x / 2147483647 * m; }; i < 54; i++) { var sx = rn(390), sy = 6 + rn(150); if (sx < 285 && sy < 98) continue; s += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + (0.7 + rn(1)).toFixed(1) + '" fill="#fff" opacity="' + (0.4 + rn(0.6)).toFixed(1) + '"/>'; }
      s += '<circle cx="318" cy="112" r="20" fill="#F2EFEC"/><circle cx="309" cy="106" r="18" fill="#0B0A09"/>'; }
    else s = '<circle cx="318" cy="112" r="34" fill="#F6B594"/><circle cx="318" cy="112" r="22" fill="#ED6631"/><path d="M20 126h52a11 11 0 0 0-4-21 16 16 0 0 0-30 3 10 10 0 0 0-18 18Z" fill="#fff"/>';
    $('cielo').innerHTML = '<svg viewBox="0 0 390 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g class="astro">' + s + '</g><path d="M-900 196H0L54 138L92 168L150 108L206 172L262 130L318 178L390 140L470 190H1300V250H-900Z" fill="' + c[1] + '"/><path d="M150 108L166 126L152 132L140 122Z M262 130L276 144L262 148L252 140Z M54 138L66 150L54 152L46 147Z" fill="' + c[2] + '"/><path d="M-900 226H0L70 184L130 214L214 176L300 220L390 190H1300V250H-900Z" fill="' + c[3] + '"/></svg>';
    var hd = $('hero'); hd.style.background = c[0]; hd.style.color = n ? '#fff' : '#000';
    $('saludo').textContent = (n ? 'Buenas noches' : 'Buenos días') + ', Juan';
    $('turTx').textContent = 'Turno ' + (n ? 'noche' : 'día') + ' · ' + DIAS[T.ini.getDay()] + ' ' + T.ini.getDate();
    document.querySelectorAll('#turMenu button').forEach(function (b) { var on = b.dataset.t === (T.mano ? T.t : ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = c[0];
  }
  $('turBtn').onclick = function (e) { e.stopPropagation(); var m = $('turMenu'); m.hidden = !m.hidden; this.setAttribute('aria-expanded', !m.hidden); };
  document.addEventListener('click', function (e) { if (!e.target.closest('#turMenu')) { $('turMenu').hidden = true; $('turBtn').setAttribute('aria-expanded', false); } });
  $('turMenu').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; Turno.poner(b.dataset.t); $('turMenu').hidden = true; if (window.aplicarTema) window.aplicarTema(); pintar(true); });

  /* ---------- pozo ---------- */
  var R = null, SEL = -1, raf = 0, ALTO = 320;
  function pozo(k) { // k: 0 a 1, para la animación de la broca
    var p = R.prof * k, x = R.prox, top = Math.max(20, R.prof, x.fin ? 0 : x.h) * 1.1, S = ALTO / top, na = R.na[R.na.length - 1], h = '';
    var by = p * S, wy = na && na.v < p ? Math.max(0, na.v) * S : null;
    h += '<span class="hue"></span><span class="cas" style="height:' + by + 'px"></span>' + (wy !== null ? '<span class="agu" style="top:' + wy + 'px;height:' + Math.max(0, by - wy - 4) + 'px"></span>' : '') + '<span class="sar" style="height:' + by + 'px"></span><span class="bro" style="top:' + by + 'px"></span>';
    VIS.forEach(function (t, i) { h += '<span class="tr ' + t.c + (i === SEL ? ' on' : '') + '" style="top:' + (t.a * S + 1) + 'px;height:' + Math.max(3, (t.b - t.a) * S - 2) + 'px"></span>'; });
    var E = [[R.prof, f1(R.prof), 'pf']]; if (na && na.v >= 0) E.push([na.v, f1(na.v), 'na']); if (!x.fin && x.h > R.prof + 0.01) E.push([x.h, f1(x.h), '']);
    var y0 = -20; E.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e) { var y = Math.max(y0 + 17, Math.min(ALTO - 18, e[0] * S - 9)); y0 = y; h += '<b class="et ' + e[2] + '" style="top:' + y + 'px">' + e[1] + ' m</b>'; });
    $('pz').innerHTML = h; $('pz').dataset.s = S; $('prNum').textContent = f2(p); if ($('prBar')) $('prBar').style.width = (R.prog ? Math.min(100, p / R.prog * 100) : 0) + '%';
  }
  var VIS = [];
  function selTxt() { var t = VIS[SEL]; $('selTx').innerHTML = t ? '<b>' + corto(t.a) + ' – ' + corto(t.b) + ' m</b><span>' + (t.c === 'px' ? 'Próximo ensayo' : t.c === 'no' ? 'Sin ensayar' : Ensayos.corto(t.e.tipo) + ' hecho') + '</span>' : (R.prox.h > R.prox.d ? '<b>Sin ensayos</b><span>todavía</span>' : '<b>Revisa el tramo</b><span>Próximo ensayo</span>'); }
  function animar() { cancelAnimationFrame(raf); if (quieto()) { pozo(1); return; } var t0 = performance.now(); (function paso(t) { var k = Math.min(1, Math.max(0, (t - t0) / 900)); pozo(1 - Math.pow(1 - k, 3)); if (k < 1) raf = requestAnimationFrame(paso); })(t0); }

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
    var x = R.prox, d = x.d, h = x.h, b = x.base, q = plan(d, h), u = x.ult, n = $('dNota');
    $('camara').textContent = h > d ? 'cámara de ' + f2(h - d) + ' m' : '';
    n.className = 'nt' + (d > b + 0.005 ? ' mal' : ''); n.textContent = d > b + 0.005 ? 'Quedarían ' + f2(d - b) + ' m sin ensayar (' + f2(b) + ' – ' + f2(d) + '). Súbelo hasta ' + f2(b) + '.' : d < b - 0.005 ? 'Sube ' + f2(b - d) + ' m: se repite ' + f2(d) + ' – ' + f2(b) + '.' : u ? 'Donde terminó el último. Súbelo si la roca no deja obturar.' : 'Es el primer ensayo del pozo.';
    $('pTit').textContent = q[0]; $('pTx').textContent = q[1]; $('iH').parentNode.classList.toggle('mal', !!q[2]);
    $('aSarta').href = 'sarta.html?d=' + d + '&h=' + Math.max(h, R.prof); $('aSarta').classList.toggle('off', !!q[2]);
    $('volver').hidden = !(Math.abs(d - b) > 0.005 || Math.abs(h - x.hProg) > 0.005);
  }
  function visibles() { VIS = R.tramos.filter(function (t) { return t.e || t.prox || (!t.fut && !t.no); }).map(function (t) { return { a: t.a, b: t.b, e: t.e, c: t.e ? 'ok' : t.prox ? 'px' : 'no' }; }); }
  function mover(d, h, cual) {
    var x = R.prox; Ensayos.guardarProximo(R.id, x.base, d, h); R = resumenSondaje(Proyectos.activo()); visibles(); SEL = VIS.findIndex(function (t) { return t.c === 'px'; }); pozo(1); selTxt(); textos(); hoy();
    if (cual !== 'd') $('iD').value = f2(R.prox.d); if (cual !== 'h') $('iH').value = f2(R.prox.h);
  }
  function campo(id, l) { return '<div class="paso"><span>' + l + '</span><button type="button" class="btn" data-m="' + id + '-" aria-label="' + l + ': medio metro menos">−</button><label class="nm"><input id="' + id + '" inputmode="decimal" autocomplete="off" data-pr-sug="0" aria-label="' + l + ', en metros"><i>m</i></label><button type="button" class="btn" data-m="' + id + '+" aria-label="' + l + ': medio metro más">+</button></div>'; }

  /* ---------- hoy te falta (se marca solo; también se puede marcar a mano) ---------- */
  function hoy() {
    var c = $('hoyL'); if (!c) return; var T = Turno.actual(), g = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, rep = g('estado_rep_' + R.cod), rel = g('relevos') || [], tt = T.t === 'D' ? 'TD' : 'TN';
    var fr = T.t === 'D' ? T.iso : (function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })(T.fin);
    var okRep = !!(rep && (rep.rows || []).some(function (r) { return r.fecha === T.fecha && r.turno === tt; })), okRel = rel.some(function (r) { return r.turno === T.t && r.fecha === fr && String(r.area || '').trim().toUpperCase() === R.cod; });
    var en = Ensayos.hechos(R.id, R.cod).filter(function (e) { return (e.fecha === T.iso || (T.t === 'N' && e.fecha === fr)) && (!e.turno || /^n/i.test(e.turno) === (T.t === 'N')); }).pop(), x = R.prox;
    var M = g('hoy_marcas') || {}; if (M.k !== T.clave + R.id) M = { k: T.clave + R.id };
    c.innerHTML = [['rep', 'Reporte diario', 'reporte.html', okRep], ['ens', en ? 'Ensayo ' + corto(en.d) + ' – ' + corto(en.h) + ' m' : x.fin ? '' : 'Ensayo ' + corto(x.d) + ' – ' + corto(x.h) + ' m', 'lugeon.html', !!en], ['rel', 'Cambio de guardia', 'relevo.html', okRel]].filter(function (k) { return k[1]; }).map(function (k) {
      var ok = k[3] || !!M[k[0]]; return '<div class="hy' + (ok ? ' ok' : '') + '"><button type="button" data-h="' + k[0] + '"' + (k[3] ? ' disabled' : '') + ' aria-pressed="' + ok + '" aria-label="Marcar ' + k[1] + '"><i><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7"/></svg></i></button><a href="' + k[2] + '">' + k[1] + '<span aria-hidden="true">›</span></a></div>'; }).join('');
    c.onclick = function (e) { var b = e.target.closest('[data-h]'); if (!b) return; M[b.dataset.h] = !M[b.dataset.h]; localStorage.setItem('hoy_marcas', JSON.stringify(M)); hoy(); };
  }

  function pintar(sinAnim) {
    cielo(); var c = $('resSon'), p = Proyectos.activo(); R = null; try { R = resumenSondaje(p); } catch (e) { console.error(e); }
    if (!p || !R) { c.innerHTML = '<div class="tj"><h2>Sin sondaje elegido</h2><p class="nt" style="margin:4px 0 12px">Con uno elegido, aquí ves el pozo, el nivel de agua y el próximo ensayo.</p><button type="button" class="btn pri" id="bEl" style="width:100%">Elegir o crear sondaje</button></div>'; $('bEl').onclick = function () { Proyectos.selector(); }; return; }
    visibles(); SEL = VIS.findIndex(function (t) { return t.c === 'px'; }); if (SEL < 0) SEL = VIS.length - 1;
    var x = R.prox, u = x.ult, na = R.na[R.na.length - 1], n1 = R.na[R.na.length - 2], dif = na && n1 ? na.v - n1.v : null, hay = VIS.some(function (t) { return t.c === 'no'; });
    c.innerHTML = '<section class="tj pzc"><div class="iz"><a href="estado.html" class="lk"><div class="gr"><span id="prNum"></span> m</div><div class="nt">' + (R.prog ? 'de ' + corto(R.prog) + ' m programados' : 'falta la prof. programada') + '</div><div class="av"><i id="prBar"></i></div><div class="nt">' + (R.ult ? 'Reporte del ' + R.ult.fecha.slice(0, 5) + ', ' + (R.ult.turno === 'TN' ? 'noche' : 'día') : 'Aún sin reportes') + '</div></a>' +
      '<a href="soplado.html?tab=niv" class="lk"><div class="nt">Nivel de agua</div>' + (na ? '<div class="na">' + f2(na.v) + ' m</div><div class="nt">' + (dif === null ? 'Primera lectura' : Math.abs(dif) < 0.005 ? 'Igual que la guardia anterior' : (dif > 0 ? 'Bajó ' : 'Subió ') + f2(Math.abs(dif)) + ' m desde la lectura anterior') + '</div>' : '<div class="nt">Sin lecturas todavía</div>') + '<b class="ir">Ver historial ›</b></a>' +
      '<div class="sel" id="selTx" aria-live="polite"></div></div><button type="button" id="pz" class="pz" aria-label="Esquema del pozo: toca un tramo para ver su ensayo"></button></section>' +
      '<div class="ley"><span><i class="ok"></i>Ensayado</span>' + (hay ? '<span><i class="no"></i>Sin ensayar</span>' : '') + (x.fin ? '' : '<span><i class="px"></i>Próximo</span>') + '</div>' +
      (x.fin ? '<section class="tj"><h2>Ensayos completos</h2><p class="nt" style="margin:4px 0 0">El último llegó a ' + f2(x.base) + ' m, el final programado.</p></section>' :
        '<section class="tj px"><div class="cb"><h2>Próximo ensayo</h2><span class="nt" id="camara"></span></div><p class="nt">' + (u ? 'Último: ' + Ensayos.corto(u.tipo) + ' ' + corto(u.d) + ' – ' + corto(u.h) + ' m.' : 'Todavía no hay ensayos registrados.') + '</p>' + campo('iD', 'Desde') + '<p class="nt" id="dNota" aria-live="polite"></p>' + campo('iH', 'Hasta') +
        '<p class="nt">Según programa, el siguiente ensayo es de ' + corto(x.paso) + ' m: hasta ' + f2(x.hProg) + ' m.' + (x.cambia !== null && x.sig ? ' Desde ' + corto(x.cambia) + ' m cambia a ' + corto(x.sig) + ' m.' : '') + ' <button type="button" id="volver" class="tl" hidden>Volver al programa</button></p>' +
        '<div class="pl" aria-live="polite"><b id="pTit"></b><span id="pTx"></span></div><a class="btn pri" id="aSarta" href="sarta.html">Calcular la sarta ›</a></section>') +
      '<section class="tj" style="padding-bottom:6px"><h2>Hoy te falta</h2><div id="hoyL"></div></section>';
    selTxt(); hoy(); if (sinAnim === true) pozo(1); else animar();
    $('pz').onclick = function (e) { var r = this.getBoundingClientRect(), m = e.detail ? (e.clientY - r.top) / (+this.dataset.s) : -1, k = -1; VIS.forEach(function (t, i) { if (m >= t.a && m < t.b) k = i; }); if (k < 0 && !e.detail) k = (SEL + 1) % VIS.length; if (k >= 0 && k < VIS.length) { SEL = k; cancelAnimationFrame(raf); pozo(1); selTxt(); } };
    if (x.fin) return;
    $('iD').value = f2(x.d); $('iH').value = f2(x.h); textos();
    $('iD').oninput = function () { var v = num(this.value); if (v !== null) mover(v, R.prox.h, 'd'); }; $('iH').oninput = function () { var v = num(this.value); if (v !== null) mover(R.prox.d, v, 'h'); };
    ['iD', 'iH'].forEach(function (i) { $(i).onfocus = function () { this.select(); }; $(i).onblur = function () { this.value = f2(i === 'iD' ? R.prox.d : R.prox.h); }; });
    c.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { var m = b.dataset.m, s = m.slice(-1) === '+' ? 0.5 : -0.5, d = R.prox.d, h = R.prox.h, q = function (v) { return Math.max(0, Math.round((v + s) * 100) / 100); }; if (m.slice(0, 2) === 'iD') d = q(d); else h = q(h); mover(d, h); }; });
    $('volver').onclick = function () { localStorage.removeItem('estado_prox_' + R.id); pintar(true); };
  }
  pintar(); Proyectos.alCambiar(function () { pintar(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) pintar(true); });
  var cl = Turno.actual().clave; setInterval(function () { var n = Turno.actual().clave; if (n !== cl) { cl = n; if (window.aplicarTema) window.aplicarTema(); if (!/^i[DH]$/.test((document.activeElement || {}).id || '')) pintar(true); } else if (R && !R.prox.fin && $('pTx')) textos(); }, 60000);
})();
