/* Plan de muestreo · motor: criterios de la plantilla, tramos sugeridos desde el logueo y llenado del Excel (hojas de rocas y de suelos).
   Funciona en el navegador y en node (para pruebas). */
(function (G) {
  'use strict';
  function n(v) { if (v === null || v === undefined || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; }
  function f2(v) { return v === null || v === undefined || !isFinite(v) ? '–' : v.toFixed(2); }
  function min(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function r2(v) { return Math.round(v * 100) / 100; }

  /* ---------- criterios (los de la hoja «Criterio de muestras») ---------- */
  // clave, nombre, largo mínimo (m), texto del criterio, especímenes, texto de especímenes, [cuántos se dibujan, largo de cada uno]
  var ROCA = [
    ['UCS', 'Compresión simple', .15, 'Más de 0.15 m', '1', '', [1, .15]],
    ['TX', 'Triaxial en roca', .40, 'De 0.40 a 0.45 m', '3', '3 especímenes de 0.12 m', [3, .12]],
    ['TI', 'Tracción indirecta', .10, 'De 0.10 a 0.12 m', '1', '', [1, .10]],
    ['CDdisc', 'Corte directo en discontinuidad', .12, '0.06 m antes y después de la fractura natural', '1', '', [0, 0]],
    ['PLTA', 'Carga puntual axial', .25, 'Más de 0.25 m', '3', '3 especímenes', [3, .08]],
    ['PLTD', 'Carga puntual diametral', .80, 'De 0.80 a 1.00 m', '10', '10 trozos de 8 a 10 cm; mínimo 5 si no alcanza la roca sana', [10, .10]]];
  var BASE = ['UCS', 'TX', 'TI', 'CDdisc']; // lo que lleva cada set
  // clave, nombre, columna de la hoja de suelos, largo mínimo, ¿se pueden juntar muestras vecinas?
  var SUELO = [
    ['W', 'Humedad', 'J', .15, 0], ['PU', 'Peso unitario', 'K', .15, 0], ['Gs', 'Gravedad específica', 'L', .15, 0], ['LL', 'Límites de Atterberg', 'M', .20, 0], ['GR', 'Granulometría', 'N', .20, 0],
    ['PER', 'Permeabilidad de pared flexible', 'O', .45, 1], ['CD', 'Corte directo', 'P', .45, 1], ['CON', 'Consolidación', '', .45, 1]];
  var TIPOS = [['SPT', 'SPT'], ['LPT', 'LPT'], ['SH', 'Shelby'], ['TR', 'Tramo protegido']];
  var DIA = { AQ: 27, BQ: 36.5, NQ: 47.6, HQ: 63.5, PQ: 85, SQ: 102, NQ3: 45.1, HQ3: 61.1, PQ3: 83.1 };
  function roca(k) { return ROCA.filter(function (r) { return r[0] === k; })[0] || ROCA[0]; }
  function suelo(k) { return SUELO.filter(function (r) { return r[0] === k; })[0] || SUELO[0]; }

  // cuántos ensayos de ese tipo salen de la muestra (1 si no se dijo otra cosa)
  function cuantos(m, k) { var v = Math.round(n((m.q || {})[k]) || 1); return Math.min(20, Math.max(1, v)); }

  /* ---------- esfuerzos según la obra ---------- */
  // clave, nombre, peso unitario usual del relleno (kN/m³), cómo se dice «con la obra», qué manda en el ensayo
  var OBRAS = [
    ['bot', 'Botadero', 19, 'con el botadero', 'Manda el suelo de fundación. Busca la capa más débil: arcilla, bofedal, relleno suelto.'],
    ['pre', 'Presa', 21, 'con la presa', 'Interesan la resistencia de la fundación y cuánto deja pasar el agua.'],
    ['rel', 'Relaves', 18, 'con los relaves', 'Se carga despacio y con agua. Pide el triaxial CU con presión de poros.'],
    ['pad', 'Pad', 17, 'con la pila', 'Se ensaya también el contacto entre la geomembrana y el suelo de baja permeabilidad.'],
    ['cim', 'Cimentación', 0, 'con la cimentación', 'La carga baja con la profundidad. Interesan la resistencia y el asentamiento.'],
    ['taj', 'Tajo o talud', 0, 'después de excavar', 'Aquí se quita carga. En roca casi siempre mandan las fracturas: pide corte directo en ellas.']];
  function obra(k) { return OBRAS.filter(function (q) { return q[0] === k; })[0] || null; }
  function red(v, arriba) { var p = v < 100 ? 10 : v < 500 ? 25 : v < 2000 ? 50 : 100; return Math.max(10, (arriba ? Math.ceil(v / p - 1e-9) : Math.round(v / p)) * p); }
  /* o = {t, H, g, gs, zw, q, B, UCS}; z = profundidad de la muestra.
     H: altura de relleno, o en un tajo lo que queda encima de la muestra al terminar. q y B: presión y ancho de una zapata cuadrada (reparto 2:1).
     Todo en kPa. El agua del terreno se cuenta hidrostática. */
  function esfuerzos(o, z) {
    o = o || {}; z = n(z); var T = obra(o.t); if (!T || z === null || z < 0) return null; var H = n(o.H), gs = n(o.gs), g = n(o.g), zw = n(o.zw), q = n(o.q), B = n(o.B), R = { t: T, z: z }; if (gs === null) gs = 20; if (g === null) g = T[2]; R.gs = gs; R.g = g;
    if (T[0] === 'cim' ? !(q > 0 && B > 0) : H === null || H < 0) return null; if (T[0] === 'taj' && H > z) H = z;
    var w = zw === null ? 0 : Math.max(0, z - zw), d; R.u = 9.81 * w; R.hoy = Math.max(0, gs * z - R.u);
    if (T[0] === 'taj') { R.uf = 9.81 * Math.min(w, H); R.fin = Math.max(0, gs * H - R.uf); R.d = R.fin - R.hoy; } else { d = T[0] === 'cim' ? q * B * B / ((B + z) * (B + z)) : g * H; R.d = d; R.uf = R.u; R.fin = R.hoy + d; }
    // corte y triaxial de suelo: del menor al mayor esfuerzo que va a sentir, y el último 10 % por encima
    var lo, hi, P = [], k; if (T[0] === 'taj') { lo = R.fin / 2; hi = R.fin * 2; P = [red(lo), red(R.fin), red(hi)]; } else { lo = Math.min(R.hoy, R.fin / 2); lo = red(Math.max(25, lo)); hi = red(1.1 * R.fin, 1); k = hi / lo > 5 ? 4 : 3; for (var i = 0; i < k; i++) P.push(i === 0 ? lo : i === k - 1 ? hi : red(lo + (hi - lo) * i / (k - 1))); }
    R.sn = P.filter(function (v, i) { return !i || v > P[i - 1]; });
    var mx = Math.max(R.hoy, R.fin) * 1.1, C = 100; while (C < mx) C *= 2; R.con = C;
    // triaxial en roca (MPa): la mitad del esfuerzo real, el real y 2.5 veces. Con la UCS, además, 5 valores hasta su mitad para la curva completa
    var U = n(o.UCS), b = Math.max(1, Math.ceil(R.fin / 500 - 1e-9) / 2), md = function (v) { return v < 10 ? Math.max(.5, Math.round(v * 2) / 2) : Math.round(v); }, uni = function (L) { return L.filter(function (v, i, A) { return !i || v > A[i - 1]; }); }; R.s3 = uni([b / 2, b, 2.5 * b].map(function (v) { return md(U > 0 ? Math.min(v, U / 2) : v); }));
    if (U > 0 && U / 2 > b) R.s3c = uni([0, 1, 2, 3, 4].map(function (k) { return md(b + (U / 2 - b) * k / 4); }));
    R.prof = T[0] === 'taj' ? 'Investiga al menos 5 m por debajo del fondo de la excavación.' : T[0] === 'cim' ? 'Investiga al menos hasta 2 veces el ancho de la cimentación (' + f2(2 * B) + ' m).' : 'Investiga hasta un estrato firme o hasta 2 veces la altura del relleno.';
    return R;
  }
  function kpa(v) { v = Math.round(v); return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }
  function lista(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1]; }

  /* ---------- cuántos ensayos por unidad ---------- */
  // referencia de SRK (2023) por unidad geotécnica: [UCS, probetas de triaxial, tracción], acumulado por etapa
  var ETAPAS = [['con', 'Conceptual', [5, 12, 5]], ['pre', 'Prefactibilidad', [10, 24, 10]], ['fac', 'Factibilidad', [20, 42, 10]]];
  // R = todas las muestras de roca del proyecto. Una fila por litología
  function porUnidad(R) { var U = {}, O = []; R.forEach(function (m) { var k = String(m.lit || '').trim() || 'Sin litología', q = k.toLowerCase(); if (!U[q]) { U[q] = { n: k, UCS: 0, TX: 0, TI: 0, CD: 0 }; O.push(U[q]); } var e = Math.max(1, Math.round(n(m.esp) || 1)); if (m.t === 'UCS') U[q].UCS += e; if (m.t === 'TX') U[q].TX += e; if (m.t === 'TI') U[q].TI += e; if (m.t === 'CDdisc') U[q].CD += e; }); return O.filter(function (u) { return u.UCS + u.TX + u.TI + u.CD; }); }

  /* ---------- logueo ---------- */
  // corridas de roca con lo que sirve para elegir muestra
  function corridas(D, LITO) {
    var L = {}; (LITO || []).forEach(function (x) { L[String(x[0]).trim()] = x[1]; });
    return (((D || {}).roca || {}).corridas || []).map(function (c) {
      var v = c.v || {}, d = n(v.D), h = n(v.E); if (d === null || h === null || h <= d) return null; var R = n(v.R), W = n(v.W), X = n(v.X), rec = n(v.N), est = c.est || [], fa = est.some(function (e) { return /Falla|Cizall|Ruptura/.test(e.BG || ''); }) || (n(v.AF) !== null && n(v.AF) <= 3);
      var fr = est.filter(function (e) { return n(e.BN) !== null; }).map(function (e) { return { p: r2(d + n(e.BN) / 100), t: e.BG || '', f: /Falla|Cizall|Ruptura/.test(e.BG || '') }; });
      // fragmento mayor: el anotado o, si falta, el promedio de los que cuentan en el RQD
      return { d: d, h: h, rec: rec === null ? null : rec / 100 / (h - d), rqd: R === null ? null : R / 100 / (h - d), fm: X !== null ? X / 100 : R && W ? R / W / 100 : null, fme: X === null, res: [n(v.Y), n(v.Z)], dia: String(v.L || '').trim(), lit: v.H ? L[String(v.H).trim()] || String(v.H).trim() : '', fr: fr, falla: fa };
    }).filter(Boolean).sort(function (a, b) { return a.d - b.d; });
  }
  function enDe(C, p) { return C.filter(function (c) { return p >= c.d - 1e-6 && p < c.h; })[0] || C.filter(function (c) { return Math.abs(p - c.h) < .005; })[0] || null; }
  // profundidad de suelo: hasta donde llega el registro en suelo o donde empieza la primera corrida de roca
  function profSuelo(D) { var T = (((D || {}).suelo || {}).tramos || []).map(function (t) { return n(t.C); }).filter(function (x) { return x !== null; }), C = corridas(D); if (T.length) return Math.max.apply(null, T); return C.length ? C[0].d : null; }
  function sucsEn(D, a, b) { var m = (a + b) / 2, t = (((D || {}).suelo || {}).tramos || []).filter(function (t) { return n(t.B) !== null && n(t.C) !== null && m >= n(t.B) && m <= n(t.C); })[0]; return t && t.W && t.W !== '-' ? t.W : ''; }

  /* Dos sets, separados unos 10 m, entre las profundidades pedidas. En cada uno se busca la primera ventana de 6 m donde caben los cuatro ensayos
     según el fragmento mayor de cada corrida y donde hay una fractura natural para el corte directo. */
  function sugiere(C, z0, z1) {
    var L = C.filter(function (c) { return c.d >= z0 - 1e-6 && c.h <= z1 + 1e-6; }), S = [];
    function prueba(i) {
      var W = [], p = {}, k = 0; for (var j = i; j < L.length && L[j].h - L[i].d <= 6.001; j++) W.push({ c: L[j], q: L[j].fm || 0 });
      [['TX', .4], ['UCS', .15], ['TI', .1]].forEach(function (t) { var m = W.filter(function (w) { return !w.c.falla && w.q >= t[1]; }).sort(function (a, b) { return b.q - a.q; })[0]; if (m) { p[t[0]] = m.c; m.q -= t[1]; k++; } });
      var f = W.filter(function (w) { return !w.c.falla && w.c.fr.some(function (x) { return !x.f; }); })[0]; if (f) { p.CDdisc = f.c; k++; }
      return { p: p, k: k, i: i };
    }
    function busca(de) { var mej = null; for (var i = 0; i < L.length; i++) { if (L[i].d < de - 1e-6) continue; var r = prueba(i); if (!mej || r.k > mej.k) mej = r; if (r.k === 4) break; } return mej && mej.k ? mej : null; }
    var a = busca(z0); if (a) { S.push(a.p); var fin = Math.max.apply(null, Object.keys(a.p).map(function (k) { return a.p[k].h; })), b = busca(fin + 10); if (b) S.push(b.p); } return S;
  }

  /* ---------- revisar una muestra ---------- */
  // m = {t, a, b, fr, set}; o = {C: corridas, z0, z1, suelo, otras: [muestras]}. Devuelve [['mal'|'av', texto]]
  function revisaRoca(m, o) {
    var A = [], a = n(m.a), b = n(m.b), c = roca(m.t), pone = function (k, t) { A.push([k, t]); }; if (a === null || b === null) { pone('mal', 'Falta el tramo.'); return A; } if (b <= a) { pone('mal', '«Hasta» debe ser mayor que «Desde».'); return A; }
    var L = r2(b - a); if (L < c[2] - 1e-6) pone('mal', 'Mide ' + f2(L) + ' m. ' + c[3] + '.');
    // la probeta de compresión pide 2 diámetros de largo como mínimo (ASTM D7012)
    var kd = enDe(o.C || [], a), dn = (kd && DIA[kd.dia] ? kd.dia : o.dia) || '', D = DIA[dn], np = m.t === 'TX' ? 3 : m.t === 'UCS' ? 1 : 0; if (D && np && L >= c[2] - 1e-6 && L < np * 2 * D / 1000 - 1e-6) pone('av', 'Con testigo ' + dn + ' (' + D + ' mm) ' + (np > 1 ? 'las 3 probetas piden ' : 'la probeta pide ') + f2(Math.ceil(np * 2 * D / 10) / 100) + ' m o más.');
    if (D && m.t === 'PLTD') { var ne = Math.max(1, Math.round(n(m.esp) || 10)), ca = Math.floor(L * 1000 / D + 1e-6); if (ca < ne) pone('av', 'Con testigo ' + dn + ' cada trozo debe medir más de ' + D + ' mm. Alcanza para ' + ca + ', no para ' + ne + '.'); }
    if (o.suelo !== null && o.suelo !== undefined && a < o.suelo - 1e-6) pone('av', 'Está en el tramo de suelo (hasta ' + f2(o.suelo) + ' m).');
    if (a < o.z0 - 1e-6) pone('av', 'Está antes de los ' + o.z0 + ' m recomendados.'); else if (b > o.z1 + 1e-6) pone('av', 'Está después de los ' + o.z1 + ' m recomendados.');
    (o.otras || []).forEach(function (q) { var x = n(q.a), y = n(q.b); if (q !== m && q.id !== m.id && x !== null && y !== null && Math.min(b, y) - Math.max(a, x) > .001) pone('mal', 'Se cruza con ' + (q.t || '') + ' de ' + f2(x) + ' a ' + f2(y) + ' m.'); });
    var F = [], fal = false; (o.C || []).forEach(function (r) { if (r.h > a && r.d < b && r.falla) fal = true; r.fr.forEach(function (x) { if (x.p > a + .005 && x.p < b - .005) F.push(x); }); });
    if (m.t === 'CDdisc') {
      var p = n(m.fr); if (p !== null) { if (p - a < .06 - 1e-6 || b - p < .06 - 1e-6) pone('mal', 'Deja al menos 0.06 m a cada lado de la fractura.'); } else pone('av', 'Anota a qué profundidad está la fractura.');
      if (F.some(function (x) { return x.f; })) pone('av', 'El logueo marca una falla en ese tramo.'); else if ((o.C || []).length && enDe(o.C, a) && !F.length) pone('av', 'El logueo no tiene fractura natural en ese tramo.');
    } else { if (F.length) pone('av', 'El logueo marca ' + (F.length === 1 ? 'una fractura natural a ' : 'fracturas naturales a ') + F.slice(0, 3).map(function (x) { return f2(x.p); }).join(', ') + ' m.'); else if (fal) pone('av', 'La corrida tiene falla o zona muy fracturada.'); }
    var k = enDe(o.C || [], a); if (k && !k.fme && k.fm !== null && m.t !== 'CDdisc' && b <= k.h && k.fm < c[2] - 1e-6) pone('av', 'El fragmento mayor de esa corrida mide ' + f2(k.fm) + ' m.');
    return A;
  }
  // m = {t, num, a, b, sucs, e: [ensayos]}; otras = todas las de suelo
  function revisaSuelo(m, otras) {
    var A = [], a = n(m.a), b = n(m.b); if (a === null || b === null) return [['mal', 'Falta el tramo.']]; if (b <= a) return [['mal', '«Hasta» debe ser mayor que «Desde».']]; var L = r2(b - a), E = m.e || [];
    var co = E.map(suelo).filter(function (e) { return L < e[3] - 1e-6; }), sim = co.filter(function (e) { return !e[4]; }), jun = co.filter(function (e) { return e[4]; }), nom = function (X) { return X.map(function (e) { return min(e[1]); }).join(', '); };
    if (sim.length) A.push(['mal', 'Mide ' + f2(L) + ' m. Para ' + nom(sim) + ' se pide más de ' + f2(Math.max.apply(null, sim.map(function (e) { return e[3]; }))) + ' m.']);
    if (jun.length) { var v = vecina(m, otras); A.push([v ? 'av' : 'mal', 'Mide ' + f2(L) + ' m y para ' + nom(jun) + ' se piden 0.45 m. ' + (v ? 'Puedes juntarla con ' + etiqueta(v) + ', que también es ' + m.sucs + '.' : 'Se puede juntar con una muestra vecina del mismo SUCS.')]); }
    if (!E.length) A.push(['av', 'Elige los ensayos.']); if (!m.sucs) A.push(['av', 'Falta el SUCS visual.']);
    if ((m.t === 'SPT' || m.t === 'LPT') && E.some(function (k) { return k === 'PU' || k === 'CON'; })) A.push(['av', 'La muestra de ' + m.t + ' sale alterada. Para ' + (E.indexOf('CON') >= 0 ? 'consolidación' : 'peso unitario') + ' es mejor Shelby.']);
    (otras || []).forEach(function (q) { var x = n(q.a), y = n(q.b); if (q.id !== m.id && x !== null && y !== null && Math.min(b, y) - Math.max(a, x) > .001) A.push(['av', 'Se cruza con ' + etiqueta(q) + '.']); });
    return A;
  }
  function etiqueta(m) { return m.cod || ({ SPT: 'SPT', LPT: 'LPT', SH: 'SH', TR: 'M' }[m.t] || 'M') + '-' + String(parseInt(m.num, 10) || 1).padStart(2, '0'); }
  function vecina(m, otras) { var a = n(m.a), b = n(m.b); if (!m.sucs) return null; return (otras || []).filter(function (q) { var x = n(q.a), y = n(q.b); return q.id !== m.id && q.sucs === m.sucs && x !== null && y !== null && (y - x) + (b - a) >= .45 - 1e-6 && Math.min(Math.abs(x - b), Math.abs(a - y)) <= 3.001; }).sort(function (p, q) { return Math.abs(n(p.a) - a) - Math.abs(n(q.a) - a); })[0] || null; }
  // lo usual según la muestra y el SUCS
  function ensayosDe(t, sucs) { var fi = /^(ML|CL|MH|CH|OL|OH|CL-ML|PT)/.test(sucs || ''), cf = /[MC]$/.test(sucs || '') || fi, E = ['W', 'GR'].concat(cf || !sucs ? ['LL'] : [], ['Gs']); if (t === 'SH') E = E.concat(['PU', 'CD'], fi ? ['PER', 'CON'] : []); return SUELO.map(function (s) { return s[0]; }).filter(function (k) { return E.indexOf(k) >= 0; }); }

  /* ---------- Excel ---------- */
  function x(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cel(ref, s, v) { var a = '<c r="' + ref + '"' + (s ? ' s="' + s + '"' : ''); if (v === null || v === undefined || v === '') return a + '/>'; if (v && v.f) return a + '><f>' + x(v.f) + '</f><v>' + v.v + '</v></c>'; if (typeof v === 'number') return a + '><v>' + v + '</v></c>'; return a + ' t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; }
  function letra(i) { return i > 25 ? 'A' + String.fromCharCode(39 + i) : String.fromCharCode(65 + i); }
  function filasDe(xml) { var o = {}; xml.replace(/<row ([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g, function (t, a, b) { var r = +/\br="(\d+)"/.exec(a)[1], c = {}; (b || '').replace(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g, function (q, col, at) { var s = / s="(\d+)"/.exec(at); c[col] = { s: s ? s[1] : '', x: q }; return q; }); o[r] = { a: a, c: c, ini: t }; return t; }); return o; }
  function pon(xml, ref, v) { var re = new RegExp('<c r="' + ref + '"([^>]*?)(?:/>|>[\\s\\S]*?</c>)'); if (!re.test(xml)) return xml; return xml.replace(re, function (t, a) { var s = / s="(\d+)"/.exec(a); return cel(ref, s && s[1], v); }); }
  /* Reescribe la tabla desde la fila «de»: un bloque por sondaje, separados por la fila angosta gris, con los formatos de las filas de la plantilla.
     col = última columna de la tabla; B = [[fila {COL: valor}, …], …]; M = filas modelo {ini, med, fin, sep}; ant = última fila con bordes en la plantilla */
  function tabla(xml, de, col, B, M, ant) {
    var F = filasDe(xml), cols = [], out = {}, r = de, k0 = 1; for (var i = 1; letra(i) !== col; i++) cols.push(letra(i)); cols.push(col);
    var esta = function (c) { return cols.indexOf(c) >= 0; }, resto = function (q) { var f = F[q]; if (!f) return ''; return Object.keys(f.c).filter(function (c) { return !esta(c) && c !== 'A'; }).map(function (c) { return f.c[c].x; }).join(''); };
    var alto = function (h) { return 'customFormat="1" ht="' + h + '" customHeight="1"'; };
    B.forEach(function (L) {
      L.forEach(function (V, j) { var m = F[j === 0 ? M.ini : j === L.length - 1 ? M.fin : M.med].c, ls = Math.max(1, Math.ceil(String(V[col] || '').length / 30)); out[r] = '<row r="' + r + '" ' + alto(Math.max(15, 11.5 * ls + 3)) + '>' + cols.map(function (c) { return cel(c + r, m[c] && m[c].s, V[c]); }).join('') + resto(r) + '</row>'; r++; });
      var s = F[M.sep].c; out[r] = '<row r="' + r + '" ' + alto(5.25) + '>' + cols.map(function (c) { return cel(c + r, s[c] && s[c].s); }).join('') + resto(r) + '</row>'; r++;
    });
    // lo que sobraba de la tabla vacía queda como hoja en blanco
    for (; r <= ant; r++) out[r] = '<row r="' + r + '" ' + alto(15) + '>' + cols.map(function (c) { return cel(c + r, '1'); }).join('') + resto(r) + '</row>';
    var fin = r - 1, T = Object.keys(F).map(Number).concat(Object.keys(out).map(Number)).filter(function (q, i, a) { return a.indexOf(q) === i; }).sort(function (a, b) { return a - b; });
    return xml.replace(/<sheetData>[\s\S]*<\/sheetData>/, function () { return '<sheetData>' + T.map(function (q) { return out[q] || F[q].ini; }).join('') + '</sheetData>'; });
  }
  function serial(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(1899, 11, 30)) / 864e5) : null; }
  /* C = {proy, lugar, fecha (aaaa-mm-dd)}; S = [{cod, zona, suelo, roca: [...], tierra: [...]}] */
  async function excel(tpl, C, S) {
    var P = G.PermMotor, Z = await P.zipRead(tpl), te = new TextEncoder(), td = new TextDecoder(), H = {}, busca = function (nm) { return Z.filter(function (e) { return e.name === nm; })[0]; }, lee = async function (nm) { var e = busca(nm); return e ? td.decode(await P.entryBytes(e)) : ''; };
    var wb = await lee('xl/workbook.xml'), re = await lee('xl/_rels/workbook.xml.rels'), R = {}; re.replace(/<Relationship [^>]*>/g, function (t) { R[/Id="([^"]*)"/.exec(t)[1]] = /Target="([^"]*)"/.exec(t)[1]; return t; });
    wb.replace(/<sheet [^>]*>/g, function (t) { var nm = /name="([^"]*)"/.exec(t)[1], id = /r:id="([^"]*)"/.exec(t)[1], p = R[id]; if (p) p = p[0] === '/' ? p.slice(1) : 'xl/' + p; if (/^E\. *ROCA/i.test(nm)) H.roca = p; if (/^E\. *SUELO/i.test(nm)) H.suelo = p; return t; });
    if (!H.roca || !H.suelo) throw new Error('No encuentro las hojas «E. ROCAS» y «E. SUELOS» en la plantilla.');
    var st = await lee('xl/sharedStrings.xml'), xr = await lee(H.roca), xs = await lee(H.suelo), cab = function (q) { if (C.proy) q = pon(q, 'D1', C.proy); if (C.lugar) q = pon(q, 'D2', C.lugar); return pon(q, 'D4', serial(C.fecha)); }, k = 0;
    if (!/r="N20"/.test(xr) || !/r="Q14"/.test(xs)) throw new Error('La plantilla tiene otra distribución. Usa la original.');
    var br = S.filter(function (s) { return s.roca.length; }).map(function (s) { return s.roca.map(function (m) { k++; var a = n(m.a), b = n(m.b); return { B: k, C: s.zona, D: s.cod, E: m.lit, F: s.suelo, G: m.cod, H: a, I: b, K: m.t, L: m.esp, M: m.s3, N: m.obs, J: 1, _: [a, b] }; }); });
    var fr = 14; br.forEach(function (L) { L.forEach(function (V) { V.J = V._[0] === null || V._[1] === null ? '' : { f: 'I' + fr + '-H' + fr, v: r2(V._[1] - V._[0]) }; V.L = n(V.L) !== null && String(n(V.L)) === String(V.L).trim() ? n(V.L) : V.L; fr++; }); fr++; });
    k = 0; var bs = S.filter(function (s) { return s.tierra.length; }).map(function (s) { return s.tierra.map(function (m) { k++; var a = n(m.a), b = n(m.b), V = { B: k, C: s.zona, D: s.cod, E: m.sucs, F: etiqueta(m), G: a, H: b }; (m.e || []).forEach(function (q) { var c = suelo(q)[2]; if (c) V[c] = cuantos(m, q); }); V.Q = [(m.e || []).indexOf('CON') >= 0 ? 'Consolidación' + (cuantos(m, 'CON') > 1 ? ' (' + cuantos(m, 'CON') + ')' : '') : '', m.obs].filter(Boolean).join('. '); V._ = [a, b]; return V; }); });
    fr = 10; bs.forEach(function (L) { L.forEach(function (V) { V.I = V._[0] === null || V._[1] === null ? '' : { f: 'H' + fr + '-G' + fr, v: r2(V._[1] - V._[0]) }; fr++; }); fr++; });
    xr = cab(xr); xs = cab(xs); if (br.length) xr = tabla(xr, 14, 'N', br, { ini: 14, med: 15, fin: 20, sep: 21 }, 30); if (bs.length) xs = tabla(xs, 10, 'Q', bs, { ini: 10, med: 11, fin: 14, sep: 15 }, 18);
    var out = []; for (var i = 0; i < Z.length; i++) { var e = Z[i]; if (e.name === 'xl/calcChain.xml') continue; if (e.name === H.roca) e = await P.mkEntry(e.name, te.encode(xr)); else if (e.name === H.suelo) e = await P.mkEntry(e.name, te.encode(xs)); else if (e.name === 'xl/sharedStrings.xml') e = await P.mkEntry(e.name, te.encode(st.replace(/Triaxial indirecta/g, 'Tracción indirecta').replace(/triaxial indirecta/g, 'tracción indirecta').replace(/(<t[^>]*>)0\.50 *- *0\.60 *(?=<)/g, '$10.80 - 1.00 '))); else if (e.name === '[Content_Types].xml' || e.name === 'xl/_rels/workbook.xml.rels') e = await P.mkEntry(e.name, te.encode((await lee(e.name)).replace(/<(Override|Relationship) [^>]*calcChain[^>]*\/>/g, ''))); else if (e.name === 'xl/workbook.xml') e = await P.mkEntry(e.name, te.encode(wb.replace(/<calcPr[^>]*\/>/, '<calcPr calcId="191028" fullCalcOnLoad="1"/>'))); out.push(e); }
    return P.zipWrite(out);
  }
  G.Muestreo = { OBRAS: OBRAS, ETAPAS: ETAPAS, obra: obra, esfuerzos: esfuerzos, kpa: kpa, lista: lista, porUnidad: porUnidad, cuantos: cuantos, DIA: DIA, ROCA: ROCA, SUELO: SUELO, TIPOS: TIPOS, BASE: BASE, roca: roca, suelo: suelo, n: n, f2: f2, min: min, r2: r2, corridas: corridas, enDe: enDe, profSuelo: profSuelo, sucsEn: sucsEn, sugiere: sugiere, revisaRoca: revisaRoca, revisaSuelo: revisaSuelo, etiqueta: etiqueta, vecina: vecina, ensayosDe: ensayosDe, excel: excel };
})(typeof window !== 'undefined' ? window : globalThis);
