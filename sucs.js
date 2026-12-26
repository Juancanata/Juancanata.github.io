/* SUCS por porcentajes: una sola regla para el logueo de suelos de sondajes y para las calicatas.
   Base: ASTM D2488 (visual, porcentajes de 5 en 5) y ASTM D2487 (laboratorio).
     finos ≥ 50 %            suelo fino: ML, CL, MH, CH
     finos ≤ 5 %             limpio: GW, GP, SW, SP
     finos de más de 5 a 12 % doble símbolo: SP-SM, GP-GC…
     finos > 12 %            GM, GC, SM, SC (nunca doble con P o W)
     otro grueso ≥ 15 %      «con grava» o «con arena» */
(function (G) {
  'use strict';
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function pc(x) { return String(Math.round(x * 10) / 10) + ' %'; }
  var FINO = { ML: 'Limo', CL: 'Arcilla pobre', MH: 'Limo elástico', CH: 'Arcilla grasa', 'CL-ML': 'Arcilla limosa', OL: 'Limo orgánico', OH: 'Arcilla orgánica', PT: 'Turba' };
  /* o: {g, s, f: % de grava, arena y finos; pl: plasticidad N, B, M o A; grad: 'W' o 'P'} */
  function sug(o) {
    var g = n(o.g) || 0, s = n(o.s) || 0, f = n(o.f), pl = String(o.pl || '').split('/')[0].trim();
    if (f == null) return null;
    if (f >= 50) {
      var q = pl === 'A' ? 'CH o MH' : pl === 'M' ? 'CL' : pl === 'B' ? 'ML o CL' : 'ML';
      return { s: q, fam: 'MCOP', uno: q.length <= 2, cl: 'fino', por: pc(f) + ' de finos: la mitad o más, es suelo fino. La plasticidad decide entre M y C' };
    }
    if (g + s === 0) return null;
    var L = g > s ? 'G' : 'S', w = o.grad === 'W' ? 'W' : 'P', c = pl === 'M' || pl === 'A' ? 'C' : 'M', may = L === 'G' ? 'más grava que arena' : 'más arena que grava';
    if (g === s) may = 'grava y arena iguales (se toma arena)';
    if (f <= 5) return { s: L + w, fam: L, uno: true, cl: 'limpio', por: may + ' y ' + pc(f) + ' de finos: 5 % o menos es suelo limpio' };
    if (f <= 12) return { s: L + w + '-' + L + c, fam: L, uno: true, cl: 'doble', por: may + ' y ' + pc(f) + ' de finos: entre 5 y 12 % lleva doble símbolo' };
    return { s: L + c, fam: L, uno: true, cl: 'conFinos', por: may + ' y ' + pc(f) + ' de finos: con más de 12 % ya no va doble símbolo' };
  }
  function clase(s) {
    s = String(s || '').trim().toUpperCase(); if (!s || s === '-') return null;
    if (FINO[s]) return 'fino'; if (/^[GS][WP]$/.test(s)) return 'limpio'; if (/^[GS][WP]-[GS][MC]$/.test(s)) return 'doble'; if (/^[GS][MC](-[GS][MC])?$/.test(s)) return 'conFinos'; return null;
  }
  /* compara el SUCS elegido con los porcentajes. Devuelve null si va bien o la frase del aviso */
  function revisa(sucs, o) {
    var x = sug(o), c = clase(sucs); if (!x || !c) return null; sucs = String(sucs).trim().toUpperCase();
    if (/^(OL|OH|PT)$/.test(sucs)) return null; // orgánicos: no se deciden por porcentaje
    var f = n(o.f), g = n(o.g) || 0, s = n(o.s) || 0, pl = String(o.pl || '').split('/')[0].trim();
    if (c !== x.cl) return sucs + ' no va con estos porcentajes. Va ' + x.s + ': ' + x.por + '.';
    if (c !== 'fino' && sucs[0] !== x.fam && g !== s) return sucs + ' no va con estos porcentajes. Va ' + x.s + ': hay ' + (g > s ? 'más grava que arena' : 'más arena que grava') + '.';
    if (c !== 'fino' && c !== 'limpio' && pl === 'N' && /C$/.test(sucs)) return sucs + ' pide finos arcillosos, pero la plasticidad es nula. Revisa si va ' + x.s + '.';
    return null;
  }
  function nombre(s, o) {
    s = String(s || '').trim().toUpperCase(); var g = n(o && o.g) || 0, a = n(o && o.s) || 0; if (!s || s === '-') return '';
    if (FINO[s]) {
      var t = FINO[s], gr = g + a, ar = a >= g;
      if (gr >= 30) { t += ' ' + (ar ? 'arenos' : 'gravos') + (/^Arcilla/.test(t) ? 'a' : 'o'); if ((ar ? g : a) >= 15) t += ' con ' + (ar ? 'grava' : 'arena'); }
      else if (gr >= 15) t += ' con ' + (ar ? 'arena' : 'grava');
      return t;
    }
    var b = s.split('-')[0], d = s.split('-')[1], G1 = b[0] === 'G', otro = G1 ? a : g;
    var r = (G1 ? 'Grava ' : 'Arena ') + ({ W: 'bien gradada', P: 'pobremente gradada', M: 'limosa', C: 'arcillosa' }[b[1]] || '');
    if (d) r = /^[GS][MC]$/.test(b) ? (G1 ? 'Grava limosa-arcillosa' : 'Arena limosa-arcillosa') : r + ' con ' + (d[1] === 'M' ? 'limo' : 'arcilla');
    if (otro >= 15) r += (d && !/^[GS][MC]$/.test(b) ? ' y ' : ' con ') + (G1 ? 'arena' : 'grava');
    return r;
  }
  G.Sucs = { sug: sug, revisa: revisa, nombre: nombre, clase: clase, LISTA: ['GW', 'GP', 'GM', 'GC', 'GW-GM', 'GW-GC', 'GP-GM', 'GP-GC', 'GC-GM', 'SW', 'SP', 'SM', 'SC', 'SW-SM', 'SW-SC', 'SP-SM', 'SP-SC', 'SC-SM', 'ML', 'CL', 'CL-ML', 'OL', 'MH', 'CH', 'OH', 'PT'] };
})(typeof window !== 'undefined' ? window : globalThis);
