/* Descarga y recuperación en pozo que fluye, con obturador y válvula: cálculos y llenado del Excel.
   d.p[i] = presión en psi y d.v[i] = lectura del caudalímetro en m³, en los minutos fijos del formato. */
(function (G) {
  'use strict';
  var T = [0, 1, 3, 5, 7, 9, 12, 15, 20, 25, 30, 35, 40], PSI = .704, H = 'Recovery and Discharge Test', LN10 = Math.LN10;
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function hm(h) { var m = /^(\d{1,2}):(\d\d)(?::(\d\d))?/.exec(h || ''); return m ? +m[1] * 60 + +m[2] + (+m[3] || 0) / 60 : null; }
  function mas(h, k) { var x = hm(h); if (x === null) return ''; x = ((Math.round(x + k) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); }
  function tx(v) { v = v == null ? '' : String(v).trim(); return v || null; }
  // recta y = a·ln(x) + b, la misma que da la línea de tendencia logarítmica de Excel
  function recta(P) {
    P = P.filter(function (p) { return p.x > 0 && p.y !== null && isFinite(p.y); }); var k = P.length; if (k < 2) return null; var sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; P.forEach(function (p) { var x = Math.log(p.x); sx += x; sy += p.y; sxx += x * x; sxy += x * p.y; syy += p.y * p.y; });
    var de = k * sxx - sx * sx; if (Math.abs(de) < 1e-12) return null; var a = (k * sxy - sx * sy) / de, b = (sy - a * sx) / k, st = syy - sy * sy / k, sr = 0; P.forEach(function (p) { var q = p.y - a * Math.log(p.x) - b; sr += q * q; }); return { a: a, b: b, r2: st > 0 ? 1 - sr / st : null, k: k };
  }
  // horas en minutos desde el inicio del día en que se abrió la válvula: si cruza la medianoche, sigue sumando
  function horas(d) { var ab = hm(d.ab), c0 = hm(d.c0 || d.ab), ce = hm(d.ce), r0 = hm(d.r0 || mas(d.ce, 1)); function sig(x, y) { if (x === null || y === null) return x; while (x < y - 1e-6) x += 1440; return x; } c0 = sig(c0, ab); ce = sig(ce, c0 === null ? ab : c0); r0 = sig(r0, ce); return { ab: ab, c0: c0, ce: ce, r0: r0 }; }
  function calc(d) {
    var a = n(d.desde), b = n(d.hasta), L = a !== null && b !== null && b > a ? b - a : null, h = horas(d), p = T.map(function (_, i) { return n((d.p || [])[i]); }), v = T.map(function (_, i) { return n((d.v || [])[i]); }), hay = p.filter(function (x) { return x !== null; }), pc = n(d.pc), i;
    var pcs = hay.length ? Math.max.apply(null, hay) : null; if (pc === null) pc = pcs; var s = pc === null ? null : pc * PSI, R = [], D = [];
    for (i = 0; i < 13; i++) { var t = h.r0 === null || h.ab === null || h.ce === null ? null : (h.r0 + T[i] - h.ab) / (h.r0 + T[i] - h.ce); R.push({ i: i, t: T[i], x: t, p: p[i], y: p[i] === null || s === null ? null : s - p[i] * PSI }); }
    for (i = 0; i < 13; i++) { var q = i && v[i] !== null && v[i - 1] !== null ? (v[i] - v[i - 1]) / (T[i] - T[i - 1]) * 1440 : null; D.push({ i: i, t: T[i], x: T[i], v: v[i], q: q, lm: q === null ? null : q / 1.44, y: q > 0 && s !== null ? s / q : null }); }
    var qs = D.slice(8).map(function (x) { return x.q; }).filter(function (x) { return x !== null; }), Q = qs.length ? qs.reduce(function (x, y) { return x + y; }, 0) / qs.length : null, en = function (A, z, u) { return A.filter(function (x) { return x.i >= z && x.i <= u; }); };
    var rg = { r0: d.fr0 == null || d.fr0 === '' ? 0 : +d.fr0, r1: d.fr1 == null || d.fr1 === '' ? 12 : +d.fr1, d0: d.fd0 == null || d.fd0 === '' ? 1 : +d.fd0, d1: d.fd1 == null || d.fd1 === '' ? 12 : +d.fd1 }, fr = recta(en(R, rg.r0, rg.r1).filter(function (x) { return x.x !== null; })), fd = recta(en(D, rg.d0, rg.d1));
    var K = function (f, q) { return f && L && f.a > 0 && q ? .183 * q / (L * f.a * LN10) / 864 : null; }, kr = K(fr, Q), kd = K(fd, 1), o = { L: L, h: h, pc: pc, pcs: pcs, s: s, R: R, D: D, Q: Q, fr: fr, fd: fd, rg: rg, Kr: kr, Kd: kd, K: kr && kd ? Math.sqrt(kr * kd) : null, np: hay.length, nv: v.filter(function (x) { return x !== null; }).length };
    return o;
  }
  function e(k) { if (!k) return ''; var x = Math.floor(Math.log10(k)), m = (k / Math.pow(10, x)).toFixed(1); if (m === '10.0') { m = '1.0'; x++; } return m + ' × 10' + String(x).replace('-', '⁻').replace(/\d/g, function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }); }
  function clase(k) { return !k ? '' : k > 1e-2 ? 'Alta' : k > 1e-4 ? 'Media' : k > 1e-6 ? 'Baja' : 'Muy baja'; }
  function fal(k) { return k === 1 ? 'Falta 1 lectura' : 'Faltan ' + k + ' lecturas'; }
  function revisa(d) {
    var A = [], c = calc(d), p = function (k, t, l) { A.push([k, t, l]); }, i; if (c.L === null) p('mal', 'Falta el tramo de ensayo.', 'datos'); if (!d.ab) p('mal', 'Falta la hora en que se abrió la válvula.', 'descarga'); if (!d.ce) p('mal', 'Falta la hora en que se cerró la válvula.', 'recup');
    var vv = c.D.filter(function (x) { return x.v !== null; }), pp = c.R.filter(function (x) { return x.p !== null; }); if (vv.length < 13) p(vv.length < 9 ? 'mal' : 'av', vv.length ? fal(13 - vv.length) + ' del caudalímetro.' + (vv.length < 9 ? ' El caudal medio usa las de 20 a 40 min.' : '') : 'Faltan las lecturas del caudalímetro.', 'descarga'); if (pp.length < 13) p(pp.length < 4 ? 'mal' : 'av', pp.length ? fal(13 - pp.length) + ' de presión.' : 'Faltan las lecturas de presión.', 'recup');
    for (i = 1; i < 13; i++) { if (c.D[i].q !== null && c.D[i].q < 0) { p('mal', 'El caudalímetro baja en el minuto ' + T[i] + '. Revisa la lectura.', 'descarga'); break; } if (c.D[i].q === 0) { p('av', 'Sin caudal en el minuto ' + T[i] + ': ese punto no entra en la recta.', 'descarga'); break; } }
    for (i = 1; i < 13; i++) if (c.R[i].p !== null && c.R[i - 1].p !== null && c.R[i].p < c.R[i - 1].p - .051) { p('av', 'La presión baja en el minuto ' + T[i] + '. Puede haber fuga en el obturador.', 'recup'); break; }
    if (n(d.pc) !== null && c.pcs !== null && c.pcs > n(d.pc) + .001) p('av', 'Leíste ' + c.pcs + ' psi, más que la presión de cierre (' + d.pc + ').', 'recup'); var q = c.D.slice(9).filter(function (x) { return x.q > 0; }).map(function (x) { return x.q; }); if (q.length > 2 && Math.max.apply(null, q) / Math.min.apply(null, q) > 1.15) p('av', 'El caudal todavía cambia más de 15 % entre 25 y 40 min.', 'descarga');
    if (pp.length > 6) { var u = c.R.filter(function (x) { return x.p !== null; }).slice(-3).map(function (x) { return x.p; }); if (u.length === 3 && u[2] - u[0] > .11) p('av', 'La presión sigue subiendo al final. Espera a que se estabilice.', 'recup'); }
    if (c.fr && c.fr.a <= 0) p('mal', 'La recta de recuperación sale al revés. Revisa las presiones y las horas.', 'recup'); else if (c.fr && c.fr.r2 !== null && c.fr.r2 < .9) p('av', 'La recta de recuperación ajusta poco (R² ' + c.fr.r2.toFixed(2) + '). Quita los puntos que se apartan.', 'result');
    if (c.fd && c.fd.a <= 0) p('mal', 'La recta de descarga sale al revés: el caudal debería bajar con el tiempo.', 'descarga'); else if (c.fd && c.fd.r2 !== null && c.fd.r2 < .9) p('av', 'La recta de descarga ajusta poco (R² ' + c.fd.r2.toFixed(2) + '). Quita los puntos que se apartan.', 'result');
    // valores raros
    if (c.L !== null && (c.L < 1 || c.L > 20)) p('av', 'El tramo mide ' + c.L.toFixed(2) + ' m. Revisa «Desde» y «Hasta».', 'datos'); if (c.pc > 100) p('av', 'La presión llega a ' + c.pc + ' psi. ¿Está en kPa?', 'recup'); if (c.Q > 1500) p('av', 'El caudal medio sale ' + Math.round(c.Q / 1.44) + ' L/min. Revisa el punto decimal del caudalímetro.', 'descarga');
    if (c.h.c0 !== null && c.h.ce !== null && c.h.ce - c.h.c0 < 35) p('av', 'La válvula estuvo abierta ' + Math.round(c.h.ce - c.h.c0) + ' min y la tabla pide 40.', 'recup'); else if (c.h.c0 !== null && c.h.ce !== null && c.h.ce - c.h.c0 > 600) p('av', 'La válvula estuvo abierta ' + Math.round((c.h.ce - c.h.c0) / 60) + ' horas. Revisa las horas.', 'recup'); if (c.K && (c.K > .5 || c.K < 1e-9)) p('av', 'La K sale fuera de lo usual. Revisa unidades y lecturas.', 'result');
    var hy = new Date(), hs = hy.getFullYear() + '-' + String(hy.getMonth() + 1).padStart(2, '0') + '-' + String(hy.getDate()).padStart(2, '0'); if (/^\d{4}-/.test(d.fecha || '') && d.fecha.slice(0, 10) > hs) p('av', 'La fecha ' + d.fecha.slice(0, 10).split('-').reverse().join('/') + ' todavía no llega.', 'datos');
    if (c.Kr && c.Kd) { var z = Math.max(c.Kr, c.Kd) / Math.min(c.Kr, c.Kd); if (z > 3) p('av', 'Las dos K difieren ' + z.toFixed(1) + ' veces. Deberían parecerse: revisa horas, tramo y ajuste.', 'result'); } return A;
  }
  function serie(iso) { if (!/^\d{4}-\d\d-\d\d/.test(iso || '')) return null; var q = iso.split('-'); return Math.round((Date.UTC(+q[0], +q[1] - 1, +q[2].slice(0, 2)) - Date.UTC(1899, 11, 30)) / 864e5); }
  // C = {cod, nproy, cli, ubic, norte, este}
  // los dos gráficos del cálculo pasan de línea de tendencia lineal a logarítmica
  async function logaritmica(buf) { var P = G.PermMotor, L = P.zipRead(buf), o = []; for (var i = 0; i < L.length; i++) { var e = L[i]; if (/^xl\/charts\/chart[12]\.xml$/.test(e.name)) e = await P.mkEntry(e.name, new TextEncoder().encode(new TextDecoder().decode(await P.entryBytes(e)).replace(/<c:trendlineType val="linear"\/>/g, '<c:trendlineType val="log"/>'))); o.push(e); } return P.zipWrite(o).arrayBuffer(); }
  // autorizado por Juan el 26/12/2026: línea de tendencia logarítmica en los dos gráficos y ciclo de 1 a 10 (J51)
  async function excel(buf, C, d) {
    var P = G.PermMotor, L = await P.abrir(await logaritmica(buf)), h = L.orden[0], c = calc(d), t = function (m) { return m === null ? null : m / 1440; }, V = {}, i, r, cod = tx(C.cod) ? ' ' + tx(C.cod) : '', num = /^\d+$/.test(String(C.nproy || '').trim()) ? +C.nproy : tx(C.nproy);
    V = { B2: 'SHUT-IN RECOVERY TEST' + cod, B37: 'DISCHARGE TEST' + cod, D4: num, D5: tx(C.cli), D6: tx(C.ubic), D41: tx(C.ubic), D7: tx(d.inv), E8: t(c.h.ab), E9: t(c.h.ce), D10: n(d.desde), D44: n(d.desde), G44: n(d.hasta), K6: n(C.norte), K7: n(C.este), L9: c.pc, C16: t(c.h.r0), C50: t(c.h.c0), K39: 'DT-' + String(parseInt(d.num, 10) || 1).padStart(2, '0'), K40: serie(d.fecha), C71: tx(d.nota) ? 'Nota: ' + String(d.nota).trim().replace(/^nota:\s*/i, '') : null };
    for (i = 0; i < 13; i++) { V['O' + (16 + i)] = c.R[i].p; V['O' + (50 + i)] = c.D[i].v; } Object.keys(V).forEach(function (k) { P.fijar(L, h, k, V[k]); });
    // celdas amarillas: la ecuación de cada recta, como pide el formato
    var ec = function (f, j) { var g = function (x) { return String(+x.toPrecision(6)); }; return g(f.a) + '*LN(' + j + ')' + (f.b < 0 ? '-' : '+') + g(Math.abs(f.b)); }; [['K16', c.fr, 'J16'], ['K17', c.fr, 'J17'], ['K50', c.fd, 'J50'], ['K51', c.fd, 'J51']].forEach(function (q) { P.soltarFormula(L, h, q[0]); if (q[1]) P.fijarFormula(L, h, q[0], ec(q[1], q[2])); else P.fijar(L, h, q[0], null); });
    P.fijar(L, h, 'J51', 10);
    // lecturas que no se tomaron: su fila queda en blanco
    var va = function (k) { P.soltarFormula(L, h, k); P.fijar(L, h, k, null); }; for (i = 0; i < 13; i++) { r = 16 + i; if (c.R[i].p === null) ['C', 'D', 'F', 'H', 'P'].forEach(function (k) { if (k !== 'C' || i) va(k + r); }); r = 50 + i; if (i && (c.D[i].v === null || c.D[i - 1].v === null)) { ['F', 'H', 'P', 'Q', 'R', 'S'].concat(c.D[i].v === null ? ['C', 'D'] : []).forEach(function (k) { va(k + r); }); if (i === 1) va('AA51'); } }
    var g = await P.guardar(L); return { blob: g.blob, book: g.book, hoja: h };
  }
  G.DescMotor = { T: T, PSI: PSI, n: n, mas: mas, hm: hm, calc: calc, recta: recta, e: e, clase: clase, revisa: revisa, excel: excel };
})(typeof window !== 'undefined' ? window : globalThis);
