/* Dos cosas para los 10 cálculos:
   1) la barra de abajo con el resultado, siempre a la vista, también encima del teclado;
   2) el aviso de valores raros: se ve en la barra y sale antes de descargar, copiar o imprimir.
   Cada página se inscribe con Revisar.pagina({...}). Los controles C.* reciben datos y devuelven [[texto, selector, paso]]; no tocan la pantalla. */
(function (G) {
  'use strict';
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function f2(x) { return (+x).toFixed(2); }
  function f0(x) { return String(Math.round(x * 100) / 100); }
  function fuera(x, a, b) { return x !== null && (x < a || x > b); }
  // el tramo no pasa del sondaje programado (con 1 m de margen)
  function hondo(h, prof, q, p, que) { h = n(h); prof = n(prof); return h !== null && prof > 0 && h > prof + 1 ? [[(que || 'El tramo') + ' llega a ' + f2(h) + ' m y el sondaje está programado a ' + f2(prof) + ' m.', q, p]] : []; }
  function futura(iso, q, p) { if (!/^\d{4}-\d\d-\d\d/.test(iso || '')) return []; var d = new Date(), h = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return iso.slice(0, 10) > h ? [['La fecha ' + iso.slice(0, 10).split('-').reverse().join('/') + ' todavía no llega.', q, p]] : []; }
  function dura(a, b, max, q, p) { var m = function (h) { var x = /^(\d{1,2}):(\d\d)/.exec(h || ''); return x ? +x[1] * 60 + +x[2] : null; }, i = m(a), f = m(b); if (i === null || f === null) return []; var t = (f - i + 1440) % 1440; return t > max ? [['De ' + a + ' a ' + b + ' son ' + Math.round(t / 60) + ' horas. Revisa las horas.', q, p]] : []; }
  function largo(T, q, p) { return T === null || (T >= 2.9 && T <= 3.1) || (T >= 1.45 && T <= 1.6) || (T >= 5.9 && T <= 6.2) ? [] : [['El tubo mide ' + f2(T) + ' m. Lo usual es 3.00 o 3.05 m.', q, p]]; }
  var C = {};

  /* ---------- Lugeon: e = ensayo, x = {pm: presiones calculadas, prof, K, UL, raras: [{e, i, m}]} ---------- */
  C.lugeon = function (e, x) {
    var R = [], P = function (t, k, p) { R.push([t, /^[#\[]/.test(k) ? k : '#p-datos [data-k="' + k + '"]', p || 'datos']); }, d = n(e.desde), h = n(e.hasta), a = n(e.a), hm = n(e.hm), D = n(e.D), pw = n(e.pw), q = n(e.rqd), gw = n(e.gw); x = x || {};
    if (d !== null && h !== null) { if (h <= d) P('«Hasta» debe ser mayor que «Desde».', 'hasta'); else if (h - d < 2 || h - d > 11) P('El tramo mide ' + f2(h - d) + ' m. Lo usual es de 3 a 10 m.', 'hasta'); }
    if (fuera(q, 0, 100)) P('El RQD es ' + f0(q) + ' %. Va de 0 a 100.', 'rqd'); if (!e.seco && gw !== null && h !== null && gw > h) P('El agua está a ' + f2(gw) + ' m, más abajo que el tramo. Si no hay agua en el tramo, marca «Pozo seco».', 'gw');
    if (fuera(hm, 0, 3)) P('hm es ' + f0(hm) + ' m. ¿Lo escribiste en centímetros?', 'hm'); if (fuera(a, 0, 3)) P('a es ' + f0(a) + ' m. ¿Lo escribiste en centímetros?', 'a'); if (fuera(D, 4.5, 20)) P('El pozo mide ' + f0(D) + ' cm de diámetro. HQ son 9.6 cm.', 'D');
    if (fuera(pw, 50, 800)) P('La presión de inflado es ' + f0(pw) + ' psi. Revisa la unidad.', 'pw');
    (e.pm || []).forEach(function (v, i) { v = n(v); var c = (x.pm || [])[i]; if (v !== null && c > 0 && (v > c * 1.3 || v < c * .7)) P('E' + (i + 1) + ': pusiste ' + f0(v) + ' psi y el Excel calcula ' + f0(c) + '.', '[data-pm="' + i + '"]', 'lect'); });
    (x.raras || []).forEach(function (r) { R.push(['E' + (r.e + 1) + ', minuto ' + r.i + ': ' + r.m, '[data-r="' + r.i + '"]', 'lect:' + r.e]); });
    if (x.UL > 100) R.push(['La UL pasa de 100. Revisa que el agua no se escape por el packer.', null, 'res']);
    return R.concat(hondo(h, x.prof, '#p-datos [data-k="hasta"]', 'datos'), futura(e.fecha, '#p-datos [data-k="fecha"]', 'datos'), dura(e.hIni, e.hFin, 480, '#p-datos [data-k="hFin"]', 'datos'));
  };

  /* ---------- Lefranc: alturas guardadas en cm ---------- */
  C.perm = function (e, tipo, x) {
    var R = [], P = function (t, k) { R.push([t, '#p-datos [data-solo="' + tipo + '"] [data-k="' + k + '"],#p-datos label:not([data-solo]) [data-k="' + k + '"]', 'datos']); }, m = function (v) { v = n(v); return v === null ? null : v / 100; }, de = n(e.desde), h = n(e.hasta), a = m(e.a), gw = m(e.gw), z = m(e.z), D = n(e.D), d = n(e.d); x = x || {};
    if (de !== null && h !== null) { if (h <= de) P('«Hasta» debe ser mayor que «Desde».', 'hasta'); else if (h - de < .3 || h - de > 11) P('El tramo mide ' + f2(h - de) + ' m. Revisa «Desde» y «Hasta».', 'hasta'); else if (D && (h - de) * 100 / D < 4) P('El tramo mide ' + Math.round((h - de) * 100) + ' cm, menos de 4 veces el diámetro. La fórmula pide un tramo más largo.', 'hasta'); }
    if (fuera(a, 0, 3)) P('a es ' + f0(a) + ' m. ¿Lo escribiste en centímetros?', 'a'); if (gw !== null && x.prof > 0 && gw > +x.prof + 3) P('El nivel de agua es ' + f0(gw) + ' m, más que la profundidad del sondaje.', 'gw');
    if (tipo === 'cht' && gw !== null && z !== null && a !== null && gw + a - z <= 0) P('El agua dentro del tubo (' + f2(z) + ' m) está más abajo que el nivel inicial: no hay carga.', 'z');
    if (fuera(D, 4.5, 30)) P('El pozo mide ' + f0(D) + ' cm de diámetro. HQ son 9.6 cm y PQ 12.3.', 'D'); if (tipo === 'fht' && d !== null && D !== null && d > D) P('El diámetro interior (' + f0(d) + ' cm) es mayor que el pozo (' + f0(D) + ' cm).', 'd');
    (x.raras || []).forEach(function (r) { R.push(['Minuto ' + ((e.t || [])[r.i] || r.i) + ': ' + r.m, '[data-l="' + r.i + '"]', 'lect']); });
    if (x.K && (x.K > 1 || x.K < 1e-8)) R.push(['La K sale muy ' + (x.K > 1 ? 'alta' : 'baja') + ' para un Lefranc. Revisa unidades y lecturas.', null, 'res']);
    return R.concat(hondo(h, x.prof, '#p-datos [data-k="hasta"]', 'datos'), futura(e.fecha, '#p-datos [data-k="fecha"]', 'datos'), dura(e.hIni, e.hFin, 480, '#p-datos [data-k="hFin"]', 'datos'));
  };

  /* ---------- Sarta: d = valores de las casillas ---------- */
  C.sarta = function (d, x) {
    var R = largo(n(d.T), '#T', 1), P = function (t, q, p) { R.push([t, q, p]); }, T = n(d.T), b = n(d.bar), s = n(d.sob), f = n(d.fondo), nw = n(d.nw), c = n(d.cas), pa = n(d.profAct), br = d.incl ? 0 : n(d.bro) || 0, pe = n(d.patEx) || 0; x = x || {};
    if (fuera(b, 1, 8)) P('El barril mide ' + f2(b) + ' m. Revisa el largo.', '#bar', 1); if (T && s !== null && s > T + .5) P('Sobran ' + f2(s) + ' m, más que un tubo entero.', '#sob', 2);
    if (f !== null && nw !== null && nw > f) P('El agua está a ' + f2(nw) + ' m, más abajo que el fondo.', '#nw', 2); if (f !== null && c !== null && c > f) P('El casing llega a ' + f2(c) + ' m, más abajo que el fondo.', '#cas', 2);
    if (d.useDes && d.useMin && n(d.sobMin) !== null && n(d.sobDes) !== null && n(d.sobMin) > n(d.sobDes)) P('El sobrante mínimo es mayor que el deseado.', '#sobMin', 3);
    if (T && b !== null && s !== null && pa !== null) { var tu = pa + s - b - br - pe, aj = tu - Math.floor((tu + .05) / T) * T; if (tu > 0 && aj > .05) P('No cuadra con tubos completos: quedan ' + f2(aj) + ' m sin explicar. ¿Falta un patero?', '#sob', 2); }
    return R.concat(hondo(f, x.prof, '#fondo', 2, 'El fondo'));
  };

  /* ---------- Soplado ---------- */
  C.soplado = function (d, x) {
    var R = largo(n(d.T), '#T', 2), P = function (t, q, p) { R.push([t, q, p]); }, f = n(d.fondo), D = n(d.dHole), s = n(d.sob), na = n(d.na0), pm = n(d.pmax); x = x || {};
    if (fuera(D, 45, 350)) P('El pozo mide ' + f0(D) + ' mm. HQ son 96 mm.', '#dHole', 1); if (s !== null && s > 6.5) P('El sobrante es de ' + f2(s) + ' m. ¿Está bien?', '#sob', 2); if (fuera(n(d.bar), 0, 8)) P('El barril mide ' + f2(n(d.bar)) + ' m. Revisa el largo.', '#bar', 2);
    if (f !== null && na !== null && na > f + (s || 0)) P('La sonda marca ' + f2(na) + ' m, más que el fondo del pozo.', '#na0', 3); if (x.aire && pm !== null && pm > 35) P('El compresor tiene ' + f0(pm) + ' bar. ¿Está en psi?', '#pmax', 3); if (n(d.tol) > 20) P('El cambio máximo es ' + f0(n(d.tol)) + ' cm. Lo usual es 2 cm.', '#tol', 3);
    (x.lect || []).forEach(function (r, i) { var v = n(r.v); if (v !== null && f !== null && (v < 0 || v > f + (s || 0) + .5)) P('Minuto ' + r.t + ': la sonda marca ' + f2(v) + ' m, fuera del pozo.', '#lec tr[data-i="' + i + '"] input:last-of-type', 3); });
    return R.concat(hondo(f, x.prof, '#fondo', 1, 'El fondo'));
  };

  /* ---------- Casagrande: x.avisos = revisiones que la página ya hace ---------- */
  C.casagrande = function (d, x) {
    var R = [], P = function (t, q, p) { R.push([t, q, p]); }; x = x || {}; var st = n(d.stick), D = n(d.dHole), ja = n(d.jarra), sg = n(d.sacoG), sb = n(d.sacoB), pe = n(d.pellet);
    if (fuera(D, 45, 350)) P('El pozo mide ' + f0(D) + ' mm. HQ son 96 mm.', '#dHole', 1); if (fuera(st, 0, 2.5)) P('El stick up es de ' + f2(st) + ' m. Lo usual es de 0.5 a 1.5 m.', '#stick', 1); if (d.met === 'tremie' && n(d.tID) !== null && n(d.tOD) !== null && n(d.tID) >= n(d.tOD)) P('El tremie tiene el diámetro interior mayor que el exterior.', '#tID', 4);
    if (fuera(ja, .1, 25)) P('La jarra es de ' + f0(ja) + ' litros. ¿Está bien?', '#jarra', 4); if (fuera(sg, 8, 70)) P('El saco de grava es de ' + f0(sg) + ' litros. ¿Son kilos?', '#sacoG', 4); if (fuera(sb, 5, 50)) P('El saco de bentonita es de ' + f0(sb) + ' litros. ¿Son kilos?', '#sacoB', 4); if (fuera(pe, 3, 20)) P('El pellet mide ' + f0(pe) + ' mm. Lo usual es de 6 a 13 mm.', '#pellet', 4);
    (x.piez || []).forEach(function (p, i) { if (n(p.id) !== null && n(p.od) !== null && n(p.id) >= n(p.od)) P((p.n || 'PVC') + ': el diámetro interior es mayor que el exterior.', '#piezL [data-i="' + i + '"] [data-f="id"]', 3); });
    return R.concat(hondo(d.fondo, x.prof, '#fondo', 1, 'El fondo'), (x.avisos || []).map(function (t) { return [t, '#checks', 'cal']; }));
  };

  /* ---------- Cuerda vibrante: s = sensor, x = {prof, ra: rango en kPa, G: kPa por dígito, P: presión(lectura)} ---------- */
  C.vibrante = function (s, x) {
    var R = [], P = function (t, k, p) { R.push([t, '#v-sen [data-k="' + k + '"]', p]); }, pr = n(s.prof), ca = n(s.cable), r0 = n(s.r0), s0 = n(s.s0); x = x || {};
    if (x.ra && x.G) { var dg = x.ra / x.G; if (dg < 1000 || dg > 12000) P('G no cuadra con el rango: revisa las unidades de los dos.', 'G', 'dat'); }
    if (pr !== null && ca !== null && ca < pr) P('El cable mide ' + f0(ca) + ' m y el sensor va a ' + f2(pr) + ' m.', 'cable', 'dat'); if (fuera(n(s.dens), 1, 2)) P('La densidad del grout es ' + f0(n(s.dens)) + ' g/cm³. Suele estar entre 1.1 y 1.8.', 'dens', 'dat');
    if (fuera(r0, 1500, 16000)) P('La lectura cero es ' + f0(r0) + ' dígitos. Revisa que el lector esté en dígitos (canal B).', 'r0', 'cero'); if (fuera(s0, 45, 110)) P('La presión del aire es ' + f0(s0) + ' kPa. A nivel del mar son 101 y a 4500 m unos 58.', 's0', 'cero'); [['t0', 'cero'], ['tv', 'cero']].forEach(function (k) { if (fuera(n(s[k[0]]), -10, 45)) P('La temperatura es ' + f0(n(s[k[0]])) + ' °C.', k[0], k[1]); });
    (s.lect || []).forEach(function (l) { var p = x.P ? x.P(l) : null, c = String(l.fecha || '').slice(5).split('-').reverse().join('/') + ' ' + (l.hIni || ''); if (fuera(n(l.t), -10, 45)) R.push([c + ': la temperatura es ' + f0(n(l.t)) + ' °C.', '#lsL', 'lec']); if (p !== null && p < -10) R.push([c + ': la presión sale ' + p.toFixed(1) + ' kPa, negativa. Revisa la lectura o la lectura cero.', '#lsL', 'lec']); else if (p !== null && x.ra && p > x.ra) R.push([c + ': la presión pasa el rango del sensor.', '#lsL', 'lec']); });
    return R.concat(hondo(pr, x.prof, '#v-sen [data-k="prof"]', 'dat', 'El sensor'));
  };

  /* ---------- Tubería: z = piezómetro, c = su cálculo ---------- */
  C.tuberia = function (z, c, x) {
    var R = [], P = function (t, q, p) { R.push([t, q, p]); }, pl = n(z.pl), lt = n(z.lt), mi = n(z.min), f = n(z.fondo), w = c.F.filter(function (t) { return t.raro; }); x = x || {};
    if (fuera(pl, 0, 1)) P('La punta lápiz mide ' + f2(pl) + ' m. ¿Está en centímetros?', '[data-k=pl]', 'dis'); if (fuera(lt, 1, 6.3)) P('Cada tubo mide ' + f2(lt) + ' m. Lo usual es 3 o 6 m.', '[data-k=lt]', 'dis'); if (fuera(mi, 0, 2)) P('El sobrante mínimo es ' + f2(mi) + ' m. Lo usual es de 0.5 a 1 m.', '[data-k=min]', 'dis');
    (z.ran || []).forEach(function (r, i) { var a = n(r.a), b = n(r.b); if (a !== null && b !== null && b <= a) P('El tramo ranurado ' + (i + 1) + ' termina antes de empezar.', '[data-rb="' + i + '"]', 'dis'); else if (b !== null && f !== null && b > f) P('El ranurado llega a ' + f2(b) + ' m, más abajo que el fondo.', '[data-rb="' + i + '"]', 'dis'); });
    w.slice(0, 4).forEach(function (t) { P('El tubo ' + t.n + ' mide ' + t.L.toFixed(3) + ' m, distinto a los demás.', 'tr[data-i="' + t.i + '"]', 'med'); }); if (w.length > 4) P('Hay ' + (w.length - 4) + ' tubos más con una medida distinta.', '#tb', 'med');
    if (c.F.length && c.sobra < 0) P('Faltan ' + f2(-c.sobra) + ' m de tubería para llegar al terreno.', '#res', 'dis'); else if (c.F.length && c.nom && c.sobra > c.nom + (mi || 0) + .01) P('Sobran ' + f2(c.sobra) + ' m sobre el terreno: más de un tubo.', '#res', 'dis');
    return R.concat(hondo(f, x.prof, '[data-k=fondo]', 'dis', 'El fondo'));
  };

  /* ---------- la barra y la hoja ---------- */
  var O = null, B = null, fir = '', cola = 0, libre = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4L2.5 20h19zM12 10v4.5M12 17.3v.2"/></svg>';
  function raros(sale) { try { return ((sale && O.antes) || O.raros)() || []; } catch (e) { return []; } }
  function pinta() {
    cola = 0; if (!O || !B) return; var r = null, L = [], on = true; try { on = O.en ? O.en() : true; r = on ? O.res() : null; } catch (e) { on = false; } if (on) L = raros(); on = !!r && (on === 'solo' ? L.length > 0 : !!on);
    B.hidden = !on; document.body.classList.toggle('con-res', on); if (!on) { fir = ''; return; }
    var h = '<button type="button" class="rb-v" data-rbv><small>' + esc(r.k) + '</small><b>' + esc(r.v) + '</b></button>' + (L.length ? '<button type="button" class="rb-a" data-rba aria-label="' + (L.length === 1 ? 'Hay 1 valor por revisar' : 'Hay ' + L.length + ' valores por revisar') + '">' + AL + L.length + '</button>' : ''); if (h !== fir) { B.innerHTML = h; fir = h; }
  }
  function pide() { if (!cola) cola = setTimeout(pinta, 180); }
  // el teclado del celular tapa lo que está pegado abajo: la barra sube hasta quedar sobre él
  function sube() { if (!B || !G.visualViewport) return; var v = G.visualViewport, k = Math.round(G.innerHeight - v.height - v.offsetTop); var on = k > 80 && v.scale < 1.05; B.style.marginBottom = on ? k + 'px' : ''; B.classList.toggle('sobre', on); }
  function hoja(L, seguir, txt) {
    var h = '<div class="rv"><p>Pueden estar bien. Toca uno para ir a su casilla.</p><div class="rv-l">' + L.map(function (r, i) { return '<button type="button" data-rv="' + i + '"><span>' + esc(r[0]) + '</span><i>›</i></button>'; }).join('') + '</div>' + (seguir ? '<button type="button" class="btn pri" data-rvs>' + esc(txt) + '</button>' : '') + '</div>';
    var v = G.campoHoja(L.length === 1 ? 'Revisa 1 valor' : 'Revisa ' + L.length + ' valores', h); v.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-rv],[data-rvs]'); if (!b) return; ev.stopPropagation(); G.campoCerrarHoja(true); if ('rvs' in b.dataset) { seguir(); return; } var r = L[+b.dataset.rv]; if (O.ir) O.ir(r); else if (r[1]) G.Falta.ir(r[1], r[2]); else if (G.irFalta) G.irFalta(r[2]); pide(); });
  }
  G.Revisar = {
    marca: function (q) { var e = q && document.querySelector(q); if (!e) return; for (var d = e.closest('details:not([open])'); d; d = d.parentElement.closest('details:not([open])')) d.open = true; if (e.matches('input,select,textarea')) e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); e.classList.remove('marcada'); void e.offsetWidth; e.classList.add('marcada'); setTimeout(function () { e.classList.remove('marcada'); }, 2400); },
    faltan: function (F) { return F.length ? [['Falta: ' + F.map(function (x) { return x.t; }).join(', ') + '.', F[0].q, F[0].p]] : []; }, cuenta: function (k) { return k === 1 ? 'Falta 1 dato' : 'Faltan ' + k + ' datos'; },
    C: C, n: n, hondo: hondo, futura: futura, dura: dura, pinta: pinta, hoja: hoja,
    // o = {res() → {k, v} o null, raros() → lista, antes() → lista para descargar, sale: botones que sacan datos, ver(), en(), ir(r)}
    pagina: function (o) {
      O = o; B = document.createElement('div'); B.id = 'resB'; B.className = 'resB'; B.hidden = true; document.body.appendChild(B);
      ['input', 'change', 'click', 'transitionend'].forEach(function (e) { document.addEventListener(e, pide); }); G.addEventListener('pageshow', pide); if (G.visualViewport) ['resize', 'scroll'].forEach(function (e) { G.visualViewport.addEventListener(e, sube); });
      B.addEventListener('click', function (ev) { if (ev.target.closest('[data-rba]')) hoja(raros()); else if (ev.target.closest('[data-rbv]')) O.ver(); });
      // antes de descargar, copiar o imprimir
      if (o.sale) document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest(o.sale); if (!b || b.disabled) return; if (libre === b) { libre = null; return; } var L = raros(true); if (!L.length || !G.campoHoja) return; ev.preventDefault(); ev.stopImmediatePropagation();
        hoja(L, function () { libre = b.isConnected ? b : document.querySelector(o.sale); libre.click(); libre = null; }, /copiar/i.test(b.textContent) ? 'Copiar igual' : /imprimir/i.test(b.textContent) ? 'Imprimir igual' : 'Descargar igual'); }, true);
      pide(); setTimeout(pide, 600);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
