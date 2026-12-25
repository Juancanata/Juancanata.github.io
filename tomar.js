/* Toma de lecturas a pantalla completa (Lugeon, Lefranc CHT y FHT): cronómetro, dibujo del equipo, teclado propio,
   aviso de datos raros, omitir un minuto, minutos de más y «Cómo va» sin cerrar el ensayo.
   La hora de inicio se guarda en el teléfono: si se bloquea o recargas, el tiempo sigue bien. */
(function () {
  'use strict';
  var KC = 'crono_ensayo', ctx = null, wake = null, NAR = '#ED6631';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function est() { try { return JSON.parse(localStorage.getItem(KC)); } catch (e) { return null; } }
  function mudo() { return localStorage.getItem('crono_sin_sonido') === '1'; }
  function oir() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} }
  function sonar(fuerte) {
    try { if (navigator.vibrate) navigator.vibrate(fuerte ? [250, 120, 250] : 80); } catch (e) {}
    if (mudo() || !ctx) return;
    try { if (ctx.state === 'suspended') ctx.resume(); (fuerte ? [0, 0.28] : [0]).forEach(function (d) { var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d; o.frequency.value = fuerte ? 1180 : 760; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerte ? 0.5 : 0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.25); }); } catch (e) {}
  }
  function despertar(on) { try { if (!on) { if (wake) wake.release(); wake = null; return; } if (navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }, function () {}); } catch (e) {} }
  function reloj(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); }

  /* ---------- cuentas ----------
     V = [{t: minuto, v: lectura o null}] */
  function caudales(V) { var a = null, o = []; V.forEach(function (x, i) { if (x.v === null) return; if (a) o.push({ i: i, t: x.t, q: (x.v - a.v) * 1000 / Math.max(.01, x.t - a.t) }); a = x; }); return o; }
  function mediana(C) { var q = C.map(function (x) { return x.q; }).sort(function (a, b) { return a - b; }); return q.length ? q[Math.floor((q.length - 1) / 2)] : null; }
  function ultima(V, hasta) { for (var i = Math.min(V.length, hasta == null ? V.length : hasta) - 1; i >= 0; i--) if (V[i].v !== null) return { t: V[i].t, v: V[i].v, i: i }; return null; }
  /* Estabilidad con las 3 últimas. ISO 22282-3 pide que el caudal varíe menos de 5 % por minuto (10 % entre las 3) o parar a los 30 minutos,
     y que el caudalímetro distinga 0.5 L/min cuando entran unos 10 L/min: con poca agua esa es la tolerancia.
     n 'ok' = cumple · 'casi' = hasta 20 %, la misma tolerancia con que se comparan las UL · 'no' = sigue cambiando */
  function estable(C) { var L = C.slice(-3).map(function (x) { return x.q; }); if (L.length < 3) return { ok: false, pocos: true, n: 'no', pr: L.length ? L.reduce(function (a, b) { return a + b; }, 0) / L.length : null }; var p = (L[0] + L[1] + L[2]) / 3, r = Math.max.apply(null, L) - Math.min.apply(null, L), m = Math.abs(p), n = r <= Math.max(.1 * m, .5) + 1e-6 ? 'ok' : r <= .2 * m + 1e-6 ? 'casi' : 'no'; return { ok: n === 'ok', n: n, pr: p, r: r, pc: m > 0 ? Math.round(r / m * 100) : 0 }; }
  /* Aviso antes de guardar. k 'mal' = parece un número mal escrito; 'cam' = puede ser un cambio real */
  function mira(modo, V, i, v, o) {
    o = o || {}; var u = ultima(V, i), m2 = function (x) { return x.toFixed(2) + ' m'; }, f = function (x) { return x.toFixed(1) + ' L/min'; }, T = 'Minuto ', dc = function (x) { return String(+x.toFixed(4)); };
    if (modo === 'nivel') {
      if (o.tope != null && v > o.tope) return { k: 'mal', t: 'Está más abajo que el fondo', x: 'El nivel va en metros, desde el tope del tubo.', c1: 'Fondo del ensayo', v1: m2(o.tope), c2: 'Escribiste', v2: m2(v) };
      if (o.lim != null && v >= o.lim - .005) return { k: 'cam', t: 'Ya no queda carga de agua', x: 'El nivel llegó a donde el formato toma carga cero, y con esta lectura no puede calcular la K. Si la leíste bien, omítela y termina el ensayo.', c1: 'Carga cero en', v1: m2(o.lim), c2: 'Escribiste', v2: m2(v) };
      if (!u) return null;
      if (v < u.v - .03) return { k: 'mal', t: 'El agua no puede subir', x: 'En carga variable el nivel solo baja. Revisa el número o si alguien echó agua.', c1: T + u.t, v1: m2(u.v), c2: T + V[i].t, v2: m2(v) };
      var a = ultima(V, u.i); if (a && a.v < u.v) { var es = u.v + (u.v - a.v) / (u.t - a.t) * (V[i].t - u.t); if (v - u.v > 3 * (es - u.v) + .1) return { k: 'mal', t: 'Bajó demasiado rápido', x: 'Puede ser un dígito cambiado. Si es real, revisa si hay fuga en el tubo.', c1: 'Se esperaba cerca de', v1: m2(es), c2: 'Escribiste', v2: m2(v) }; }
      return null;
    }
    if (!u) { var p = n(o.previa); if (p === null) return null;
      if (v < p - 1e-9) return { k: 'mal', t: 'Es menor que la última lectura', x: 'El caudalímetro solo sube. Revisa si cambiaste un dígito.', c1: 'Última de la etapa anterior', v1: dc(p), c2: 'Lectura inicial', v2: dc(v) };
      if (v > p + 1) return { k: 'mal', t: 'Subió más de 1 m³ entre etapas', x: 'Revisa si cambiaste un dígito.', c1: 'Última de la etapa anterior', v1: dc(p), c2: 'Lectura inicial', v2: dc(v) }; return null; }
    var C = caudales(V.slice(0, i)), m = mediana(C), q = (v - u.v) * 1000 / Math.max(.01, V[i].t - u.t);
    if (v < u.v - 1e-9) return { k: 'mal', t: 'Es menor que la anterior', x: 'El caudalímetro solo sube. Revisa si cambiaste un dígito.', c1: T + u.t, v1: dc(u.v), c2: T + V[i].t, v2: dc(v) };
    if (q > 500 || (C.length >= 3 && q > 4 * m && q - m > 20)) return { k: 'mal', t: 'Ese caudal no parece real', x: 'Puede ser un dígito cambiado o el punto decimal.', c1: m === null ? T + u.t : 'Venías en', v1: m === null ? dc(u.v) : f(m), c2: 'Ahora da', v2: f(q) };
    if (C.length >= 3 && Math.abs(q - m) > Math.max(.4 * m, 1.5)) return { k: 'cam', t: 'El caudal cambió de golpe', x: o.pista || 'Si lo leíste bien, mira si hay fuga por el anular, si cambió la presión o si se abrió una fractura.', c1: 'Venías en', v1: f(m), c2: 'Ahora da', v2: f(q) };
    return null;
  }
  // caudal de cada fila cuando falta alguna en medio: se reparte entre los minutos que pasaron. → [{i, de, a, g}] filas que usan promedio
  // minuto sin lectura entre dos lecturas: al formato va el valor intermedio (no acepta celdas vacías en medio y sus fórmulas no se tocan)
  function llena(L) { var R = L.map(n), f = []; huecos(L).forEach(function (x) { if (x.i === x.a) return; R[x.i] = Math.round((n(L[x.de]) + (n(L[x.a]) - n(L[x.de])) * (x.i - x.de) / x.g) * 1e6) / 1e6; f.push(x.i); }); return { v: R, f: f }; }
  // esos valores siempre quedan dichos en los comentarios, aunque se haya borrado la frase
  function conNota(no, filas, t) { if (!t || no.some(function (x) { return /valor intermedio/.test(x || ''); })) return no; no = no.slice(); if (no.length < filas) no.push(t); else no[filas - 1] = (no[filas - 1] ? no[filas - 1] + ' ' : '') + t; return no; }
  function huecos(L) { var a = -1, o = []; L.forEach(function (x, i) { if (n(x) === null) return; if (a >= 0 && i - a > 1) for (var k = a + 1; k <= i; k++) o.push({ i: k, de: a, a: i, g: i - a }); a = i; }); return o; }

  /* ---------- gráficos ---------- */
  function grafico(C, N, E) { // caudal por minuto
    if (!C.length) return ''; var mx = Math.max.apply(null, C.map(function (c) { return c.q; }).concat([.5])) * 1.18, X = function (t) { return 40 + t * 290 / Math.max(1, N); }, Y = function (q) { return 112 - Math.max(0, q) * 98 / mx; }, pz = mx > 20 ? 0 : 1, h = '';
    [0, mx / 2, mx].forEach(function (v, k) { var y = k ? Y(v) : 112; h += '<path d="M40 ' + y.toFixed(1) + 'H330" stroke="var(--line)" stroke-width="1.5"/><text x="34" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + v.toFixed(pz) + '</text>'; });
    if (E && E.pr !== null && !E.pocos) h += '<path d="M40 ' + Y(E.pr * 1.05).toFixed(1) + 'H330V' + Y(E.pr * .95).toFixed(1) + 'H40z" fill="' + (E.n !== 'no' ? 'var(--ok)' : 'var(--warn)') + '" opacity=".2"/>';
    h += '<path d="' + C.map(function (c, k) { return (k ? 'L' : 'M') + X(c.t).toFixed(1) + ' ' + Y(c.q).toFixed(1); }).join('') + '" fill="none" stroke="var(--fg)" stroke-width="2.6" stroke-linejoin="round"/>' + C.map(function (c) { return '<circle cx="' + X(c.t).toFixed(1) + '" cy="' + Y(c.q).toFixed(1) + '" r="5" fill="' + NAR + '" stroke="var(--card)" stroke-width="2"/>'; }).join('');
    var ps = N > 12 ? 5 : 2; for (var t = 0; t <= N; t += ps) h += '<text x="' + X(t).toFixed(1) + '" y="130" text-anchor="middle">' + t + '</text>';
    return '<svg class="tl-g" viewBox="0 0 340 136" role="img" aria-label="Caudal por minuto en litros por minuto">' + h + '</svg>';
  }
  function curva(V, w, al) { // nivel dentro del tubo contra el tiempo
    var L = V.filter(function (x) { return x.v !== null; }); if (!L.length) return ''; var tm = Math.max(5, L[L.length - 1].t * 1.08), mx = Math.max(.2, L[L.length - 1].v * 1.12), X = function (t) { return 5 + t * (w - 14) / tm; }, Y = function (v) { return 8 + Math.max(0, v) * (al - 18) / mx; };
    return '<svg class="tl-g" viewBox="0 0 ' + w + ' ' + al + '" role="img" aria-label="El nivel baja con el tiempo"><path d="M5 3V' + (al - 5) + 'H' + (w - 3) + '" fill="none" stroke="var(--line)" stroke-width="2"/><path d="' + L.map(function (x, k) { return (k ? 'L' : 'M') + X(x.t).toFixed(1) + ' ' + Y(x.v).toFixed(1); }).join('') + '" fill="none" stroke="var(--fg)" stroke-width="2.6" stroke-linejoin="round"/>' + L.map(function (x) { return '<circle cx="' + X(x.t).toFixed(1) + '" cy="' + Y(x.v).toFixed(1) + '" r="4.6" fill="' + NAR + '" stroke="var(--bg)" stroke-width="1.8"/>'; }).join('') + '</svg>';
  }
  function barras(L) { // [{n, v (número o null), tx, on}]
    var mx = Math.max.apply(null, L.map(function (b) { return b.v || 0; }).concat([.01]));
    return '<div class="tl-ul">' + L.map(function (b) { return '<div><b>' + (b.v === null ? '' : esc(b.tx)) + '</b><i class="' + (b.v === null ? 'va' : b.on ? 'on' : '') + '" style="height:' + (b.v === null ? 34 : Math.max(4, Math.round(b.v / mx * 82))) + 'px"></i><span>' + esc(b.n) + '</span></div>'; }).join('') + '</div>';
  }

  /* ---------- dibujos ---------- */
  var MALLA = ''; (function () { var c = function (x, s) { var a = [x, 26], b = [x + s * 180, 206], cl = function (p, q) { var X = p[0], Y = p[1]; if (X < 16) { Y += (16 - X) * (q[1] - Y) / (q[0] - X); X = 16; } else if (X > 374) { Y += (374 - X) * (q[1] - Y) / (q[0] - X); X = 374; } return Math.round(X) + ' ' + Math.round(Y); }; if (Math.max(a[0], b[0]) <= 16 || Math.min(a[0], b[0]) >= 374) return ''; return 'M' + cl(a, b) + 'L' + cl(b, a); }; for (var x = -154; x < 374; x += 26) MALLA += c(x, 1); for (x = 26; x < 560; x += 26) MALLA += c(x, -1); })();
  function pt(a, r) { var g = a * Math.PI / 180; return (318 + r * Math.cos(g)).toFixed(1) + ' ' + (112 + r * Math.sin(g)).toFixed(1); }
  function cuadro(psi) {
    var g = ''; if (psi !== undefined) { var mx = psi > 240 ? Math.ceil(psi * 1.3 / 100) * 100 : 300, an = psi == null ? 135 : 135 + 270 * Math.min(1, psi / mx), ti = ''; for (var a = 135; a <= 406; a += 27) ti += 'M' + pt(a, 31) + 'L' + pt(a, 37);
      g = '<path d="M318 150v-12" stroke="var(--tlA)" stroke-width="9"/><circle cx="318" cy="112" r="43" fill="#FBFAF8" stroke="var(--tlN)" stroke-width="6"/><path d="' + ti + '" stroke="#2B2724" stroke-width="2.4"/>' + (psi == null ? '' : '<path d="M' + pt(an - 12, 34) + 'A34 34 0 0 1 ' + pt(an + 12, 34) + '" fill="none" stroke="#1E6B34" stroke-width="7"/>') + '<path d="M318 112L' + pt(an, 28) + '" stroke="' + NAR + '" stroke-width="4" stroke-linecap="round"/><circle cx="318" cy="112" r="5" fill="#2B2724"/><text x="318" y="132" text-anchor="middle" font-size="13" font-weight="700" fill="#000">' + (psi == null ? 'psi' : psi + ' psi') + '</text>'; }
    return '<svg viewBox="4 10 382 238" role="img" aria-label="Cuadro de ensayo con el caudalímetro' + (psi ? ' y el manómetro en ' + psi + ' psi' : '') + '"><path d="M30 206v40M360 206v40M62 206v30M328 206v30" stroke="var(--tlA)" stroke-width="10"/><path d="M16 26h358v180H16z" fill="var(--tlP)"/><path d="M16 66h358M16 184h358" stroke="var(--tlA)" stroke-width="7"/><path d="' + MALLA + '" stroke="#F2B90C" stroke-width="2" opacity=".5"/>' +
      '<path d="M58 206V158H354" fill="none" stroke="var(--tlA)" stroke-width="14" stroke-linejoin="round"/><path d="M78 158v-20" stroke="var(--tlA)" stroke-width="8"/><path d="M50 134h56" stroke="var(--tlN)" stroke-width="10" stroke-linecap="round"/><path d="M50 134h56" stroke="var(--tlA)" stroke-width="3" stroke-linecap="round"/><path d="M120 154l28-13" stroke="var(--tlN)" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M156 140h96a14 14 0 0 1 14 14v16a14 14 0 0 1-14 14h-96a14 14 0 0 1-14-14v-16a14 14 0 0 1 14-14z" fill="#2F6FB0"/><circle cx="204" cy="116" r="61" fill="#D9A441"/><circle cx="204" cy="116" r="53" fill="#FBFAF8"/><g class="tl-rueda"><path d="M204 134l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3z" fill="' + NAR + '"/></g>' +
      '<text x="204" y="93" text-anchor="middle" font-size="13" font-weight="500" fill="#000">m³</text><text x="204" y="123" text-anchor="middle" font-size="23" font-weight="700" fill="#000" id="tlNum"></text>' + g +
      '<g id="tlU" class="tl-bd"></g><path d="M16 26h358v180H16z" fill="none" stroke="#F2B90C" stroke-width="9" stroke-linejoin="round"/><path d="M8 14h374v14H8z" fill="#F2B90C"/></svg>';
  }
  // pizarra con las 3 últimas lecturas, a la izquierda del caudalímetro
  function pizarra(L) {
    if (!L.length) return ''; return '<rect x="23" y="33" width="115" height="' + (26 + L.length * 20) + '" rx="7" fill="#FBFAF8" stroke="var(--tlN)" stroke-width="2.5"/><g font-size="11.5" font-weight="500" fill="#55504B"><text x="30" y="48">min</text><text x="103" y="48" text-anchor="end">m³</text><text x="133" y="48" text-anchor="end">q</text></g>' +
      L.map(function (x, k) { var y = 66 + k * 20; return '<text x="30" y="' + y + '" font-size="13" font-weight="500" fill="#55504B">' + x.t + '</text><text x="103" y="' + y + '" text-anchor="end" font-size="14" font-weight="' + (x.v === null ? 500 : 700) + '" fill="#000">' + (x.v === null ? 'omitida' : x.v) + '</text>' + (x.q === null ? '' : '<text x="133" y="' + y + '" text-anchor="end" font-size="13" font-weight="700" fill="#B84A1B">' + x.q + '</text>'); }).join('');
  }
  function tubo(o) { // o = {de: texto del inicio del tramo}
    return '<svg viewBox="0 0 176 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Tubo con el nivel de agua bajando"><defs><clipPath id="tlC"><path d="M64 14h48v376H64z"/></clipPath></defs><path d="M0 40h176v360H0z" fill="var(--tlR)"/><path d="M0 130l58-30M118 92l58 30M0 262l58-26M118 300l58-28M20 40l24 80M150 160l-24 90" fill="none" stroke="var(--tlG)" stroke-width="2.4"/>' +
      '<path d="M60 300h56v90H60z" fill="var(--tlH)"/><path d="M64 14h48v376H64z" fill="var(--tlH)"/><g clip-path="url(#tlC)"><path class="tl-ag" d="M64 0h48v420H64z" fill="#7DB3E8"/></g><path d="M62 14v286M114 14v286" stroke="var(--tlA)" stroke-width="6"/><path d="M54 14h68" stroke="var(--tlA)" stroke-width="8"/><path d="M60 300v90h56v-90" fill="none" stroke="var(--tlA)" stroke-width="2.5" stroke-dasharray="5 6"/>' +
      '<g class="tl-ch" fill="none" stroke="#7DB3E8" stroke-width="7" stroke-linecap="round" stroke-dasharray="10 8"><path d="M56 322h-32M56 348h-32M56 374h-32M120 322h32M120 348h32M120 374h32"/></g><g class="tl-ag"><path d="M114 0h50" stroke="' + NAR + '" stroke-width="3"/><path d="M88 0V-420" stroke="var(--fg)" stroke-width="2"/><path d="M83-8h10v18H83z" fill="var(--fg)"/></g>' +
      (o.de ? '<path d="M2 288h54v24H2z" fill="var(--card)"/><text x="29" y="305" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--fg)">' + esc(o.de) + '</text>' : '') + '</svg>';
  }

  /* ---------- pantalla ----------
     o = {el, modo() 'caudal'|'nivel', clave(), nombre(), cab() → {t, s}, pasos() → [{n, p, e:'on'|'ok'|''}], tiempos(), valor(i) texto en la unidad que se ve, omitida(i),
          poner(i, texto, aceptada), omitir(i), hora(i, ms), previa(), tope(), psi() (undefined = sin manómetro), de() texto, pista(),
          va() → {x, h, b:[{n, f}]} o promesa, fin(E) → {sig:{n, f}, mas: función o null, x}} */
  window.Crono = function (o) {
    o.previa = o.previa || function () { return null; };
    var el = o.el, avis = {}, tmr = null, D = null, S = { x: '', pre: null, h: null }, K = '';
    var fem = function (t) { return /^E\d/.test(o.nombre()) ? t : t.replace(/a$/, 'o'); }; // «E3 lista», «FHT-1 listo»
    var q$ = function (s) { return D.querySelector(s); }, cau = function () { return o.modo() !== 'nivel'; };
    function mio() { var e = est(); return e && e.k === o.clave() ? e : null; }
    function V() { return o.tiempos().map(function (t, i) { return { t: t, v: n(o.valor(i)), om: !!o.omitida(i) }; }); }
    function prox(W) { W = W || V(); for (var i = 0; i < W.length; i++) if (W[i].v === null && !W[i].om) return i; return -1; }
    function arranca() { var W = V(), i = prox(W), u = ultima(W, i < 0 ? W.length : i), m = i > 0 ? W[i - 1].t : u ? u.t : 0; avis = {}; localStorage.setItem(KC, JSON.stringify({ k: o.clave(), n: o.nombre(), t0: Date.now() - m * 60000 })); }
    function para() { localStorage.removeItem(KC); despertar(false); }
    // pausa: el tiempo se congela y al seguir continúa desde el mismo segundo
    function pausa() { var e = mio(); if (!e || e.p) return; e.p = Date.now(); localStorage.setItem(KC, JSON.stringify(e)); despertar(false); }
    function sigue() { var e = mio(); if (!e || !e.p) return; var d = Date.now() - e.p; e.t0 += d; delete e.p; localStorage.setItem(KC, JSON.stringify(e)); var W = V(), i = prox(W); if (o.pausa) o.pausa(i < 0 ? W.length - 1 : i, d); }
    function seg(e) { return ((e.p || Date.now()) - e.t0) / 1000; }

    /* número que se está escribiendo: los dígitos que se repiten ya vienen puestos */
    function dec() { var d = 0; o.tiempos().forEach(function (t, i) { var s = String(o.valor(i) == null ? '' : o.valor(i)).split(/[.,]/)[1]; if (s) d = Math.max(d, s.trim().length); }); var p = String(o.previa() || '').split(/[.,]/)[1]; if (p) d = Math.max(d, p.length); return cau() ? (d ? Math.max(3, Math.min(5, d)) : 4) : Math.max(2, Math.min(3, d)); }
    function prefijo(W, i) { if (!cau()) return ''; var u = ultima(W, i), p = u ? u.v : n(o.previa()); if (p === null) return ''; var d = dec(), m = u ? mediana(caudales(W.slice(0, i))) : null, up = u ? (m === null ? 100 : 2.2 * Math.max(0, m) + .8) * (W[i].t - u.t) / 1000 : .05, a = p.toFixed(d), b = (p + up).toFixed(d), k = 0; while (k < a.length && a[k] === b[k]) k++; return a.length === b.length ? a.slice(0, k) : ''; }
    function num() { var W = V(), i = prox(W), pre = i < 0 ? '' : S.pre !== null ? S.pre : prefijo(W, i), tx = pre + S.x, v = n(tx), d = dec(), u = i < 0 ? null : ultima(W, i), hay = (tx.split('.')[1] || '').length, libre = i === 0 && n(o.previa()) === null;
      return { W: W, i: i, pre: pre, tx: tx, v: v, d: d, u: u, ok: v !== null && (libre ? true : hay >= d || (!cau() && hay >= 2)), fal: tx.indexOf('.') < 0 ? (tx ? '' : '–') + '.' + '––––––'.slice(0, d) : '––––––'.slice(0, Math.max(0, d - hay)) }; }

    function crear() {
      D = document.createElement('div'); D.className = 'tl' + (cau() ? '' : ' niv'); D.setAttribute('role', 'dialog'); D.setAttribute('aria-modal', 'true'); D.setAttribute('aria-label', 'Tomar lecturas');
      var tec = [['1', '1'], ['2', '2'], ['3', '3'], ['bo', '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/></svg>', 'Borrar'], ['4', '4'], ['5', '5'], ['6', '6'], ['om', 'Omitir', 'Omitir esta lectura'], ['7', '7'], ['8', '8'], ['9', '9'], ['va', 'Cómo va', 'Ver cómo va el ensayo'], ['.', '.'], ['0', '0'], ['an', '']];
      var r = '<div class="tl-r"><span id="tlP"></span><b id="tlF"></b><button type="button" data-tl="pa" id="tlPa"></button><i><u id="tlB"></u></i></div>';
      D.innerHTML = '<header class="tl-h"><button type="button" data-tl="cierra" aria-label="Cerrar y volver a la tabla">' + Ic('cerrar', 24) + '</button><div><b id="tlT"></b><small id="tlS"></small></div><button type="button" data-tl="son" id="tlSon"></button></header><div class="tl-c"><div class="tl-1"><div class="tl-e" id="tlE"></div><div class="tl-v" id="tlV"></div>' + (cau() ? r : '') + '</div><div class="tl-2">' + (cau() ? '<div class="tl-u" id="tlU2"></div>' : '') + '<div class="tl-n"><div id="tlN" aria-live="off"></div><div id="tlQ" role="status"></div></div>' + (cau() ? '<div class="tl-m" id="tlM"></div>' : '') + '<div class="tl-k">' + tec.map(function (k) { return '<button type="button" data-tl="' + k[0] + '" class="k' + (/^[\d.]$/.test(k[0]) ? '' : ' ' + k[0]) + '"' + (k[2] ? ' aria-label="' + k[2] + '"' : '') + '>' + k[1] + '</button>'; }).join('') + '</div></div></div><div class="tl-z" id="tlZ" hidden></div>';
      if (!cau()) { q$('#tlV').innerHTML = '<div class="tl-tb">' + tubo({ de: o.de() }) + '</div><div class="tl-d">' + r + '<div id="tlG"></div><table><thead><tr><th>min</th><th>nivel, m</th><th>bajó</th></tr></thead><tbody id="tlL"></tbody></table></div>'; }
      document.body.appendChild(D); D.addEventListener('click', clic);
    }
    function abrir() {
      if (D) return; oir(); S = { x: '', pre: null, h: null }; crear(); document.documentElement.classList.add('tl-on'); try { history.scrollRestoration = 'manual'; } catch (e) {} if (!(history.state && history.state.tl)) history.pushState({ tl: 1 }, '');
      document.addEventListener('keydown', tecla); if (prox() < 0) S.h = 'fin'; ver(); var b = q$('[data-tl="an"]'); if (b) b.focus({ preventScroll: true });
    }
    function cerrar(deAtras) { if (!D) return; D.remove(); D = null; document.documentElement.classList.remove('tl-on'); document.removeEventListener('keydown', tecla); if (prox() < 0 && mio()) para(); if (!deAtras && history.state && history.state.tl) history.back(); ficha(); }
    window.addEventListener('popstate', function () { if (D) cerrar(true); });

    // las 3 últimas filas ya anotadas u omitidas, con su caudal
    function W3(W) { var o1 = [], C = caudales(W); W.forEach(function (x, i) { if (x.v === null && !x.om) return; var c = C.filter(function (y) { return y.i === i; })[0], raw = String(o.valor(i)).replace(',', '.'); o1.push({ t: x.t, v: x.v === null ? null : raw, q: c ? c.q.toFixed(c.q >= 100 ? 0 : 1) : null }); }); return o1.slice(-3); }
    function ver() { // todo lo que cambia
      if (!D) return; var N = num(), i = N.i, e = mio(), c = o.cab(), C = cau() ? caudales(N.W) : [], P = o.pasos ? o.pasos() : [], a = N.ok && i >= 0 ? mira(o.modo(), N.W, i, N.v, { previa: o.previa(), tope: o.tope ? o.tope() : null, lim: o.lim ? o.lim() : null, pista: o.pista ? o.pista() : '' }) : null;
      q$('#tlT').textContent = c.t; q$('#tlS').textContent = c.s; q$('#tlSon').innerHTML = Ic(mudo() ? 'silencio' : 'campana', 24); q$('#tlSon').setAttribute('aria-label', mudo() ? 'Sonido apagado. Encender' : 'Sonido encendido. Apagar');
      q$('#tlE').hidden = !P.length; q$('#tlE').innerHTML = P.map(function (p) { return '<div class="' + p.e + '">' + esc(p.n) + '<small>' + esc(p.p) + '</small></div>'; }).join('');
      if (cau()) { var ps = o.psi(), cl = ps === undefined ? 'x' : String(ps); if (K !== cl || !q$('#tlNum')) { q$('#tlV').innerHTML = cuadro(ps); K = cl; } var m = mediana(C), T = N.tx || (N.u ? N.u.v.toFixed(N.d) : ''); q$('#tlNum').innerHTML = esc(N.pre) + '<tspan fill="#B84A1B">' + esc(S.x) + '</tspan>' + (N.tx ? '' : '–'); var U = W3(N.W); q$('#tlU').innerHTML = pizarra(U); q$('#tlU2').innerHTML = U.map(function (x) { return '<div>Min ' + x.t + ' · ' + (x.v === null ? 'omitida' : x.v) + '<b>' + (x.q === null ? '—' : x.q + ' L/min') + '</b></div>'; }).join('');
        q$('.tl-rueda').style.animation = e && !e.p && i >= 0 ? 'gira ' + (6 / Math.max(1, Math.min(12, (m === null ? 4 : m) / 2))).toFixed(1) + 's linear infinite' : 'none';
        var W = N.W, d0 = Math.max(0, Math.min(W.length - 11, (i < 0 ? W.length : i) - 9)); q$('#tlM').innerHTML = W.slice(d0, d0 + 11).map(function (x, k) { k += d0; return '<span class="' + (x.v !== null ? 'ok' : x.om ? 'om' : k === i ? 'on' : '') + '">' + x.t + '</span>'; }).join(''); }
      else { var L = N.W.filter(function (x) { return x.v !== null; }), u = L[L.length - 1], tp = o.tope ? o.tope() : null, y = u ? 14 + Math.max(0, Math.min(1, u.v / Math.max(1, Math.min(tp || 6, 6)))) * 270 : 14; D.querySelectorAll('.tl-ag').forEach(function (g) { g.style.transform = 'translateY(' + y.toFixed(0) + 'px)'; });
        q$('#tlG').innerHTML = curva(N.W, 188, 104); q$('#tlL').innerHTML = N.W.map(function (x, k) { if (x.v === null && !x.om) return ''; var p = ultima(N.W, k); return '<tr><td>' + x.t + '</td><td>' + (x.v === null ? 'omitida' : x.v.toFixed(2)) + '</td><td>' + (x.v === null || !p ? '' : (x.v - p.v).toFixed(2)) + '</td></tr>'; }).filter(Boolean).slice(-4).reverse().join(''); }
      q$('#tlN').innerHTML = '<span>' + esc(N.pre) + '</span><b>' + esc(S.x) + '</b><em>' + (i < 0 ? '' : N.fal) + '</em><small>' + (cau() ? 'm³' : 'm') + '</small>'; q$('#tlN').classList.toggle('lar', (N.tx + N.fal).length > 7);
      var Q = q$('#tlQ'), t1 = '', t2 = ''; Q.className = a ? 'ra' : N.ok ? 'bi' : '';
      if (i < 0) { t1 = fem('Completa'); t2 = ''; Q.className = 'bi'; } else if (cau()) { if (i === 0) { t1 = N.ok ? 'Inicial' : '— m³'; t2 = a ? 'revisa este dato' : N.ok ? 'lista para iniciar' : 'lectura inicial'; } else { t1 = N.ok ? ((N.v - N.u.v) * 1000 / (N.W[i].t - N.u.t)).toFixed(1) + ' L/min' : '— L/min'; t2 = a ? 'revisa este dato' : N.ok ? (C.length ? 'parecido al resto' : 'primer minuto') : 'faltan dígitos'; } }
      else { t1 = N.ok ? (a ? 'Revisa' : N.u ? 'bajó ' + (N.v - N.u.v).toFixed(2) : 'Inicial') : '— m'; t2 = N.ok ? (a ? 'este dato' : N.u ? 'sigue la curva' : '') : 'nivel con la sonda'; }
      Q.innerHTML = '<b>' + t1 + '</b>' + t2;
      var A = q$('[data-tl="an"]'); var B2 = q$('#tlPa'); B2.hidden = !e || i < 0; B2.innerHTML = e && e.p ? Ic('iniciar', 20) : Ic('pausa', 18); B2.setAttribute('aria-label', e && e.p ? 'Seguir' : 'Pausar el tiempo'); B2.classList.toggle('on', !!(e && e.p)); D.classList.toggle('pau', !!(e && e.p));
      A.textContent = i < 0 ? 'Ver opciones' : e && e.p ? 'Seguir' : !e ? (i === 0 || (i === 1 && !cau()) ? 'Iniciar' : 'Seguir') : 'Anotar min ' + N.W[i].t; A.classList.toggle('on', i < 0 || (!e && i > 0) || !!(e && e.p) || N.ok);
      q$('[data-tl="om"]').disabled = i <= 0; var pu = q$('[data-tl="."]'), ig = cau() && i >= 0 && N.pre.indexOf('.') >= 0; pu.textContent = ig ? 'Igual' : '.'; pu.classList.toggle('om', ig); pu.setAttribute('aria-label', ig ? 'Igual que la lectura anterior' : 'Punto');
      hoja(a, N); if (e && i >= 0) { andar(); if (!e.p) despertar(true); } tic();
    }
    function boton(b, k) { return '<button type="button" class="btn' + (k ? ' pri' : '') + '" data-h="' + b + '">'; }
    function hoja(a, N) {
      var z = q$('#tlZ'), h = '', B = [], ic = 'alerta', cl = 'av'; if (!S.h) { z.hidden = true; z.innerHTML = ''; return; } var i = N.i;
      if (S.h === 'fin' && i >= 0) { S.h = null; z.hidden = true; return; }
      if (S.h === 'av' && !a) { S.h = null; z.hidden = true; return; }
      if (S.h === 'av') { h = '<div class="tl-cc"><div><small>' + a.c1 + '</small><b>' + a.v1 + '</b></div><div class="ra"><small>' + a.c2 + '</small><b>' + a.v2 + '</b></div></div>'; B = a.k === 'mal' ? [['corrige', 'Corregir'], ['guarda', 'Está bien así, guardar']] : [['guarda', 'Leí bien, guardar'], ['corrige', 'Corregir']]; if (i > 0) B.push(['omite', 'Omitir el minuto ' + N.W[i].t + ' y seguir']); arma(a.t, a.x); }
      else if (S.h === 'va') { ic = 'barras'; cl = ''; arma('Así va el ensayo', 'Calculando…'); Promise.resolve(o.va(cau() ? estable(caudales(N.W)) : null)).then(function (r) { if (!D || S.h !== 'va') return; S.r = r; B = [['sigue', i < 0 ? 'Volver' : 'Seguir tomando lecturas']].concat((r.b || []).map(function (b, k) { return ['va' + k, b.n]; })); h = r.h || ''; arma('Así va el ensayo', r.x); }); }
      else { var E = cau() ? estable(caudales(N.W)) : null, F = S.r = o.fin(E), um = N.W[N.W.length - 1].t, lim = um >= 30, va = E && E.n === 'no' && F.mas && !lim; ic = E && E.n === 'no' ? 'alerta' : 'ok'; cl = E && E.n === 'no' ? 'av' : 'bi';
        B = [['sig', F.sig.n]]; if (F.mas) B[va ? 'unshift' : 'push'](['mas', 'Tomar 1 minuto más']); B.push(['tabla', 'Revisar la tabla']);
        h = cau() ? '<div class="tl-gc">' + grafico(caudales(N.W), um, E) + '</div>' : '';
        var tx = !E ? '' : E.pocos ? 'Con menos de 3 caudales no se sabe si se estabilizó.' : E.n === 'ok' ? 'Las 3 últimas se parecen: se estabilizó en ' + E.pr.toFixed(1) + ' L/min.' : E.n === 'casi' ? 'Las 3 últimas varían ' + E.pc + ' %. Puedes pasar, o tomar un minuto más para bajar de 10 %.' : 'Las 3 últimas varían ' + E.pc + ' %.' + (lim ? ' Ya van ' + um + ' minutos: la norma ISO 22282-3 permite cerrar aquí.' : F.mas ? ' Conviene tomar más.' : '');
        arma(!E || E.n === 'ok' ? o.nombre() + fem(' lista') : E.pocos ? 'Hay pocas lecturas' : E.n === 'casi' ? 'Casi estable' : 'Todavía no se estabiliza', tx + (F.x ? ' ' + F.x : '')); }
      function arma(t, x) { z.hidden = false; z.innerHTML = '<div class="tl-vl"></div><section class="tl-o"><div class="tl-oc"><div class="ic-c ' + cl + '">' + (ic === 'barras' ? '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/></svg>' : Ic(ic, 32)) + '</div><div><h3>' + esc(t) + '</h3><p>' + esc(String(x).trim()) + '</p></div></div>' + h + '<div class="tl-ob">' + B.map(function (b, k) { return boton(b[0], !k) + esc(b[1]) + '</button>'; }).join('') + '</div></section>'; var f = z.querySelector('.btn'); if (f) f.focus({ preventScroll: true }); }
    }
    function guarda(ac) { var N = num(), i = N.i; o.poner(i, N.tx, ac); if (o.hora) o.hora(i, Date.now()); S = { x: '', pre: null, h: null }; if (mio() && mio().p) sigue(); if (i === 0 || !mio()) arranca(); if (prox() < 0) S.h = 'fin'; ver(); }
    function tiembla() { var x = q$('.tl-n'); x.classList.remove('sacude'); void x.offsetWidth; x.classList.add('sacude'); }
    function clic(ev) {
      var b = ev.target.closest('[data-tl],[data-h]'); if (!b) return; oir(); var t = b.dataset.tl, h = b.dataset.h, N;
      if (h) {
        if (h === 'corrige') { S = { x: '', pre: null, h: null }; ver(); } else if (h === 'guarda') guarda(true); else if (h === 'omite') omite(); else if (h === 'sigue') { S.h = prox() < 0 ? 'fin' : null; ver(); } else if (h === 'tabla') cerrar();
        else if (h === 'mas') { var c = mio(); S.r.mas(); S.h = null; if (!c) arranca(); else avis = {}; ver(); }
        else if (h === 'sig') { var f = S.r.sig.f; para(); S = { x: '', pre: null, h: null }; f(); } else if (h.slice(0, 2) === 'va') { var g = S.r.b[+h.slice(2)].f; para(); S = { x: '', pre: null, h: null }; g(); }
        return;
      }
      if (t === 'cierra') return cerrar(); if (t === 'son') { localStorage.setItem('crono_sin_sonido', mudo() ? '0' : '1'); if (!mudo()) sonar(false); return ver(); } if (t === 'va') { S.h = 'va'; return ver(); }
      N = num(); if (N.i < 0) { S.h = 'fin'; return ver(); }
      if (t === 'bo') { if (S.x) S.x = S.x.slice(0, -1); else S.pre = N.pre.slice(0, -1); return ver(); }
      if (t === 'om') return N.i > 0 && omite();
      if (t === 'pa') { var ep = mio(); if (ep && ep.p) sigue(); else pausa(); return ver(); }
      if (t === 'an' && mio() && mio().p) { sigue(); return ver(); }
      if (t === 'an') { if (!mio() && N.i > 0 && !S.x) { arranca(); return ver(); } if (!N.ok) return tiembla(); if (mira(o.modo(), N.W, N.i, N.v, { previa: o.previa(), tope: o.tope ? o.tope() : null, lim: o.lim ? o.lim() : null, pista: o.pista ? o.pista() : '' })) { S.h = 'av'; return ver(); } return guarda(false); }
      if (t === '.') { if (cau() && N.pre.indexOf('.') >= 0) { var p = N.u ? N.u.v : n(o.previa()); if (p !== null) { var s = p.toFixed(N.d); if (s.indexOf(N.pre) === 0) S.x = s.slice(N.pre.length); else { S.pre = ''; S.x = s; } } return ver(); } if (N.tx.indexOf('.') < 0) S.x += N.tx ? '.' : '0.'; return ver(); }
      if (N.tx.length > 9 || (N.tx.split('.')[1] || '').length >= 5) return tiembla(); S.x += t; ver();
    }
    function omite() { var N = num(); if (N.i <= 0) return; o.omitir(N.i); S = { x: '', pre: null, h: null }; if (!mio()) arranca(); if (prox() < 0) S.h = 'fin'; ver(); }
    function tecla(ev) { if (!D) return; if (ev.key === 'Escape') { if (S.h === 'va') { S.h = null; ver(); } else if (!S.h) cerrar(); return; } if (ev.key === 'Tab') { var F = [].filter.call((S.h ? q$('#tlZ') : D).querySelectorAll('button'), function (b) { return !b.disabled && b.offsetParent; }), k = F.indexOf(document.activeElement); ev.preventDefault(); if (F.length) F[(k + (ev.shiftKey ? F.length - 1 : 1)) % F.length].focus(); return; } if (S.h) return; var t = /^\d$/.test(ev.key) ? ev.key : ev.key === '.' || ev.key === ',' ? '.' : ev.key === 'Backspace' ? 'bo' : ev.key === 'Enter' ? 'an' : ''; if (!t) return; ev.preventDefault(); q$('[data-tl="' + t + '"]').click(); }

    function tic() { // solo el tiempo
      var e = mio(), W = V(), i = prox(W), s = e ? seg(e) : 0, P, F, B; if (D) { P = q$('#tlP'); F = q$('#tlF'); B = q$('#tlB'); } var R = document.getElementById('crR');
      if (i < 0) { if (D) { P.textContent = fem('Terminada'); F.textContent = o.nombre(); F.className = ''; B.style.width = '100%'; } return; }
      if (!e) { if (D) { P.textContent = i === 0 ? 'Lectura inicial, minuto 0' : i === 1 && !cau() ? 'Listo para iniciar' : 'Detenido en el minuto ' + W[i - 1].t; F.textContent = reloj(i ? W[i - 1].t * 60 : 0); F.className = ''; B.style.width = '0'; } return; }
      var d = W[i].t * 60, p = (i ? W[i - 1].t : 0) * 60, f = d - s, tar = !e.p && W[i + 1] && s >= W[i + 1].t * 60 - 3, tx = e.p ? 'En pausa · minuto ' + W[i].t + ' en' : tar ? 'Falta el minuto ' + W[i].t + '. Si no lo leíste, omítelo' : f > 0 ? 'Minuto ' + W[i].t + ' en' : 'Minuto ' + W[i].t;
      if (D) { P.textContent = tx; F.textContent = f > 0 ? reloj(Math.ceil(f)) : 'Ahora'; F.className = e.p ? 'pau' : f > 0 ? '' : 'ya'; B.style.width = Math.max(0, Math.min(100, d > p ? (s - p) / (d - p) * 100 : 100)) + '%'; }
      if (R) R.textContent = tx + (f > 0 ? ' ' + reloj(Math.ceil(f)) : ': ahora');
      if (e.p) return; if (f <= 10 && f > 0 && avis[i] !== 1 && d - p > 20) { avis[i] = 1; sonar(false); } if (f <= 0 && avis[i] !== 2) { avis[i] = 2; if (f > -5) sonar(true); }
    }
    function andar() { if (!tmr) tmr = setInterval(tic, 250); }

    /* ficha en la pestaña Lecturas */
    function ficha() {
      var e = mio(), W = V(), i = prox(W), ot = est(), h; el.style.display = ''; el.classList.toggle('andando', !!(e && i >= 0));
      if (i < 0) h = '<div class="cr-ok">✓ ' + esc(o.nombre()) + fem(' completa') + '</div><button type="button" class="btn pri" data-cr="abre">Ver opciones de ' + esc(o.nombre()) + '</button>';
      else if (e) h = '<div class="cr-h" id="crR" role="timer"></div><button type="button" class="btn pri" data-cr="abre">Volver a tomar lecturas</button><div class="cr-p"><span class="cr-n">' + (e.p ? 'El tiempo está en pausa.' : 'El tiempo sigue corriendo.') + '</span><button type="button" class="cr-s" data-cr="para">Detener</button></div>';
      else h = (ot && ot.k !== o.clave() ? '<div class="cr-m">El cronómetro sigue en ' + esc(ot.n) + '.</div>' : '') + '<button type="button" class="btn pri" data-cr="abre">' + Ic('iniciar', 20) + ' ' + (i <= (cau() ? 0 : 1) ? 'Tomar lecturas' : 'Seguir desde el minuto ' + W[i - 1].t) + '</button><span class="cr-n">Pantalla completa con cronómetro, teclado grande y aviso en cada lectura.</span>';
      el.innerHTML = h; if (e && i >= 0) { andar(); tic(); if (!e.p) despertar(true); } else if (tmr && !D) { clearInterval(tmr); tmr = null; }
    }
    el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-cr]'); if (!b) return; if (b.dataset.cr === 'para') { para(); ficha(); } else abrir(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && mio() && !mio().p) { despertar(true); tic(); } });
    return { pinta: function () { ficha(); ver(); }, parar: function () { if (!D && tmr && !mio()) { clearInterval(tmr); tmr = null; } }, abrir: abrir, cerrar: cerrar, abierta: function () { return !!D; } };
  };
  window.Crono.caudales = caudales; window.Crono.estable = estable; window.Crono.mira = mira; window.Crono.huecos = huecos; window.Crono.llena = llena; window.Crono.conNota = conNota; window.Crono.grafico = grafico; window.Crono.curva = curva; window.Crono.barras = barras; window.Crono.mediana = mediana;
})();
