/* SPT, LPT y tubo Shelby en sondajes: cálculos y llenado del Excel de cada formato.
   e.t = 'SPT' | 'LPT' | 'SH'. Los golpes van por pulgada (18). Del formato solo cambian las fórmulas que Juan autorizó (ver excel). */
(function (G) {
  'use strict';
  var PM = function () { return G.PermMotor; };
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function f2(x) { return x === null || x === undefined ? '' : (+x).toFixed(2); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function dd(v) { return String(parseInt(v, 10) || 1).padStart(2, '0'); }

  /* ---------- golpes ---------- */
  /* Rechazo según ASTM D1586: 50 golpes en un tramo de 6", 100 en total o 10 seguidos sin avance (este se marca a mano).
     e.rp = pulgada donde se paró, si el ensayo no llegó a 18" */
  function golpes(e) {
    var g = [], i, T = [0, 0, 0], ll = [0, 0, 0], tot = 0, rec = null, u = 0; for (i = 0; i < 18; i++) { var x = n((e.g || [])[i]); g.push(x); if (x !== null) { T[Math.floor(i / 6)] += x; ll[Math.floor(i / 6)]++; tot += x; u = i + 1; if (!rec && T[Math.floor(i / 6)] >= 50) rec = { p: i + 1, por: '50 golpes en el tramo de ' + ['1 a 6"', '7 a 12"', '13 a 18"'][Math.floor(i / 6)] }; else if (!rec && tot >= 100) rec = { p: i + 1, por: '100 golpes en total' }; } }
    var rp = n(e.rp), falta = []; for (i = 0; i < (rp || 18); i++) if (g[i] === null) falta.push(i + 1);
    var R = { g: g, T: T, N1: T[0], N2: T[1], N3: T[2], tot: tot, u: u, sug: rec, cerrado: rp !== null && rp >= 1, rp: rp, falta: falta }; R.completo = !falta.length && u > 0;
    R.rechazo = R.cerrado || (R.completo && T[1] + T[2] > 50); R.N = !R.completo ? null : R.cerrado && rp < 18 ? 'R' : T[1] + T[2] > 50 ? 'R' : T[1] + T[2]; R.tx = R.N === null ? '' : R.N === 'R' ? 'R (' + (T[1] + T[2] || T[0]) + ')' : String(R.N); // con rechazo: R y, entre paréntesis, los golpes contados
    return R;
  }
  // penetración real en metros: 18" o hasta donde se paró
  function avance(e) { var rp = n(e.rp); return rp !== null && rp >= 1 && rp < 18 ? r2(rp * .0254) : .45; }
  // «22 – 50/8 cm»: tramos completos y el incompleto
  function anota(e) { var R = golpes(e), o = [], rp = R.cerrado ? R.rp : 18; for (var k = 0; k < 3; k++) { if (rp <= k * 6) break; var p = Math.min(6, rp - k * 6); o.push(p < 6 || (R.cerrado && rp === (k + 1) * 6 && R.T[k] >= 50) ? R.T[k] + '/' + Math.round(p * 2.54) + ' cm' : R.T[k]); } return o.join(' – '); }
  function comentario(e) { var R = golpes(e); return R.cerrado ? 'Rechazo en la ' + R.rp + '"' : R.N === 'R' ? 'Rechazo: más de 50 golpes' : 'Normal'; }

  /* ---------- barras ---------- */
  function barras(e) { var a = n(e.b3) || 0, b = n(e.b15) || 0, c = n(e.b1) || 0, d = n(e.b05) || 0; return { L: r2(a * 3.05 + b * 1.5 + c + d * .5), hay: a + b + c + d > 0, kg: r2((n(e.p3) || 0) * a + (n(e.p15) || 0) * b + (n(e.p1) || 0) * c + (n(e.p05) || 0) * d + (n(e.pc) || 0)) }; }

  /* ---------- (N1)60 según Youd (2001): CB con el diámetro del pozo y CN hasta 1.7 ---------- */
  function cr(L) { return L <= 3 ? .75 : L <= 4 ? .8 : L <= 6 ? .85 : L <= 10 ? .95 : 1; }
  function cb(d) { return d === null || d <= 115 ? 1 : d <= 150 ? 1 + .05 * (d - 115) / 35 : d <= 200 ? 1.05 + .1 * (d - 150) / 50 : 1.15; }
  function corr(e) {
    var R = golpes(e), a = n(e.desde), b = n(e.hasta), g = n(e.gam), er = n(e.er), gw = e.seco ? null : n(e.gw); if (a === null || b === null || g === null || er === null) return null;
    var z = (a + b) / 2, sv = g * z, u = gw === null || z <= gw ? 0 : 9.81 * (z - gw), sp = sv - u; if (sp <= 0) return null; var N = R.N === null ? null : R.N2 + R.N3, ce = er / 60, CR = cr(b), CN = Math.sqrt(100 / sp), k = ce * CR, c = cb(n(e.cd));
    var o = { z: z, sv: sv, u: u, sp: sp, CE: ce, CR: CR, CB: c, CS: 1, CN: Math.min(1.7, CN) }; if (N !== null && R.N !== 'R') { o.N60 = N * k * c; o.N1 = o.N60 * o.CN; } return o;
  }
  // peso unitario por SUCS y compacidad (Casagrande, 1948; la tabla 6 del formato): [N desde el que cambia a densa, a media], γ seco kN/m³ densa, media, suelta, y relación de vacíos. El corte entre media y densa va a la mitad de los N de la tabla
  var GAMA = { GW: [72, 28, 22.1, 20.8, 19.7, .22, .28, .36], GP: [60, 20, 20.4, 19.2, 18.3, .33, .39, .47], SW: [50, 15, 18.9, 17.9, 17, .43, .49, .57], SP: [40, 10, 17.6, 16.7, 15.9, .52, .6, .65], SM: [35, 8, 16.5, 15.5, 14.9, .62, .74, .8], ML: [28, 4, 14.9, 14.1, 13.5, .8, .9, 1] };
  function gama(e) { var s = String(e.sucs || '').toUpperCase().split('-')[0], q = GAMA[s] || (/^G[MC]/.test(s) ? GAMA.GP : s === 'SC' ? GAMA.SM : null), R = golpes(e); if (!q || R.N === null) return null; var N = R.N === 'R' ? 99 : R.N, k = N >= q[0] ? 0 : N >= q[1] ? 1 : 2; return { com: ['densa', 'media', 'suelta'][k], seco: q[2 + k], sat: Math.round((q[2 + k] + 9.81 * q[5 + k] / (1 + q[5 + k])) * 10) / 10 }; }
  function estado(N, sucs) { // compacidad o consistencia
    if (N === null) return ''; var s = String(sucs || '').toUpperCase(), fino = /^(ML|CL|MH|CH|OL|OH|PT)/.test(s); if (N === 'R') return fino ? 'dura' : 'muy densa';
    return fino ? N < 2 ? 'muy blanda' : N < 4 ? 'blanda' : N < 8 ? 'media' : N < 15 ? 'firme' : N < 30 ? 'muy firme' : 'dura' : N < 4 ? 'muy suelta' : N < 10 ? 'suelta' : N < 30 ? 'medianamente densa' : N <= 50 ? 'densa' : 'muy densa';
  }

  /* ---------- Shelby ---------- */
  function shelby(e) {
    var a = n(e.desde), b = n(e.hasta), av = a !== null && b !== null && b > a ? r2(b - a) : null, re = n(e.rec), D = n(e.dt), kg = n(e.kg), o = { av: av, pc: av && re !== null ? re / 100 / av * 100 : null };
    if (kg && re && D) { var ar = Math.PI * Math.pow(D - .33, 2) / 4; o.den = kg * 1000 / (ar * re); } // pared de 1.65 mm: el suelo va por dentro
    if (av && D) o.rel = av * 100 / D; return o;
  }

  /* ---------- revisar ---------- */
  function tiempo(e, p) { var d = new Date(), h = d.getFullYear() + '-' + dd(d.getMonth() + 1) + '-' + dd(d.getDate()), a = hora(e.hIni), b = hora(e.hFin); if (/^\d{4}-/.test(e.fecha || '') && e.fecha.slice(0, 10) > h) p('av', 'La fecha ' + dmy(e.fecha) + ' todavía no llega.', 'datos'); if (a !== null && b !== null) { var t = Math.round(((b - a + 1) % 1) * 24 * 10) / 10; if (t > 5) p('av', 'De ' + e.hIni + ' a ' + e.hFin + ' son ' + Math.round(t) + ' horas. Revisa las horas.', 'datos'); } }
  function revisa(e, otras) {
    var A = [], a = n(e.desde), b = n(e.hasta), p = function (k, t, d) { A.push([k, t, d]); }, nm = e.t === 'SH' ? 'Shelby' : e.t; if (a === null || b === null) p('mal', 'Falta el tramo.', 'datos'); else if (b <= a) p('mal', '«Hasta» debe ser mayor que «Desde».', 'datos');
    if (a !== null && b !== null) (otras || []).forEach(function (q) { var x = n(q.desde), y = n(q.hasta); if (q.id !== e.id && x !== null && y !== null && Math.min(b, y) - Math.max(a, x) > .01) p('mal', 'Se cruza con ' + (q.t === 'SH' ? 'Shelby' : q.t) + '-' + dd(q.num) + ', de ' + f2(x) + ' a ' + f2(y) + ' m.', 'datos'); });
    if (!e.seco && (e.gw == null || String(e.gw).trim() === '')) p('av', 'Falta el nivel de agua. Si no hay, marca «Sin agua».', 'datos');
    if (e.t === 'SH') {
      var S = shelby(e); if (n(e.rec) === null) p('av', 'Falta la recuperación.', 'empuje'); else if (S.pc !== null && S.pc > 100.5) p('av', 'Recuperó ' + Math.round(S.pc) + ' %: el suelo se expandió o entró derrumbe. Anótalo.', 'empuje'); else if (S.pc !== null && S.pc < 70) p('av', 'Recuperó ' + Math.round(S.pc) + ' %. Con menos de 70 % conviene repetir un poco más abajo.', 'empuje');
      if (S.rel > 15) p('av', 'Se empujó más de 15 veces el diámetro: la muestra se puede comprimir.', 'empuje'); var es = n(e.esp); if (n(e.dt) !== null && (n(e.dt) < 4.5 || n(e.dt) > 13)) p('av', 'El tubo mide ' + e.dt + ' cm de diámetro. El de 3" mide 7.62 cm.', 'datos'); if (n(e.psi) > 3000) p('av', 'La presión de empuje es ' + e.psi + ' psi. Revisa la unidad.', 'empuje'); tiempo(e, p); if (es !== null && es < 5) p('av', 'Esperó ' + es + ' min. En suelo blando se esperan de 5 a 30 min antes de sacar el tubo.', 'empuje');
      if (S.den && (S.den < 1.4 || S.den > 2.4)) p('av', 'Con ' + e.kg + ' kg la densidad sale ' + f2(S.den) + ' g/cm³. Un suelo suele estar entre 1.5 y 2.2. Revisa el peso, el diámetro o la recuperación.', 'empuje'); if (/^G/i.test(e.sucs || '')) p('av', 'El Shelby no va en grava: el tubo se dobla o la muestra sale alterada.', 'muestra'); return A;
    }
    var R = golpes(e), B = barras(e); if (!R.u) p('mal', 'Faltan los golpes.', 'golpes'); else if (R.falta.length) p('mal', 'Falta la pulgada ' + (R.falta.length > 3 ? R.falta[0] + ' y ' + (R.falta.length - 1) + ' más' : R.falta.join(', ')) + '. Si hubo rechazo, márcalo.', 'golpes');
    if (R.sug && !R.cerrado && R.sug.p < 18 && R.u >= R.sug.p) p('av', 'Llegó a rechazo en la pulgada ' + R.sug.p + ' (' + R.sug.por + ').', 'golpes');
    if (a !== null && b !== null && b > a && R.u && Math.abs(b - a - avance(e)) > .03) p('av', 'El tramo mide ' + f2(b - a) + ' m y ' + (R.cerrado && R.rp < 18 ? 'la cuchara entró ' : 'el ensayo es de ') + f2(avance(e)) + ' m.', 'datos');
    if (B.hay && b !== null && B.L + .8 < b) p('av', 'Las barras suman ' + f2(B.L) + ' m y el ensayo termina a ' + f2(b) + ' m. Cuenta de nuevo.', 'datos'); // la cuchara con su cabezal mide unos 0.80 m
    var re = n(e.rec); if (re === null) p('av', 'Falta la recuperación.', 'muestra'); else if (re > Math.round((b - a) * 100) + 3) p('av', 'Recuperó más de lo que entró. Puede ser derrumbe.', 'muestra'); else if (re === 0) p('av', 'Sin recuperación: el N vale igual. Anótalo e intenta sacar muestra otra vez.', 'muestra');
    var ca = n(e.car); if (ca !== null && Math.abs(ca - 30) > 1) p('av', 'La caída es de ' + ca + '". La norma pide 30" (76 cm), con 1" de tolerancia.', 'datos'); if (e.t === 'SPT' && n(e.em) !== null && Math.abs(n(e.em) - 63.5) > 1) p('av', 'El martillo del SPT pesa 63.5 kg.', 'datos');
    if (e.t === 'SPT' && /^G/i.test(e.sucs || '')) p('av', 'En grava el N del SPT sale alto. Conviene el LPT.', 'muestra'); if (!e.sucs) p('av', 'Falta el SUCS.', 'muestra');
    // valores raros
    var db = n(e.db), cd = n(e.cd), sp = e.t === 'SPT', em = n(e.em); if (db !== null && cd !== null && cd <= db) p('av', 'El pozo mide ' + e.cd + ' mm y las barras ' + e.db + ' mm: no entrarían.', 'datos'); else if (sp && cd !== null && (cd < 56 || cd > 162)) p('av', 'El pozo mide ' + e.cd + ' mm. La norma del SPT pide de 56 a 162 mm.', 'datos'); if (sp && cd === null) p('av', 'Falta el diámetro del pozo: sin él, el Excel no corrige el N.', 'datos');
    if (!sp && em !== null && (em < 100 || em > 170)) p('av', 'El martillo pesa ' + e.em + ' kg. En tu formato del LPT es de 136 kg.', 'datos');
    if (sp) { var er = n(e.er), ga = n(e.gam); if (er !== null && e.ana === 'No' && er !== 60) p('av', 'Dice que no se midió la energía, pero usa ' + e.er + ' %. Sin medir, va 60 %.', 'result'); else if (er !== null && (er < 40 || er > 100)) p('av', 'La energía es de ' + e.er + ' %. Lo usual es de 45 a 95 %.', 'result'); if (ga !== null && (ga < 13 || ga > 25)) p('av', 'El peso específico es ' + e.gam + ' kN/m³. Un suelo suele estar entre 14 y 23.', 'result'); }
    var r = R.g; for (var i = 0; i < R.u; i++) { if (r[i] === null || r[i] < 12 || (R.cerrado && i >= R.rp - 2)) continue; var ve = r.slice(Math.max(0, i - 2), i).concat(r.slice(i + 1, i + 3)).filter(function (x) { return x !== null; }).sort(function (x, y) { return x - y; }), me = ve[ve.length >> 1]; if (ve.length > 1 && r[i] > 4 * Math.max(1, me)) { p('av', 'La pulgada ' + (i + 1) + ' tiene ' + r[i] + ' golpes y las vecinas cerca de ' + me + '. ¿Es un error al escribir?', 'golpes'); break; } }
    tiempo(e, p); return A;
  }

  /* ---------- Excel ---------- */
  var td = new TextDecoder(), te = new TextEncoder();
  function serie(iso) { if (!/^\d{4}-\d\d-\d\d/.test(iso || '')) return null; var p = iso.split('-'); return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2].slice(0, 2)) - Date.UTC(1899, 11, 30)) / 864e5); }
  function hora(h) { var m = /^(\d{1,2}):(\d\d)/.exec(h || ''); return m ? (+m[1] * 60 + +m[2]) / 1440 : null; }
  function dmy(iso) { return /^\d{4}-\d\d-\d\d/.test(iso || '') ? iso.slice(8, 10) + '-' + iso.slice(5, 7) + '-' + iso.slice(0, 4) : ''; }
  function tx(v) { v = v == null ? '' : String(v).trim(); return v || null; }
  async function lee(L, p) { L.extra = L.extra || {}; return L.extra[p] != null ? L.extra[p] : L.leer(p); }
  // «SPT-01 modelo» pasa a llamarse como el ensayo, también dentro de las fórmulas
  async function renombra(buf, re, a) {
    var P = PM(), L = P.zipRead(buf), o = []; for (var i = 0; i < L.length; i++) { var e = L[i]; if (/^xl\/(workbook\.xml|worksheets\/sheet\d+\.xml|charts\/chart\d+\.xml)$/.test(e.name)) { var s = td.decode(await P.entryBytes(e)), t = s.replace(re, a); if (t !== s) e = await P.mkEntry(e.name, te.encode(t)); } o.push(e); } return P.zipWrite(o).arrayBuffer();
  }
  /* la opción elegida lleva la X del formato: se copia el estilo de cada celda con o sin las diagonales */
  async function marca(L, hoja, fila, val) {
    var C = [['BL', 'Buena'], ['BN', 'Regular'], ['BQ', 'Mala']], S = L.sheets[hoja], st = await lee(L, 'xl/styles.xml'), bs = /<borders[^>]*>([\s\S]*?)<\/borders>/.exec(st), B = bs[1].match(/<border(?: [^>]*)?\/>|<border(?: [^>]*)?>[\s\S]*?<\/border>/g), xs = /<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/.exec(st), X = xs[1].match(/<xf [^>]*?\/>|<xf [^>]*?[^\/]>[\s\S]*?<\/xf>/g);
    var nb = B.length, nx = X.length, mB = [], mX = []; C.forEach(function (c) {
      var ce = S.cells[c[0] + fila], s = +(/ s="(\d+)"/.exec(ce.attrs) || [0, 0])[1], xf = X[s], b = B[+/borderId="(\d+)"/.exec(xf)[1]], quiere = c[1] === val, tiene = / diagonalUp="1"| diagonalDown="1"/.test(b); if (quiere === tiene) return;
      b = b.replace(/ diagonal(Up|Down)="[^"]*"/g, '').replace(/<diagonal[^>]*\/>|<diagonal[^>]*>[\s\S]*?<\/diagonal>/, ''); if (quiere) b = b.replace(/^<border/, '<border diagonalUp="1" diagonalDown="1"').replace(/<\/border>$/, '<diagonal style="thin"><color auto="1"/></diagonal></border>').replace(/(<vertical[\s\S]*?)(<diagonal[\s\S]*<\/diagonal>)/, '$2$1');
      mB.push(b); xf = xf.replace(/borderId="\d+"/, 'borderId="' + (nb + mB.length - 1) + '"'); if (!/applyBorder/.test(xf)) xf = xf.replace(/^<xf /, '<xf applyBorder="1" '); mX.push(xf); ce.attrs = ce.attrs.replace(/ s="\d+"/, ' s="' + (nx + mX.length - 1) + '"'); ce.cambio = true; if (ce.v == null) ce.v = c[1]; });
    if (!mB.length) return; st = st.replace(bs[0], bs[0].replace(/count="\d+"/, 'count="' + (nb + mB.length) + '"').replace('</borders>', mB.join('') + '</borders>')).replace(xs[0], xs[0].replace(/count="\d+"/, 'count="' + (nx + mX.length) + '"').replace('</cellXfs>', mX.join('') + '</cellXfs>')); L.extra['xl/styles.xml'] = st;
  }
  /* foto en su recuadro: sale la que hubiera (si se usa una plantilla propia) y entra la del ensayo. caja en columnas y filas desde 1 */
  async function foto(L, hoja, F, caja, letrero) {
    var S = L.sheets[hoja], rel = await lee(L, S.path.replace('worksheets/', 'worksheets/_rels/') + '.rels'), p = 'xl/drawings/' + /drawings\/(drawing\d+\.xml)"/.exec(rel)[1], D = await lee(L, p);
    D = D.replace(/<(xdr:(?:twoCellAnchor|oneCellAnchor))[^>]*>[\s\S]*?<\/\1>/g, function (a) {
      var c = +/<xdr:col>(\d+)/.exec(a)[1] + 1, r = +/<xdr:row>(\d+)/.exec(a)[1] + 1, t = (a.match(/<a:t>[^<]*/g) || []).map(function (x) { return x.slice(5); }).join(''); if (c < caja.c0 || c > caja.c1 || r < caja.f0 || r > caja.f1) return a;
      if (/<xdr:pic[ >]/.test(a)) return ''; if (!F.length) return ''; if (/POZO/.test(t)) { var k = 0; return a.replace(/<a:p>[\s\S]*?<\/a:p>|<a:p\/>/g, function (q) { var l = letrero[k++]; if (l == null) return q; var v = 0; return q.replace(/<a:r>[\s\S]*?<\/a:r>/g, function (r3) { return v++ ? '' : r3.replace(/<a:t>[^<]*<\/a:t>|<a:t\/>/, function () { return '<a:t>' + String(l).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</a:t>'; }); }); }); }
      if (letrero && letrero.fle === 'no') return ''; if (letrero && letrero.fle === 'der') return a.replace(/<a:t>(inicio|Fin)<\/a:t>/i, function (m, w) { return '<a:t>' + (/fin/i.test(w) ? 'inicio' : 'Fin') + '</a:t>'; }); return a; });
    L.extra[p] = D; if (!F.length) return; var antes = (D.match(/<xdr:(?:two|one)CellAnchor/g) || []).length; await G.CalMotor.imagenes(L, hoja, G.CalMotor.reparte(F, caja));
    // la foto va debajo del letrero y las flechas
    if (letrero) { D = L.extra[p]; var A = D.match(/<(xdr:(?:twoCellAnchor|oneCellAnchor))[^>]*>[\s\S]*?<\/\1>/g), cab = D.slice(0, D.indexOf(A[0])); L.extra[p] = cab + A.slice(antes).concat(A.slice(0, antes)).join('') + '</xdr:wsDr>'; }
  }
  // letra base del libro: con ella Excel mide el ancho de las columnas
  async function letra(L) { var st = await lee(L, 'xl/styles.xml'), f = /<font>[\s\S]*?<\/font>/.exec(st)[0], sz = +(/<sz val="([\d.]+)"/.exec(f) || [0, 11])[1], nm = (/<name val="([^"]*)"/.exec(f) || [0, ''])[1]; L.mdw = /helv|arial/i.test(nm) ? Math.round(sz * 4 / 3 * .556) : Math.round(sz / 11 * 7); }
  function pon(L, h, O) { Object.keys(O).forEach(function (r) { PM().fijar(L, h, r, O[r]); }); }
  // C = {cod, proy, contr}; fotos = [{b, w, h}]
  async function excel(buf, C, e, fotos) {
    var P = PM(), no = (e.t === 'SH' ? 'SHELBY' : e.t) + '-' + dd(e.num), L, h, a = n(e.desde), b = n(e.hasta), na = e.seco ? 'Seco' : n(e.gw); fotos = fotos || [];
    if (e.t === 'SH') {
      L = await P.abrir(await renombra(buf, /SHELBY-01(?=['"!])/g, no)); h = L.orden[0]; await letra(L); var fh = function (f, q) { return tx([dmy(f), q].filter(Boolean).join('\n')); }, S = shelby(e);
      pon(L, h, { O2: tx(C.proy), BN2: tx(C.cod), BQ3: n(e.num), C4: a, P4: b, AJ4: na, BE4: fh(e.fecha, e.hIni), BI4: fh(e.fechaF || e.fecha, e.hFin), BO4: tx(e.qc), D5: S.av, AD5: n(e.rec) === null ? null : n(e.rec) / 100, BE5: n(e.psi), BJ5: n(e.dt), BO5: tx(e.qa), K6: n(e.seg), AZ6: n(e.esp), BO6: n(e.kg), A10: tx(e.desc), C28: tx(C.contr), AH28: tx(e.sup), BG28: tx(e.per), BM28: tx(e.maq) });
      await foto(L, h, fotos, { c0: 52, f0: 10, c1: 70, f1: 27 }, null);
    } else {
      L = await P.abrir(await renombra(buf, new RegExp(e.t + '-01 modelo', 'g'), no)); h = no; await letra(L); var R = golpes(e), sp = e.t === 'SPT', f = sp ? 36 : 35, V = {}, i;
      V = { Y2: tx(C.proy), BO2: tx(C.cod), BR3: n(e.num), C4: a, I4: b, AB4: na, AW4: serie(e.fecha), BG4: hora(e.hIni), B5: 'Supervisor QC' + (tx(C.contr) ? ' (' + tx(C.contr) + ')' : ''), E5: tx(e.qc), AW5: tx(e.qa), D6: n(e.em), AA6: n(e.db), AQ6: tx(e.cs), BI6: n(e.cd), BQ6: n(e.car), D7: n(e.b3), L7: n(e.b15), U7: n(e.b1), AD7: n(e.b05), AQ7: n(e.pc), BC7: n(e.p3), BI7: n(e.p15), BM7: n(e.p1), BS7: n(e.p05), D30: n(e.rec), F30: tx(e.desc), AR34: tx(e.sucs), BJ32: tx(e.dm), BJ33: tx(e.ana), BO32: tx(e.tm), BM33: tx(e.nota), BJ34: tx([R.cerrado ? comentario(e) + ': ' + anota(e) + '.' : '', e.obs].filter(Boolean).join(' ')) };
      for (i = 0; i < 18; i++) V['C' + (11 + i)] = R.g[i]; V['D' + f] = tx(C.contr); V['AI' + f] = tx(e.sup); V['BH' + f] = tx(e.per); V['BN' + f] = tx(e.maq); if (sp) { V.CA4 = n(e.gam); V.CF4 = n(e.er); } pon(L, h, V);
      /* cambios al formato autorizados por Juan el 26/12/2026: con rechazo, «R (golpes)» en SPT y LPT; en el SPT, CB con el diámetro del pozo (antes, el de las barras) y CN hasta 1.7 */
      if (R.N === 'R') { P.fijarFormula(L, h, 'D34', '"R ("&IF(C32+C33>0,C32+C33,C31)&")"'); if (sp) P.fijarFormula(L, h, 'D35', 'IF(ISNUMBER(D34),IF(CM4>50,"R",CM4),"R")'); }
      if (sp) { P.fijarFormula(L, h, 'CI4', 'IF(BI6<30,"Valor no válido",IF(BI6<=115,1,IF(BI6<=150,1+0.05*(BI6-115)/35,IF(BI6<=200,1.05+0.1*(BI6-150)/50,1.15))))'); P.fijarFormula(L, h, 'CL4', 'MIN(1.7,SQRT($CK$1/CD4))'); }
      await marca(L, h, 4, e.cm); await marca(L, h, 5, e.cba);
      var s = L.orden.filter(function (q) { return /summary/i.test(q); })[0]; if (s) {
        P.fijar(L, s, 'A3', sp ? 'Standard Penetration Test ' + dd(e.num) : 'LPT Test ' + dd(e.num)); P.fijar(L, s, 'T3', comentario(e)); if (sp) { P.fijar(L, s, 'S3', n(e.b05)); if (R.N === 'R') P.fijarFormula(L, s, 'L3', "'" + h + "'!D34"); }
        // en el LPT esta fila venía con #REF!: se une a la hoja del ensayo, igual que en el SPT
        else { var M = { B: 'AW4', C: 'BG4', D: 'BR3', E: 'C4', F: 'I4', G: 'D29', H: 'D30', I: 'C31', J: 'C32', K: 'C33', L: 'D34', M: 'AR34', N: 'AB4', O: 'D7', P: 'L7', Q: 'U7', R: 'AD7' }; Object.keys(M).forEach(function (k) { P.fijarFormula(L, s, k + '3', "'" + h + "'!" + M[k]); }); P.fijar(L, s, 'S3', tx(e.ana)); }
      }
      var let_ = sp ? null : [no, 'POZO:  ' + (C.cod || ''), 'DE: ' + f2(a) + 'm', 'A: ' + f2(b) + 'm', 'Recp: ' + (n(e.rec) === null ? '' : f2(n(e.rec) / 100) + 'm'), 'Fecha: ' + dmy(e.fecha) + '  Hora: ' + (e.hIni ? e.hIni + 'hrs' : '')]; if (let_) let_.fle = e.fle || 'izq'; await foto(L, h, fotos, { c0: 57, f0: 11, c1: 71, f1: 30 }, let_);
    }
    var g = await P.guardar(L); return { blob: g.blob, book: g.book, hoja: h };
  }
  G.SueloMotor = { n: n, f2: f2, dd: dd, golpes: golpes, avance: avance, anota: anota, comentario: comentario, barras: barras, corr: corr, gama: gama, estado: estado, shelby: shelby, revisa: revisa, excel: excel, dmy: dmy };
})(typeof window !== 'undefined' ? window : globalThis);
