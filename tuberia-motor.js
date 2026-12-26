/* Tubería del piezómetro · motor: arma la lista de tubos desde el diseño, calcula dónde queda cada uno y llena el Excel de cálculo de tubería.
   El tubo 1 es el de más abajo. Se calcula desde el fondo hacia arriba: fondo − punta lápiz − tubo 1 − tubo 2 … Un resultado negativo es lo que sobra sobre el terreno.
   Funciona en el navegador y en node (para pruebas). */
(function (G) {
  'use strict';
  function n(v) { if (v === null || v === undefined || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function f2(v) { return v === null || v === undefined || !isFinite(v) ? '–' : (Math.abs(v) < .005 ? 0 : v).toFixed(2); }
  // lo que escribe el teclado: 5995 → 5.995 · 599 → 5.99 · 2985 → 2.985
  function medida(t) { t = String(t || '').trim().replace(',', '.'); if (/^\d{3,4}$/.test(t)) return t[0] + '.' + t.slice(1); return t; }
  function mediana(L) { if (!L.length) return null; var a = L.slice().sort(function (x, y) { return x - y; }), k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; }
  function rans(z) { return (z.ran || []).map(function (r) { return { a: n(r.a), b: n(r.b) }; }).filter(function (r) { return r.a !== null && r.b !== null && r.b > r.a; }).sort(function (p, q) { return p.a - q.a; }); }
  function nominal(z) { var m = mediana((z.tubos || []).map(function (t) { return n(t.m); }).filter(function (x) { return x > 0; })); return m !== null ? r3(m) : n(z.lt) || 6; }

  function calc(z) {
    var fo = n(z.fondo), pl = n(z.pl) || 0, nom = nominal(z), y = fo === null ? null : fo - pl, F = [], tot = pl, med = 0;
    (z.tubos || []).forEach(function (t, i) { var L = n(t.m), ok = L !== null && L > 0; if (ok) med++; else L = nom; var o = { i: i, n: i + 1, t: t.t === 'R' ? 'R' : 'C', L: L, ok: ok, bot: y, top: y === null ? null : y - L }; if (y !== null) y -= L; tot += L; F.push(o); });
    // grupos de arriba hacia abajo, como en el Excel
    var g = []; F.slice().reverse().forEach(function (o) { var u = g[g.length - 1]; if (u && u.t === o.t) { u.k++; u.bot = o.bot; u.de = o.n; } else g.push({ t: o.t, k: 1, top: o.top, bot: o.bot, de: o.n, a: o.n }); });
    // los que miden distinto del resto (más de 3 cm): pueden ser un error de lectura
    var md = mediana(F.filter(function (o) { return o.ok; }).map(function (o) { return o.L; })); F.forEach(function (o) { o.raro = o.ok && med >= 4 && Math.abs(o.L - md) > .03; });
    return { F: F, g: g, fondo: fo, pl: pl, nom: nom, md: md, med: med, C: F.filter(function (o) { return o.t === 'C'; }).length, R: F.filter(function (o) { return o.t === 'R'; }).length, tot: tot, sobra: y === null || !F.length ? null : -y };
  }
  // cuánto del tubo cae dentro de los tramos ranurados del diseño
  function dentro(top, bot, R) { return R.reduce(function (s, r) { return s + Math.max(0, Math.min(bot, r.b) - Math.max(top, r.a)); }, 0); }
  /* arma la lista hasta pasar el terreno con el sobrante pedido. Si ya hay medidas, se respetan (van con su número de tubo) */
  function armar(z) {
    var fo = n(z.fondo); if (fo === null || fo <= 0) return []; var R = rans(z), nom = nominal(z), min = n(z.min); if (min === null) min = .5; var y = fo - (n(z.pl) || 0), V = z.tubos || [], T = [];
    while (y > -min + 1e-9 && T.length < 400) { var v = V[T.length] || {}, L = n(v.m) || nom; T.push({ t: dentro(y - L, y, R) >= L / 2 ? 'R' : 'C', m: v.m || '' }); y -= L; }
    return T;
  }
  // compara cada tramo ranurado del diseño con lo que queda
  function compara(z, c) {
    var R = rans(z), g = c.g.filter(function (x) { return x.t === 'R' && x.top !== null; }), us = [], o = R.map(function (r) { var m = null, mx = 0; g.forEach(function (x, i) { var q = Math.min(x.bot, r.b) - Math.max(x.top, r.a); if (q > mx) { mx = q; m = i; } }); if (m !== null) us.push(m); var x = m === null ? null : g[m]; return { a: r.a, b: r.b, g: x, da: x ? x.top - r.a : null, db: x ? x.bot - r.b : null }; });
    return { L: o, mas: R.length ? g.filter(function (x, i) { return us.indexOf(i) < 0; }) : [] };
  }
  // cono invertido: de a a b metros sobre el ranurado más alto
  function cono(z, c) {
    var q = z.cono || {}; if (q.no) return null; var g = c.g.filter(function (x) { return x.t === 'R' && x.top !== null; })[0]; if (!g) return null; var a = n(q.a), b = n(q.b); if (a === null) a = 3; if (b === null) b = 4; if (b < a) { var t = a; a = b; b = t; }
    var top = g.top - b, bot = g.top - a, F = c.F.filter(function (o) { return o.top < bot - 1e-6 && o.bot > top + 1e-6; }); return { a: a, b: b, top: top, bot: bot, tubos: F.map(function (o) { return o.n; }), sobre: g.top };
  }
  // largo de tubería ya armada con k tubos (hasta la punta)
  function metida(c, k) { return c.F.slice(0, k).reduce(function (s, o) { return s + o.L; }, c.pl); }

  /* ---------- Excel: las mismas filas, columnas y fórmulas del cálculo de tubería, una hoja por piezómetro ---------- */
  function x(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hoja(xml, z) {
    var c = calc(z), k = cono(z, c), r = 30, S = '', M = [], tx = function (ref, s, t) { return '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + x(t) + '</t></is></c>'; }, nu = function (ref, s, v) { return '<c r="' + ref + '" s="' + s + '"><v>' + v + '</v></c>'; };
    S += '<row r="28">' + tx('D28', 2, 'Numeración') + tx('E28', 2, 'Medida') + '</row><row r="29"><c r="D29" s="2"/><c r="E29" s="2"/></row>';
    c.g.forEach(function (g) {
      var r0 = r, r1 = r + g.k - 1;
      for (var i = 0; i < g.k; i++, r++) { var o = c.F[g.a - 1 - i]; S += '<row r="' + r + '">' + (i ? '<c r="B' + r + '" s="' + (r === r1 ? 9 : 8) + '"/>' : nu('B' + r, g.k > 1 ? 7 : 3, g.k)) + tx('C' + r, 2, o.t === 'R' ? 'Ranurado' : 'Ciego') + nu('D' + r, 3, o.n) + (o.ok ? nu('E' + r, 4, o.L) : '<c r="E' + r + '" s="4"/>') + '<c r="F' + r + '" s="5"><f>F' + (r + 1) + '-E' + r + '</f>' + (o.top === null ? '' : '<v>' + o.top + '</v>') + '</c>' + (k && k.tubos[0] === o.n ? tx('H' + r, 1, 'de ' + String(k.a) + ' a ' + String(k.b) + 'mt se coloca el cono invertido') : '') + '</row>'; }
      if (g.k > 1) M.push('B' + r0 + ':B' + r1);
    });
    // la punta y, dos filas más abajo, el fondo
    S += '<row r="' + r + '">' + tx('C' + r, 10, 'Punta Lapiz') + '<c r="D' + r + '" s="11"/>' + nu('E' + r, 4, c.pl) + '<c r="F' + r + '" s="5"><f>F' + (r + 2) + '-E' + r + '</f>' + (c.fondo === null ? '' : '<v>' + (c.fondo - c.pl) + '</v>') + '</c></row>'; M.push('C' + r + ':D' + r);
    S += '<row r="' + (r + 2) + '">' + (c.fondo === null ? '' : nu('F' + (r + 2), 2, c.fondo)) + '</row>';
    return xml.replace(/<dimension ref="[^"]*"\/>/, '<dimension ref="B28:H' + (r + 2) + '"/>').replace('<sheetData/>', '<sheetData>' + S + '</sheetData><mergeCells count="' + M.length + '">' + M.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>');
  }
  function nomHoja(t, us) { var b = String(t || 'PIEZ').replace(/[\\\/?*\[\]:]/g, '-').slice(0, 28), s = b, k = 2; while (us.indexOf(s.toLowerCase()) >= 0) s = b + ' ' + k++; us.push(s.toLowerCase()); return s; }
  async function excel(tpl, L) {
    var Z = await G.PermMotor.zipRead(tpl), te = new TextEncoder(), td = new TextDecoder(), D = {}, us = []; for (var i = 0; i < Z.length; i++) if (/workbook\.xml|sheet1\.xml$|Content_Types/.test(Z[i].name)) D[Z[i].name] = td.decode(await G.PermMotor.entryBytes(Z[i]));
    var m = D['xl/worksheets/sheet1.xml'], out = Z.filter(function (e) { return !D[e.name]; }), sh = '', rel = '', ct = '';
    for (var j = 0; j < L.length; j++) { var nm = 'xl/worksheets/sheet' + (j + 1) + '.xml'; out.push(await G.PermMotor.mkEntry(nm, te.encode(hoja(m, L[j])))); sh += '<sheet name="' + x(nomHoja(L[j].n, us)) + '" sheetId="' + (j + 1) + '" r:id="rIdT' + (j + 1) + '"/>'; rel += '<Relationship Id="rIdT' + (j + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (j + 1) + '.xml"/>'; ct += '<Override PartName="/' + nm + '" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }
    D['xl/workbook.xml'] = D['xl/workbook.xml'].replace(/<sheets>.*?<\/sheets>/, '<sheets>' + sh + '</sheets>').replace(/<calcPr[^>]*\/>/, '<calcPr calcId="191028" fullCalcOnLoad="1"/>');
    D['xl/_rels/workbook.xml.rels'] = D['xl/_rels/workbook.xml.rels'].replace(/<Relationship [^>]*worksheets\/sheet1\.xml[^>]*\/>/, '').replace('</Relationships>', rel + '</Relationships>');
    D['[Content_Types].xml'] = D['[Content_Types].xml'].replace(/<Override PartName="\/xl\/worksheets\/sheet1\.xml"[^>]*\/>/, '').replace('</Types>', ct + '</Types>');
    var ini = []; for (var q of ['[Content_Types].xml', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels']) ini.push(await G.PermMotor.mkEntry(q, te.encode(D[q])));
    return G.PermMotor.zipWrite(ini.concat(out));
  }
  function resumen(z, cod) {
    var c = calc(z), k = cono(z, c), L = ['Tubería ' + (z.n || '') + (cod ? ' (' + cod + ')' : ''), 'Fondo: ' + f2(c.fondo) + ' m, con punta lápiz de ' + f2(c.pl) + ' m.', 'Tubos: ' + c.F.length + ' (' + c.C + ' ciegos y ' + c.R + ' ranurados).', '', 'De arriba hacia abajo:'];
    c.g.forEach(function (g) { L.push('* ' + (g.top < 0 ? '+' + f2(-g.top) : f2(g.top)) + ' a ' + f2(g.bot) + ' m: ' + (g.t === 'R' ? 'ranurado' : 'ciego') + ', ' + g.k + (g.k === 1 ? ' tubo' : ' tubos') + '.'); });
    if (c.sobra !== null) L.push('', c.sobra >= 0 ? 'Sobra ' + f2(c.sobra) + ' m sobre el terreno.' : 'Falta tubería: la última queda a ' + f2(-c.sobra) + ' m bajo el terreno.'); if (k) L.push('Cono invertido entre ' + f2(k.top) + ' y ' + f2(k.bot) + ' m.'); if (c.med < c.F.length) L.push('Faltan medir ' + (c.F.length - c.med) + ' tubos.');
    return L.join('\n');
  }
  G.Tuberia = { n: n, f2: f2, medida: medida, calc: calc, armar: armar, compara: compara, cono: cono, metida: metida, rans: rans, nominal: nominal, excel: excel, resumen: resumen };
})(typeof window !== 'undefined' ? window : globalThis);
