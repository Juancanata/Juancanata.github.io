/* Resumen del sondaje para el inicio. Usa los mismos datos y la misma regla que "Estado del sondaje" (estado.html):
   si allí cambia el cálculo de avance o de ensayos, cambiarlo también aquí. */
(function () {
  'use strict';
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function num(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  var REGLA0 = [[0, 50, 5], [50, 150, 10], [150, '', 20]];
  window.resumenSondaje = function (p) {
    if (!p) return null;
    var cod = String(p.codigo || '').trim().toUpperCase(), cfg = get('estado_cfg_' + p.id, {}) || {}, R = get('estado_rep_' + cod, null), prof = 0, ult = null;
    if (R) {
      var gP = []; (R.groups || []).forEach(function (g, i) { if (/casing|revest|entub/i.test(g.cat) || /casing|revest/i.test(g.name)) return; if (/perf/i.test(g.cat)) gP.push(i); });
      (R.rows || []).filter(function (r) { return r.fecha && r.vals.some(function (v) { return num(v) !== null; }); }).forEach(function (r) {
        gP.forEach(function (i) { var h = num(r.vals[2 * i + 1]); if (h !== null && h > prof) prof = h; }); ult = { fecha: r.fecha, turno: r.turno }; });
    } else {
      var L = get('estado_log_' + cod, null);
      if (!L) { var sp = get('nivelAgua_v7', null); if (sp && Array.isArray(sp.runs) && String((sp.logMeta && sp.logMeta.hole) || sp.codigo || '').trim().toUpperCase() === cod) L = { runs: sp.runs }; }
      ((L && L.runs) || []).forEach(function (r) { var a = num(r.a), b = num(r.b); if (a !== null && b !== null && b > a && b > prof) prof = b; });
      var N = get('estado_nalog_' + cod, null); (Array.isArray(N) ? N : ((N && N.na) || [])).forEach(function (x) { var v = num(x.p); if (v !== null && v > prof) prof = v; });
    }
    var prog = num(R && R.prog) || num(p.prof) || null, no = cfg.no || {}, H = [], T = [];
    ((R && R.ens) || []).forEach(function (e) { H.push([e.d, e.h]); });
    ['lug_', 'perm_'].forEach(function (k) { get(k + p.id, []).forEach(function (e) { var d = num(e.desde), h = num(e.hasta); if (d !== null && h !== null) H.push([d, h]); }); });
    if (prog) (cfg.regla || REGLA0).forEach(function (r) { var a = num(r[0]) || 0, b = num(r[1]) !== null ? num(r[1]) : prog, c = num(r[2]); if (!c || c <= 0 || !b) return;
      for (var x = a; x < b - 1e-6; x += c) { var t = [+x.toFixed(2), +Math.min(x + c, b, prog).toFixed(2)]; if (t[1] > t[0] && t[0] < prog - 1e-6) T.push(t); } });
    var prox = null, pen = 0;
    T.forEach(function (t) { var a = t[0], b = t[1];
      if (H.some(function (x) { var ov = Math.min(b, x[1]) - Math.max(a, x[0]); return ov > 0 && ov >= Math.min(b - a, x[1] - x[0]) * 0.5; }) || no[a + '-' + b]) return;
      if (b <= prof + 1e-6) pen++; else if (!prox) prox = t; });
    return { cod: cod, prof: prof, prog: prog, pct: prog ? Math.min(100, prof / prog * 100) : null, ult: ult, prox: prox, falta: prox ? prox[1] - prof : null, pen: pen };
  };
})();
