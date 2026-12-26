/* Datos comunes del sondaje: guardia (día/noche), ensayos hechos, próximo ensayo, avance y niveles de agua.
   Lo usan el inicio (inicio.js), Estado del sondaje, Sarta y Nivel de agua. */
(function () {
  'use strict';
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function num(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  var r2 = function (x) { return Math.round(x * 100) / 100; }, z = function (n) { return String(n).padStart(2, '0'); };
  function dmy(d) { return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function pDMY(s) { var m = String(s || '').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/); if (!m) return null; return new Date(+m[3] < 100 ? 2000 + (+m[3]) : +m[3], +m[2] - 1, +m[1]); }

  /* ---------- guardia: día 07:00–19:00, noche 19:00–07:00. A mano dura hasta el siguiente cambio de guardia ---------- */
  function a(base, dias, h) { return new Date(base.getFullYear(), base.getMonth(), base.getDate() + dias, h); }
  window.Turno = {
    actual: function (ahora) {
      ahora = ahora || new Date(); var h = ahora.getHours(), m = get('turno_mano', null), mano = !!(m && m.hasta > ahora.getTime()), t = mano ? m.t : (h >= 7 && h < 19 ? 'D' : 'N');
      var ini = t === 'D' ? a(ahora, 0, 7) : a(ahora, h >= 12 ? 0 : -1, 19), fin = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate(), ini.getHours() + 12);
      return { t: t, mano: mano, ini: ini, fin: fin, fecha: dmy(ini), iso: iso(ini), clave: iso(ini) + t };
    },
    poner: function (t) {
      if (!t) { localStorage.removeItem('turno_mano'); return; }
      var n = new Date(), h = n.getHours(), hasta = h < 7 ? a(n, 0, 7) : h < 19 ? a(n, 0, 19) : a(n, 1, 7);
      localStorage.setItem('turno_mano', JSON.stringify({ t: t, hasta: hasta.getTime() }));
    }
  };

  /* ---------- programa de ensayos: cada cuántos metros, según la profundidad ---------- */
  var REGLA0 = [[0, 50, 5], [50, 150, 10], [150, '', 20]];
  function regla(id) { var c = get('estado_cfg_' + id, {}) || {}; return c.regla || REGLA0; }
  function pasoEn(R, x) { for (var i = 0; i < R.length; i++) { var p = num(R[i][0]) || 0, q = num(R[i][1]), c = num(R[i][2]); if (c > 0 && x >= p - 1e-6 && (q === null || x < q - 1e-6)) return { c: c, hasta: q, sig: q !== null && R[i + 1] ? num(R[i + 1][2]) : null }; } return { c: 10, hasta: null, sig: null }; }

  /* Los ensayos creados desde la versión con cronómetro (v2) cuentan como hechos recién cuando tienen lecturas:
     abrir uno nuevo ya no marca el tramo como ensayado. */
  function conLecturas(e) { var L = e.l || []; if (Array.isArray(L[0])) return L.some(function (r) { return r.filter(function (x) { return num(x) !== null; }).length > 1; }); return L.filter(function (x) { return num(x) !== null; }).length > 1; }
  function cuenta(e) { return !e.v2 || conLecturas(e); }
  /* Logueo de ejemplo que versiones anteriores cargaban solo en Nivel de agua: no es de ningún sondaje */
  function esEjemplo(runs) { var p = [[0, 5], [1, 5], [2, 6], [3, 6]]; if (!Array.isArray(runs) || runs.length < 5) return false; var rnd = function (x) { var v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
    return p.every(function (q) { var r = runs[q[0]], a = q[0] * 3; return num(r.a) === a && num(r.b) === a + 3 && num(r.rec) === Math.round(a < 12 ? 35 + 25 * rnd(a + 1) : 92 + 8 * rnd(a + 1)) && num(r.rqd) === Math.round(a < 12 ? 10 * rnd(a + 7) : 78 + 20 * rnd(a + 7)); }); }
  /* logueo que se cargó en Nivel de agua para este sondaje */
  function logueoNivel(id, cod) { var s = get('sopl_' + id, null); if (!s) { s = get('nivelAgua_v7', null); if (s && String((s.logMeta && s.logMeta.hole) || s.codigo || '').trim().toUpperCase() !== cod) s = null; } return s && Array.isArray(s.runs) && s.runs.length && !(s.ej && s.ej.log) && !esEjemplo(s.runs) ? s.runs : null; }

  function hechos(id, cod) {
    var L = [], R = get('estado_rep_' + cod, null);
    ((R && R.ens) || []).forEach(function (e) { L.push({ tipo: e.tipo, d: +e.d, h: +e.h, de: 'reporte' }); });
    get('lug_' + id, []).filter(cuenta).forEach(function (e) { var d = num(e.desde), h = num(e.hasta); if (d !== null && h !== null && h > d) L.push({ tipo: 'Lugeon', d: d, h: h, de: 'app', fecha: e.fecha, turno: e.turno }); });
    get('perm_' + id, []).filter(cuenta).forEach(function (e) { var d = num(e.desde), h = num(e.hasta); if (d !== null && h !== null && h > d) L.push({ tipo: 'Lefranc ' + String(e.tipo || '').toUpperCase(), d: d, h: h, de: 'app', fecha: e.fecha, turno: e.turno }); });
    ((get('dt_' + id, null) || {}).e || []).forEach(function (e) { var d = num(e.desde), h = num(e.hasta), c = function (L) { return (L || []).filter(function (x) { return num(x) !== null; }).length; }; if (d !== null && h !== null && h > d && c(e.p) + c(e.v) > 3) L.push({ tipo: 'Descarga', d: d, h: h, de: 'app', fecha: e.fecha, turno: e.turno }); });
    // el mismo ensayo puede estar en la app y también en el reporte: cuenta una sola vez (queda el de la app)
    L = L.filter(function (x) { return x.de !== 'reporte' || !L.some(function (y) { return y.de === 'app' && corto(y.tipo) === corto(x.tipo) && Math.abs(y.d - x.d) < 0.06 && Math.abs(y.h - x.h) < 0.06; }); });
    return L.sort(function (x, y) { return x.h - y.h || x.d - y.d; });
  }
  function corto(t) { t = String(t || ''); return /lug|packer|^pt/i.test(t) ? 'Lugeon' : /lef|cht|fht/i.test(t) ? 'Lefranc' : /desc|bombeo|pump/i.test(t) ? 'Descarga' : (t || 'Ensayo'); }

  /* El próximo ensayo sigue del último realizado. Lo que se cambia a mano vale hasta que se registre otro ensayo. */
  function proximo(id, cod, prog) {
    var H = hechos(id, cod), u = H[H.length - 1] || null, base = u ? u.h : 0, g = get('estado_prox_' + id, null), P = pasoEn(regla(id), base), hp = r2(prog ? Math.min(base + P.c, prog) : base + P.c);
    var ok = g && Math.abs(num(g.ult) - base) < 0.006, d = ok && num(g.d) !== null ? num(g.d) : base, h = ok && num(g.h) !== null ? num(g.h) : hp;
    return { ult: u, base: base, d: d, h: h, hProg: hp, paso: P.c, cambia: P.hasta, sig: P.sig, fin: !!(prog && base >= prog - 0.01 && !ok), mano: !!ok };
  }
  function guardarProximo(id, base, d, h) { localStorage.setItem('estado_prox_' + id, JSON.stringify({ ult: base, d: d, h: h })); }

  /* Tramos del pozo: lo ensayado tal como se hizo, lo que quedó sin ensayar (más de 0.5 m) y lo que viene según programa */
  function tramos(id, cod, prog) {
    var H = hechos(id, cod), T = [], y = 0, R = regla(id), no = (get('estado_cfg_' + id, {}) || {}).no || {};
    H.slice().sort(function (p, q) { return p.d - q.d || p.h - q.h; }).forEach(function (e) {
      var w = T[T.length - 1]; if (w && w.e && Math.abs(w.a - e.d) < 0.06 && Math.abs(w.b - e.h) < 0.06) { w.e = e; return; } // tramo repetido: es un solo tramo
      if (e.d - y > 0.5) T.push({ a: r2(y), b: e.d, e: null, no: no[r2(y) + '-' + e.d] || '' }); T.push({ a: e.d, b: e.h, e: e }); y = Math.max(y, e.h); });
    if (prog) { var p = proximo(id, cod, prog), x = y; if (!p.fin && p.h > p.d) { T.push({ a: p.d, b: p.h, e: null, prox: true }); x = Math.max(p.h, y); }
      for (var n = 0; x < prog - 0.01 && n < 400; n++) { var b = r2(Math.min(x + pasoEn(R, x).c, prog)); T.push({ a: r2(x), b: b, e: null, fut: true }); x = b; } }
    return T;
  }

  /* ---------- avance: serie de profundidad por guardia (reportes) ---------- */
  /* Un turno parado (la fila va con guiones) también cuenta: baja el promedio y suma al atraso. Las filas vacías que el Word trae para
     los turnos que vienen no cuentan. av = metros perforados en ese turno */
  function serieAvance(R) {
    var S = [], g = [], prof = null, F, ini, fin; (R.groups || []).forEach(function (x, i) { if (/casing|revest|entub/i.test(x.cat) || /casing|revest/i.test(x.name)) return; if (/perf/i.test(x.cat)) g.push(i); });
    var lleno = function (r) { return (r.vals || []).some(function (v) { return num(v) !== null; }); }, o = function (r) { return ordTurno(r.fecha, r.turno); };
    F = (R.rows || []).filter(function (r) { return pDMY(r.fecha); }); ini = Math.min.apply(null, F.filter(lleno).map(o)); fin = Math.max.apply(null, F.filter(lleno).map(o)); if (!isFinite(ini)) return { serie: S, prof: 0, filas: [] };
    if (pDMY(R.fecha)) { var u = o(R); if (u > fin) { fin = u; if (!F.some(function (r) { return o(r) === u; })) F.push({ fecha: R.fecha, turno: R.turno, vals: [], lito: '' }); } }
    F = F.filter(function (r) { var k = o(r); return k >= ini && k <= fin; }).sort(function (p, q) { return o(p) - o(q); });
    F.forEach(function (r) { var a = null, b = prof; g.forEach(function (i) { var d = num(r.vals[2 * i]), h = num(r.vals[2 * i + 1]); if (h === null) return; if (d !== null && (a === null || d < a)) a = d; if (b === null || h > b) b = h; });
      var de = prof === null ? (a === null ? 0 : a) : prof; S.push({ fecha: r.fecha, turno: r.turno, prof: b === null ? 0 : b, av: b === null ? 0 : Math.max(0, b - de) }); prof = b; });
    return { serie: S, prof: prof || 0, filas: F };
  }
  // promedio de los últimos 6 turnos
  function ritmoReal(S) { var u = S.slice(-6); return { n: u.length, par: u.filter(function (x) { return x.av < 0.005; }).length, prom: u.length ? u.reduce(function (x, y) { return x + y.av; }, 0) / u.length : 0 }; }
  function avance(cod) { var R = get('estado_rep_' + cod, null); if (!R) return { R: null, serie: [], prof: 0 }; var A = serieAvance(R); return { R: R, serie: A.serie, prof: A.prof }; }

  /* ---------- niveles de agua: hoja NA del logueo + Nai y Naf de los reportes ---------- */
  function ordTurno(f, t) { var d = pDMY(f); return (d ? d.getTime() : 0) + (t === 'TN' ? 43200000 : 0); }
  function niveles(cod) {
    var L = get('estado_nalog_' + cod, null), arr = Array.isArray(L) ? L : ((L && L.na) || []), cnt = {}, visto = {}, out = [], R = get('estado_rep_' + cod, null);
    ((R && R.na) || []).forEach(function (x) { if (x.k === 'Nai' || x.k === 'Naf') out.push({ fecha: x.fecha, turno: x.turno, k: x.k, v: num(x.v), p: num(x.p), h: x.h || '', de: 'reporte' }); });
    arr.forEach(function (x) {
      var m = String(x.hora || '').match(/^(\d{1,2}):(\d{2})/), hh = m ? (+m[1]) + (+m[2]) / 60 : null, k, fe = x.fecha, tu = x.turno; if (pDMY(fe)) fe = dmy(pDMY(fe));
      if (/^\d{4}-\d\d-\d\d/.test(String(x.fecha))) { var q = String(x.fecha).split('-'); fe = q[2].slice(0, 2) + '/' + q[1] + '/' + q[0]; }
      tu = /^t?n/i.test(String(tu || '')) ? 'TN' : 'TD';
      if (hh !== null) { if (hh >= 19 || hh < 7) { tu = 'TN'; k = hh >= 19 ? 'Nai' : 'Naf'; if (hh < 7) { var d = pDMY(fe); if (d) { var p = new Date(d); p.setDate(p.getDate() - 1); if (cnt[dmy(p) + '|TN']) fe = dmy(p); } } } else { tu = 'TD'; k = hh < 12 ? 'Nai' : 'Naf'; } }
      else k = cnt[fe + '|' + tu] ? 'Naf' : 'Nai';
      cnt[fe + '|' + tu] = (cnt[fe + '|' + tu] || 0) + 1; out.push({ fecha: fe, turno: tu, k: k, v: num(x.v), p: num(x.p), h: x.hora || '', de: 'logueo' });
    });
    return out.filter(function (x) { if (x.v === null) return false; var c = x.fecha + '|' + x.turno + '|' + x.k; if (visto[c]) return false; visto[c] = 1; return true; })
      .sort(function (p, q) { return ordTurno(p.fecha, p.turno) + (p.k === 'Naf' ? 1 : 0) - ordTurno(q.fecha, q.turno) - (q.k === 'Naf' ? 1 : 0); });
  }
  /* una lectura por guardia: la del inicio (Nai) si hay; el fondo sale de la lectura o del reporte */
  function nivelesGuardia(cod) {
    var S = avance(cod).serie, G = {}, o = [];
    niveles(cod).forEach(function (x) { var k = ordTurno(x.fecha, x.turno), g = G[k]; if (!g) { g = G[k] = { k: k, fecha: x.fecha, turno: x.turno, v: x.v, p: x.p, tipo: x.k, de: x.de }; o.push(g); } });
    o.sort(function (p, q) { return p.k - q.k; });
    o.forEach(function (g) { if (g.p === null) S.forEach(function (s) { if (ordTurno(s.fecha, s.turno) <= g.k) g.p = s.prof; }); });
    return o;
  }

  window.resumenSondaje = function (p) {
    if (!p) return null;
    var cod = String(p.codigo || '').trim().toUpperCase(), cfg = get('estado_cfg_' + p.id, {}) || {}, A = avance(cod), prof = A.prof;
    if (!A.R) { // sin reportes: lo que diga el logueo
      var L = get('estado_log_' + cod, null);
      if (!L) { var sp = logueoNivel(p.id, cod); if (sp) L = { runs: sp }; }
      ((L && L.runs) || []).forEach(function (r) { var x = num(r.a), b = num(r.b); if (x !== null && b !== null && b > x && b > prof) prof = b; });
      niveles(cod).forEach(function (x) { if (x.p !== null && x.p > prof) prof = x.p; });
    }
    var prog = num(A.R && A.R.prog) || num(p.prof) || null, S = A.serie, prom = ritmoReal(S).prom, ritmo = prom;
    if (!(ritmo > 0)) (cfg.ritmo || [[0, '', 10]]).forEach(function (r) { var q = num(r[1]); if (prof >= (num(r[0]) || 0) && (q === null || prof < q)) ritmo = num(r[2]) || 0; });
    return { id: p.id, cod: cod, prof: prof, prog: prog, pct: prog ? Math.min(100, prof / prog * 100) : null, ult: S[S.length - 1] || null, serie: S, ritmo: ritmo, real: prom > 0, hEns: num(cfg.hEns) || 3,
      prox: proximo(p.id, cod, prog), tramos: tramos(p.id, cod, prog), na: nivelesGuardia(cod) };
  };
  window.Ensayos = { serieAvance: serieAvance, ritmoReal: ritmoReal, cuenta: cuenta, esEjemplo: esEjemplo, logueoNivel: logueoNivel, hechos: hechos, proximo: proximo, guardarProximo: guardarProximo, tramos: tramos, corto: corto, regla: regla, REGLA0: REGLA0, nivelesGuardia: nivelesGuardia };
})();
