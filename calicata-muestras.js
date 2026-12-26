/* Muestras de calicatas: tipos, ensayos de laboratorio que se piden y el Excel «Lista de muestras» con sus rótulos.
   No es un formato de Stantec: es una hoja propia para el envío al laboratorio. */
(function (G) {
  'use strict';
  var TIPOS = [['bolsa', 'Bolsa', 'Mab'], ['hum', 'Frasco de humedad', 'Maw'], ['saco', 'Saco para Proctor', 'Mab'], ['bloque', 'Bloque', 'Mib'], ['tubo', 'Tubo Shelby', 'Mit']];
  var LAB = [['gra', 'Granulometría', 'ASTM D6913'], ['lim', 'Límites de Atterberg', 'ASTM D4318'], ['suc', 'Clasificación SUCS', 'ASTM D2487'], ['hum', 'Humedad natural', 'ASTM D2216'], ['gs', 'Gravedad específica', 'ASTM D854'], ['org', 'Materia orgánica', 'ASTM D2974'],
    ['pro', 'Proctor modificado', 'ASTM D1557'], ['cbr', 'CBR', 'ASTM D1883'], ['pun', 'Peso unitario', 'ASTM D7263'], ['cor', 'Corte directo', 'ASTM D3080'], ['tri', 'Triaxial CU', 'ASTM D4767'], ['con', 'Consolidación', 'ASTM D2435'], ['per', 'Permeabilidad', 'ASTM D5084'], ['sal', 'Sales, sulfatos y cloruros', 'NTP 339.152, 177 y 178']];
  function tipo(t) { return TIPOS.filter(function (x) { return x[0] === t; })[0] || TIPOS[0]; }
  function bajo(t) { return /^(Proctor|CBR)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function lab(k) { return LAB.filter(function (x) { return x[0] === k; })[0]; }
  var fino = function (s) { return /^(ML|CL|MH|CH)/.test(s || ''); }, org = function (s) { return /^(OL|OH|PT)$/.test(s || ''); };
  // ensayos usuales según el tipo de muestra y el suelo (sucs, f = % de finos)
  function sugiere(t, sucs, f) {
    if (t === 'hum') return ['hum']; if (org(sucs)) return t === 'bolsa' ? ['org'] : ['hum', 'org']; if (t === 'saco') return ['gra', 'pro', 'cbr'];
    if (t === 'bloque' || t === 'tubo') return fino(sucs) ? ['hum', 'pun', 'cor', 'con'] : ['hum', 'pun', 'cor'];
    return /^(GP|GW|SP|SW)$/.test(sucs || '') || (f !== null && f !== undefined && f < 5) ? ['gra', 'suc'] : ['gra', 'lim', 'suc'];
  }
  // m = { t, kg, L: ensayos, sucs, g: % de grava, tm: tamaño máximo en pulgadas }
  function avisos(m) {
    var A = [], q = function (L) { return L.filter(function (k) { return m.L.indexOf(k) >= 0; }).map(function (k) { return bajo(lab(k)[1]); }); }, y = function (L) { return L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1] : L[0]; }, alt = m.t === 'bolsa' || m.t === 'saco', a;
    if (!m.L.length) A.push('Elige los ensayos que pides.');
    if (alt && m.L.indexOf('hum') >= 0) A.push('La humedad natural va en frasco sellado: en bolsa o saco se seca.');
    if (alt && (a = q(['pun', 'tri', 'con'])).length) A.push('Para ' + y(a) + ' saca bloque o tubo. En bolsa solo sale remoldeado.');
    if (m.t === 'hum' && m.L.some(function (k) { return k !== 'hum'; })) A.push('El frasco alcanza solo para la humedad.');
    if ((a = q(['pro', 'cbr'])).length && !(m.kg >= 40)) A.push('Para ' + y(a) + ' suelen pedir de 40 a 100 kg' + (m.kg > 0 ? ' y tienes ' + m.kg + '.' : '.'));
    else if (m.t === 'bolsa' && m.kg > 0) { var gr = m.g >= 15 || m.tm >= 1, min = gr ? 20 : 2; if (m.kg < min) A.push((gr ? 'Con grava' : 'En suelo fino') + ' suelen pedir ' + min + ' kg o más y tienes ' + m.kg + '.'); }
    return A;
  }

  /* ---------- Excel nuevo, sin plantilla ---------- */
  var x = function (s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function col(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; }
  var NE = '<color rgb="FF000000"/>', FU = ['<sz val="10"/>' + NE, '<b/><sz val="10"/>' + NE, '<b/><sz val="15"/>' + NE, '<sz val="9"/><color rgb="FF55504B"/>', '<b/><sz val="18"/>' + NE, '<b/><sz val="9"/>' + NE];
  var FI = ['<patternFill patternType="none"/>', '<patternFill patternType="gray125"/>', '<patternFill patternType="solid"><fgColor rgb="FFED6631"/></patternFill>', '<patternFill patternType="solid"><fgColor rgb="FFF2EFEC"/></patternFill>'];
  var bd = function (s, c) { return ['left', 'right', 'top', 'bottom'].map(function (k) { return '<' + k + ' style="' + s + '"><color rgb="' + c + '"/></' + k + '>'; }).join('') + '<diagonal/>'; };
  var BO = ['<left/><right/><top/><bottom/><diagonal/>', bd('thin', 'FF8F877E'), '<left/><right/><top/><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/>', bd('medium', 'FF000000')];
  // estilos: [fuente, relleno, borde, horizontal, vertical, ajustar, giro, formato]
  var ES = { n: [0, 0, 0, 'left', 'center'], tit: [2, 0, 0, 'left', 'center'], k: [3, 0, 0, 'left', 'center'], v: [1, 0, 0, 'left', 'center'], h: [1, 2, 1, 'center', 'center', 1], hg: [5, 2, 1, 'center', 'bottom', 1, 90], c: [0, 0, 1, 'center', 'center', 1], i: [0, 0, 1, 'left', 'center', 1], d: [0, 0, 1, 'center', 'center', 0, 0, 2], x: [1, 0, 1, 'center', 'center'], tt: [1, 3, 1, 'center', 'center'], ti: [1, 3, 1, 'right', 'center'], f: [0, 0, 2, 'left', 'center'],
    rc: [4, 2, 1, 'left', 'center', 0, 0, 0, 1], rk: [3, 3, 1, 'left', 'center', 0, 0, 0, 1], rv: [1, 0, 1, 'left', 'center', 1, 0, 0, 1] }, EK = Object.keys(ES);
  function estilos() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="' + FU.length + '">' + FU.map(function (f) { var c = /<color[^>]*>/.exec(f); return '<font>' + f.replace(/<color[^>]*>/, '') + (c ? c[0] : '') + '<name val="Arial"/><family val="2"/></font>'; }).join('') + '</fonts><fills count="' + FI.length + '">' + FI.map(function (f) { return '<fill>' + f + '</fill>'; }).join('') + '</fills><borders count="' + BO.length + '">' + BO.map(function (b) { return '<border>' + b + '</border>'; }).join('') + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + (EK.length + 1) + '"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      EK.map(function (k) { var e = ES[k]; return '<xf numFmtId="' + (e[7] || 0) + '" fontId="' + e[0] + '" fillId="' + e[1] + '" borderId="' + e[2] + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="' + e[3] + '" vertical="' + e[4] + '"' + (e[5] ? ' wrapText="1"' : '') + (e[6] ? ' textRotation="' + e[6] + '"' : '') + (e[8] ? ' indent="' + e[8] + '"' : '') + '/></xf>'; }).join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  }
  function Hoja() { this.f = {}; this.al = {}; this.mg = []; this.w = []; this.br = []; }
  Hoja.prototype.p = function (f, c, v, e) { (this.f[f] = this.f[f] || {})[c] = [v, e]; return this; };
  Hoja.prototype.une = function (f, c0, c1, v, e, f1) { for (var r = f; r <= (f1 || f); r++) for (var c = c0; c <= c1; c++) this.p(r, c, r === f && c === c0 ? v : '', e); this.mg.push(col(c0) + f + ':' + col(c1) + (f1 || f)); };
  Hoja.prototype.xml = function (o) {
    var T = this, R = Object.keys(T.f).map(Number).sort(function (a, b) { return a - b; });
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"' + (o.sel ? ' tabSelected="1"' : '') + '/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>' + T.w.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' +
      R.map(function (r) { var C = Object.keys(T.f[r]).map(Number).sort(function (a, b) { return a - b; }); return '<row r="' + r + '"' + (T.al[r] ? ' ht="' + T.al[r] + '" customHeight="1"' : '') + '>' + C.map(function (c) { var q = T.f[r][c], v = q[0], s = EK.indexOf(q[1]) + 1, a = '<c r="' + col(c) + r + '" s="' + s + '"'; return v === '' || v == null ? a + '/>' : typeof v === 'number' ? a + '><v>' + v + '</v></c>' : a + ' t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; }).join('') + '</row>'; }).join('') + '</sheetData>' +
      (T.mg.length ? '<mergeCells count="' + T.mg.length + '">' + T.mg.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' : '') + '<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.45" bottom="0.45" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="' + (o.echada ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;RPágina &amp;P de &amp;N</oddFooter></headerFooter>' +
      (T.br.length ? '<rowBreaks count="' + T.br.length + '" manualBreakCount="' + T.br.length + '">' + T.br.map(function (b) { return '<brk id="' + b + '" max="16383" man="1"/>'; }).join('') + '</rowBreaks>' : '') + '</worksheet>';
  };
  /* C = { cli, nproy, proy, mina, ubic, ing, fecha } ; L = [{ cal, n, t, de, a, sucs, kg, fecha, hora, L: [ensayos], nota }] */
  async function excel(C, L) {
    var P = window.PermMotor, K = LAB.filter(function (q) { return L.some(function (m) { return m.L.indexOf(q[0]) >= 0; }); }), H = new Hoja(), R = new Hoja(), n0 = 10, nc = n0 + K.length + 1, f = 8, S = function (t) { return t == null || t === '' ? '–' : String(t); }, tr = function (m) { return m.a > m.de ? m.de.toFixed(2) + ' a ' + m.a.toFixed(2) + ' m' : m.de.toFixed(2) + ' m'; };
    H.w = [5, 14, 10, 17, 9, 9, 9, 10, 12, 8].concat(K.map(function () { return 6.5; }), [Math.max(26, 60 - K.length * 5)]);
    H.une(1, 1, nc, 'Lista de muestras para laboratorio', 'tit'); H.al[1] = 27;
    [['Cliente:', C.cli, 'N° de proyecto:', C.proy], ['Proyecto:', C.nproy, 'Unidad minera:', C.mina], ['Ubicación:', C.ubic, 'Responsable:', C.ing], ['Fecha de la lista:', C.fecha, 'Total:', L.length + (L.length === 1 ? ' muestra' : ' muestras') + (L.some(function (m) { return m.kg > 0; }) ? ', ' + Math.round(L.reduce(function (a, m) { return a + (m.kg || 0); }, 0) * 10) / 10 + ' kg' : '')]].forEach(function (q, i) { var r = 3 + i; H.une(r, 1, 2, q[0], 'k'); H.une(r, 3, 6, S(q[1]), 'v'); H.une(r, 7, 8, q[2], 'k'); H.une(r, 9, nc, S(q[3]), 'v'); H.al[r] = 16; });
    ['N°', 'Calicata', 'Muestra', 'Tipo', 'Desde (m)', 'Hasta (m)', 'SUCS', 'Peso (kg)', 'Fecha', 'Hora'].forEach(function (t, i) { H.p(f, i + 1, t, 'h'); }); K.forEach(function (q, i) { H.p(f, n0 + 1 + i, q[1] + '\n' + q[2], 'hg'); }); H.p(f, nc, 'Observación', 'h'); H.al[f] = K.length ? 124 : 32;
    L.forEach(function (m, i) {
      var r = f + 1 + i; [[i + 1, 'c'], [m.cal, 'c'], [m.n, 'x'], [tipo(m.t)[1] + ' (' + tipo(m.t)[2] + ')', 'c'], [m.de, 'd'], [m.a, 'd'], [S(m.sucs), 'c'], [m.kg > 0 ? m.kg : '–', 'c'], [S(m.fecha), 'c'], [S(m.hora), 'c']].forEach(function (q, k) { H.p(r, k + 1, q[0], q[1]); });
      K.forEach(function (q, k) { H.p(r, n0 + 1 + k, m.L.indexOf(q[0]) >= 0 ? 'X' : '', 'x'); }); H.p(r, nc, m.nota || '', 'i'); H.al[r] = Math.max(28, 13 * Math.ceil(String(m.nota || '').length / (H.w[nc - 1] * .95)) + 4);
    });
    var r = f + 1 + L.length; if (K.length) { H.une(r, 1, n0, 'Ensayos pedidos', 'ti'); K.forEach(function (q, k) { H.p(r, n0 + 1 + k, L.filter(function (m) { return m.L.indexOf(q[0]) >= 0; }).length, 'tt'); }); H.p(r, nc, '', 'tt'); H.al[r] = 20; }
    r += 3; [['Entregado por:', 1, 3, 6], ['Recibido por:', 7, 9, nc]].forEach(function (q) { ['', 'Fecha y hora:', 'Firma:'].forEach(function (t, i) { H.une(r + i, q[1], q[2] - 1, t || q[0], 'k'); H.une(r + i, q[2], q[1] === 1 ? 6 : Math.min(nc, 13), '', 'f'); H.al[r + i] = 22; }); });
    // rótulos: 2 por fila y 8 por hoja, para cortar
    R.w = [13, 31, 3, 13, 31]; L.forEach(function (m, i) {
      var c = i % 2 ? 4 : 1, b = 1 + Math.floor(i / 2) * 9; R.une(b, c, c + 1, m.cal + '  /  ' + m.n, 'rc'); R.al[b] = 30;
      [['Profundidad', tr(m)], ['Suelo', S(m.sucs)], ['Tipo', tipo(m.t)[1] + (m.kg > 0 ? ', ' + m.kg + ' kg' : '')], ['Fecha y hora', [m.fecha, m.hora].filter(Boolean).join('  ') || '–'], ['Ensayos', m.L.map(function (k) { return lab(k)[1]; }).join(', ') || '–'], ['Proyecto', [C.proy, C.mina].filter(Boolean).join(' · ') || S(C.nproy)], ['Responsable', S(C.ing)]].forEach(function (q, k) { R.p(b + 1 + k, c, q[0], 'rk'); R.p(b + 1 + k, c + 1, q[1], 'rv'); R.al[b + 1 + k] = k === 4 ? 42 : 18; });
      R.al[b + 8] = 14; if (i % 8 === 7 && i < L.length - 1) R.br.push(b + 8);
    });
    var W = [['Lista de muestras', H.xml({ echada: 1, sel: 1 })], ['Rótulos', R.xml({})]], ns = 'xmlns="http://schemas.openxmlformats.org/', cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', te = new TextEncoder(), F = {
      '[Content_Types].xml': cab + '<Types ' + ns + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + W.map(function (w, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>',
      '_rels/.rels': cab + '<Relationships ' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': cab + '<workbook ' + ns + 'spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + W.map(function (w, i) { return '<sheet name="' + w[0] + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + "</sheets><definedNames><definedName name=\"_xlnm.Print_Titles\" localSheetId=\"0\">'Lista de muestras'!$" + f + ':$' + f + '</definedName></definedNames></workbook>',
      'xl/_rels/workbook.xml.rels': cab + '<Relationships ' + ns + 'package/2006/relationships">' + W.map(function (w, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
      'xl/styles.xml': estilos() }, Z = [];
    W.forEach(function (w, i) { F['xl/worksheets/sheet' + (i + 1) + '.xml'] = w[1]; }); for (var k in F) Z.push(await P.mkEntry(k, te.encode(F[k]))); return P.zipWrite(Z);
  }
  G.CalMuestras = { TIPOS: TIPOS, LAB: LAB, tipo: tipo, lab: lab, sugiere: sugiere, avisos: avisos, excel: excel };
})(typeof window !== 'undefined' ? window : globalThis);
