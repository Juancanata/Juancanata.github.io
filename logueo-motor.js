/* Logueo geotécnico · motor: lee el Excel de logueo (roca o suelo) y llena el mismo formato.
   El formato manda: solo se escriben valores y las mismas fórmulas de la plantilla.
   Funciona en el navegador y en node (para pruebas). */
(function (G) {
'use strict';
var te = new TextEncoder(), td = new TextDecoder();

/* ---------- ZIP ---------- */
var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
async function streamBytes(u, ts) { var s = new Blob([u]).stream().pipeThrough(ts); return new Uint8Array(await new Response(s).arrayBuffer()); }
function zipRead(buf) {
  var u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength), e = -1;
  for (var i = u.length - 22; i >= Math.max(0, u.length - 70000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; } }
  if (e < 0) throw new Error('El archivo no es un Excel (.xlsx) válido');
  var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), list = [];
  for (var k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    var m = dv.getUint16(p + 10, true), crc = dv.getUint32(p + 16, true), cs = dv.getUint32(p + 20, true), us = dv.getUint32(p + 24, true),
        nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    var name = td.decode(u.subarray(p + 46, p + 46 + nl)), st = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    list.push({ name: name, m: m, crc: crc, cs: cs, us: us, data: u.slice(st, st + cs) }); p += 46 + nl + xl + cl;
  }
  return list;
}
async function entryBytes(en) { if (en.m === 0) return en.data; if (en.m !== 8) throw new Error('Compresión no soportada'); return streamBytes(en.data, new DecompressionStream('deflate-raw')); }
async function mkEntry(name, bytes) { var crc = crc32(bytes); var d = await streamBytes(bytes, new CompressionStream('deflate-raw')); return { name: name, m: 8, crc: crc, cs: d.length, us: bytes.length, data: d }; }
function zipWrite(list) {
  var now = new Date(), dt = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), tm = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  var parts = [], cent = [], off = 0;
  list.forEach(function (e) {
    var nb = te.encode(e.name), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, e.m, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
    h.setUint32(14, e.crc, true); h.setUint32(18, e.cs, true); h.setUint32(22, e.us, true); h.setUint16(26, nb.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nb, e.data);
    var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, e.m, true);
    c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, e.crc, true); c.setUint32(20, e.cs, true); c.setUint32(24, e.us, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    cent.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + e.data.length;
  });
  var cs = cent.reduce(function (a, b) { return a + b.length; }, 0), z = new DataView(new ArrayBuffer(22));
  z.setUint32(0, 0x06054b50, true); z.setUint16(8, list.length, true); z.setUint16(10, list.length, true); z.setUint32(12, cs, true); z.setUint32(16, off, true);
  return new Blob(parts.concat(cent, [new Uint8Array(z.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ---------- XML ---------- */
function unesc(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); }).replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCharCode(parseInt(n, 16)); }).replace(/&amp;/g, '&'); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function colNum(c) { var n = 0; for (var i = 0; i < c.length; i++) n = n * 26 + c.charCodeAt(i) - 64; return n; }
function colStr(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; }
var ROW_RE = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g;
var CELL_RE = /<c r="([A-Z]+)(\d+)"([^>\/]*)(?:\/>|>([\s\S]*?)<\/c>)/g;

function shiftFormula(f, dr, dc) { // mueve las referencias relativas (sin $) de una fórmula compartida
  var out = '', i = 0;
  while (i < f.length) {
    var ch = f[i];
    if (ch === '"') { var j = f.indexOf('"', i + 1); while (j >= 0 && f[j + 1] === '"') j = f.indexOf('"', j + 2); if (j < 0) j = f.length - 1; out += f.slice(i, j + 1); i = j + 1; continue; }
    if (ch === "'") { var k = f.indexOf("'", i + 1); if (k < 0) k = f.length - 1; out += f.slice(i, k + 1); i = k + 1; continue; }
    var m = /^(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\w(])/.exec(f.slice(i)), prev = i ? f[i - 1] : '';
    if (m && !/[A-Za-z0-9_.]/.test(prev)) { var c = colNum(m[2]), r = +m[4]; if (!m[1]) c += dc; if (!m[3]) r += dr; out += m[1] + colStr(c) + m[3] + r; i += m[0].length; continue; }
    var w = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(f.slice(i));
    if (w) { out += w[0]; i += w[0].length; continue; }
    out += ch; i++;
  }
  return out;
}
// convierte las fórmulas compartidas en fórmulas normales (así se puede reescribir cualquier fila)
function expandirCompartidas(xml) {
  var M = {};
  xml.replace(CELL_RE, function (all, cl, rw, at, inner) {
    if (inner) { var m = /<f t="shared" ref="[^"]*" si="(\d+)"[^>]*>([^<]*)<\/f>/.exec(inner); if (m) M[m[1]] = { f: unesc(m[2]), c: colNum(cl), r: +rw }; }
    return all;
  });
  if (!Object.keys(M).length) return xml;
  return xml.replace(CELL_RE, function (all, cl, rw, at, inner) {
    if (!inner || inner.indexOf('t="shared"') < 0) return all;
    var ni = inner.replace(/<f t="shared" ref="[^"]*" si="(\d+)"[^>]*>([^<]*)<\/f>/, function (x, si, f) { return '<f>' + f + '</f>'; })
      .replace(/<f t="shared" si="(\d+)"\s*\/>/, function (x, si) { var m = M[si]; if (!m) return ''; return '<f>' + esc(shiftFormula(m.f, +rw - m.r, colNum(cl) - m.c)) + '</f>'; })
      .replace(/<f t="shared" si="(\d+)"[^>]*><\/f>/, function (x, si) { var m = M[si]; if (!m) return ''; return '<f>' + esc(shiftFormula(m.f, +rw - m.r, colNum(cl) - m.c)) + '</f>'; });
    return '<c r="' + cl + rw + '"' + at + '>' + ni + '</c>';
  });
}

/* ---------- Libro ---------- */
async function abrirLibro(buf) {
  var list = zipRead(buf), F = {};
  list.forEach(function (e) { F[e.name] = e; });
  var get = async function (n) { var e = F[n]; return e ? td.decode(await entryBytes(e)) : null; };
  var wb = await get('xl/workbook.xml'), rels = await get('xl/_rels/workbook.xml.rels'), R = {};
  if (!wb) throw new Error('El archivo no es un Excel (.xlsx) válido');
  rels.replace(/<Relationship\b[^>]*>/g, function (t) { var id = /Id="([^"]+)"/.exec(t), tg = /Target="([^"]+)"/.exec(t); if (id && tg) R[id[1]] = tg[1]; return t; });
  var hojas = [];
  wb.replace(/<sheet\b[^>]*>/g, function (t) {
    var nm = /name="([^"]*)"/.exec(t), id = /r:id="([^"]+)"/.exec(t); if (!nm || !id) return t;
    var tg = R[id[1]] || ''; tg = tg.replace(/^\/?xl\//, '').replace(/^\//, ''); hojas.push({ name: unesc(nm[1]), path: 'xl/' + tg }); return t;
  });
  var sst = [], sx = await get('xl/sharedStrings.xml');
  if (sx) sx.replace(/<si>([\s\S]*?)<\/si>/g, function (a, b) { var s = ''; b.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').replace(/<t\b[^>]*>([\s\S]*?)<\/t>/g, function (x, t) { s += unesc(t); return x; }); sst.push(s); return a; });
  return { list: list, F: F, get: get, hojas: hojas, sst: sst, wb: wb };
}
function valorCelda(at, inner, sst) {
  if (!inner) return null;
  var t = /\bt="([^"]+)"/.exec(at); t = t ? t[1] : 'n';
  if (t === 'inlineStr') { var s = ''; inner.replace(/<t\b[^>]*>([\s\S]*?)<\/t>/g, function (x, y) { s += unesc(y); return x; }); return s; }
  var v = /<v>([\s\S]*?)<\/v>/.exec(inner); if (!v) return null; v = v[1];
  if (t === 's') return sst[+v] == null ? '' : sst[+v];
  if (t === 'str' || t === 'e') return unesc(v);
  if (t === 'b') return v === '1';
  var n = parseFloat(v); return isNaN(n) ? unesc(v) : n;
}
function celdas(xml, sst) { // filas → { r: { COL: valor } }
  var out = {};
  xml.replace(CELL_RE, function (all, cl, rw, at, inner) { var v = valorCelda(at, inner, sst); if (v !== null && v !== '') { (out[rw] = out[rw] || {})[cl] = v; } return all; });
  return out;
}
// celdas de una hoja que tienen fórmula: { r: { COL: 1 } }
function conFormula(xml) { var out = {}; xml.replace(CELL_RE, function (all, cl, rw, at, inner) { if (inner && inner.indexOf('<f') >= 0) (out[rw] = out[rw] || {})[cl] = 1; return all; }); return out; }
function limpio(v) { if (typeof v === 'string') { v = v.trim(); if (v === '') return null; } return v; }
function n(v) { if (v === null || v === undefined || v === '') return null; var x = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; }
function r6(x) { return Math.round(x * 1e6) / 1e6; }
function lim(v) { return typeof v === 'number' && isFinite(v) ? Number(v.toPrecision(12)) : v; }

/* ---------- Roca: hoja "Codigo de sondaje" ---------- */
var COLS = []; for (var ci = 1; ci <= 84; ci++) COLS.push(colStr(ci)); // A..CF
var FORM = ['C', 'G', 'J', 'K', 'L', 'M', 'O', 'Q', 'S', 'U', 'AI', 'AT', 'BI', 'BO', 'BP', 'BZ'];
var EST = ['BG', 'BH', 'BJ', 'BK', 'BL', 'BM', 'BN', 'BQ', 'BR', 'BS', 'BT', 'BU', 'BV', 'BW', 'BX', 'BY', 'CA', 'CB', 'CC', 'CD', 'CE'];
var FEST = ['BI', 'BO', 'BP', 'BZ']; // de las que llevan fórmula, las que son de cada estructura
var ENTRADA = COLS.filter(function (c) { return FORM.indexOf(c) < 0; });

function esRoca(c) { var h = c[1] || {}; return h.D === 'GEOLFROM' && h.E === 'GEOLTO'; }
function esSuelo(c) { var h = c[1] || {}; var vs = Object.keys(h).map(function (k) { return String(h[k]).toLowerCase(); }); return vs.indexOf('desde') >= 0 && vs.indexOf('hasta') >= 0 && vs.some(function (x) { return /sucs/.test(x); }); }

// a mano: en el Excel original esa celda no tenía fórmula (valor escrito, o null si estaba vacía). Se devuelve igual
function aMano(x, fx, cols) { var m = {}; cols.forEach(function (k) { if (!(fx || {})[k]) { var v = lim(x[k]); m[k] = v === undefined || v === '' ? null : v; } }); return m; }
function leerRoca(c, fx) {
  var rows = Object.keys(c).map(Number).filter(function (r) { return r >= 4; }).sort(function (a, b) { return a - b; });
  var cod = limpio((c[4] || {}).C), anio = n((c[4] || {}).K), corr = [], prev = null;
  rows.forEach(function (r) {
    var x = c[r], d = n(x.D), h = n(x.E);
    var raw = {}; ENTRADA.forEach(function (k) { var v = lim(limpio(x[k])); if (v !== null && v !== undefined) raw[k] = v; });
    var hayEst = EST.some(function (k) { return raw[k] !== undefined; });
    if (d === null && h === null && !hayEst) return;
    if (!cod && limpio(x.C)) cod = limpio(x.C);
    if (anio === null && n(x.K) !== null) anio = n(x.K);
    var key = d + '|' + h;
    if (prev && prev.key === key) { // fila extra de estructura
      var e = {}; Object.keys(raw).forEach(function (k) { if (k !== 'D' && k !== 'E') e[k] = raw[k]; }); e._fila = r; if (fx) e._m = aMano(x, fx[r], FORM.slice(1));
      prev.c.est.push(e); return;
    }
    var v = {}, e0 = {}; Object.keys(raw).forEach(function (k) { if (EST.indexOf(k) >= 0) e0[k] = raw[k]; else v[k] = raw[k]; });
    v.D = d; v.E = h; if (limpio(x.L)) v.L = limpio(x.L);
    if (fx) { v._m = aMano(x, fx[r], FORM.slice(1).filter(function (k) { return FEST.indexOf(k) < 0; })); if (r === 4) delete v._m.K; }
    if (fx) { var me = aMano(x, fx[r], FEST); if (Object.keys(e0).length) e0._m = me; else Object.assign(v._m, me); }
    var cc = { v: v, est: Object.keys(e0).length ? [e0] : [], _fila: r };
    corr.push(cc); prev = { key: key, c: cc };
  });
  return { cod: cod, anio: anio, corridas: corr };
}

/* ---------- Hojas NA y Parámetros ---------- */
function horaTxt(v) { if (typeof v === 'number') { var m = Math.round((v % 1) * 1440); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); } return v == null ? '' : String(v).trim(); }
function fechaTxt(v) { if (typeof v === 'number') { var d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear(); } return v == null ? '' : String(v).trim(); }
function serial(t) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(t).trim()); if (!m) return null; return Math.round((Date.UTC(+m[3], +m[2] - 1, +m[1]) - Date.UTC(1899, 11, 30)) / 864e5); }
function leerNA(c) {
  var out = [];
  Object.keys(c).map(Number).filter(function (r) { return r >= 4; }).sort(function (a, b) { return a - b; }).forEach(function (r) {
    var x = c[r], p = n(x.A), v = n(x.B), ret = n(x.I);
    if (p === null && v === null && ret === null && !limpio(x.C)) return;
    var o = { p: p, v: v, t: limpio(x.C) || '', f: fechaTxt(x.D), h: horaTxt(x.E), ret: ret }, t = {};
    [['A', p], ['B', v], ['I', ret]].forEach(function (k) { if (k[1] === null && limpio(x[k[0]]) !== null && x[k[0]] !== undefined) t[k[0]] = x[k[0]]; });
    if (typeof x.D === 'string') t.D = x.D; if (typeof x.E === 'string') t.E = x.E; if (typeof x.E === 'number') t.En = x.E; if (Object.keys(t).length) o._t = t; out.push(o);
  });
  return out;
}
function leerParams(c) {
  var out = [];
  Object.keys(c).map(Number).filter(function (r) { return r >= 3; }).sort(function (a, b) { return a - b; }).forEach(function (r) {
    var x = c[r], d = n(x.B), h = n(x.C); if (d === null || h === null) return;
    var q = function (v) { var y = n(v); return y !== null ? y : (limpio(v) == null ? null : limpio(v)); };
    out.push({ d: d, h: h, rpm: q(x.E), t: q(x.F), emp: q(x.G), tor: q(x.H) });
  });
  return out;
}

/* ---------- Suelo: hoja "Core log-SUCS" ---------- */
var SUELO = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'];
function leerSuelo(c) {
  var rows = Object.keys(c).map(Number).filter(function (r) { return r >= 2; }).sort(function (a, b) { return a - b; }), tr = [], hole = null;
  rows.forEach(function (r) {
    var x = c[r], d = n(x.B), h = n(x.C); if (d === null && h === null) return;
    if (!hole && limpio(x.A)) hole = limpio(x.A);
    var v = {}; SUELO.forEach(function (k) { if (k === 'A' || k === 'D' || k === 'G') return; var y = lim(limpio(x[k])); if (y !== null && y !== undefined) v[k] = y; });
    v.B = d; v.C = h; v._fila = r; tr.push(v);
  });
  return { cod: hole, tramos: tr };
}

/* ---------- Leer un libro completo ---------- */
async function leer(buf) {
  var L = await abrirLibro(buf), res = { hojas: L.hojas.map(function (h) { return h.name; }) };
  for (var i = 0; i < L.hojas.length; i++) {
    var h = L.hojas[i], xml = await L.get(h.path); if (!xml) continue;
    var nm = h.name.trim().toLowerCase();
    if (/litolog/.test(nm)) { var cl = celdas(xml, L.sst); res.lito = Object.keys(cl).map(Number).filter(function (r) { return r >= 2; }).sort(function (a, b) { return a - b; }).map(function (r) { var x = cl[r]; return [String(x.A || '').trim(), String(x.B || '').trim(), n(x.C)]; }).filter(function (a) { return a[0]; }); continue; }
    if (nm === 'na' || /niveles? de agua/.test(nm)) { res.na = leerNA(celdas(xml, L.sst)); continue; }
    if (/par[aá]metros/.test(nm)) { res.params = leerParams(celdas(xml, L.sst)); continue; }
    if (res.roca || res.suelo) continue;
    var cs = celdas(xml, L.sst);
    if (esRoca(cs)) { res.roca = leerRoca(cs, conFormula(xml)); res.hojaRoca = h.name; }
    else if (esSuelo(cs)) { res.suelo = leerSuelo(cs); res.hojaSuelo = h.name; }
  }
  if (!res.roca && !res.suelo) throw new Error('No encuentro la hoja de logueo (roca: "Codigo de sondaje"; suelo: "Core log-SUCS").');
  return res;
}

/* ---------- Escritura ---------- */
// spec: {v:valor} | {f:'fórmula', v:valor en caché (opcional)} | null (celda vacía con su formato)
function xmlCelda(ref, s, sp) {
  var sa = s != null ? ' s="' + s + '"' : '';
  if (!sp) return '<c r="' + ref + '"' + sa + '/>';
  var v = sp.v;
  if (sp.f != null) {
    var f = '<f>' + esc(sp.f) + '</f>';
    if (v === undefined) return '<c r="' + ref + '"' + sa + '>' + f + '</c>';
    if (v && typeof v === 'object' && v.err) return '<c r="' + ref + '"' + sa + ' t="e">' + f + '<v>' + esc(v.err) + '</v></c>';
    if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + sa + '>' + f + '<v>' + r6n(v) + '</v></c>';
    return '<c r="' + ref + '"' + sa + ' t="str">' + f + '<v>' + esc(v == null ? '' : v) + '</v></c>';
  }
  if (v === null || v === undefined || v === '') return '<c r="' + ref + '"' + sa + '/>';
  if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + sa + '><v>' + r6n(v) + '</v></c>';
  return '<c r="' + ref + '"' + sa + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
}
function r6n(v) { return String(Number(v.toPrecision(15))); }

// reescribe las columnas «cols» de las filas first..last. build(r, tplRow) → {COL: spec}
function reescribir(xml, first, last, cols, build) {
  xml = expandirCompartidas(xml);
  var i0 = xml.indexOf('<sheetData'), i1 = xml.indexOf('</sheetData>');
  if (i0 < 0) throw new Error('Hoja sin datos');
  var open = xml.indexOf('>', i0), selfClose = xml[open - 1] === '/';
  var body = selfClose ? '' : xml.slice(open + 1, i1);
  var rows = {}, order = [], attrsDef = null, styleCnt = {};
  body.replace(ROW_RE, function (all, at, inner) {
    var r = +(/\br="(\d+)"/.exec(at) || [0, 0])[1]; if (!r) return all;
    var cells = {};
    (inner || '').replace(CELL_RE, function (x, cl, rw, cat, ci) { var s = /\bs="(\d+)"/.exec(cat); var mf = ci && /<f\b[^>]*>([\s\S]*?)<\/f>/.exec(ci); cells[cl] = { xml: x, s: s ? s[1] : null, f: !!(ci && ci.indexOf('<f') >= 0), fx: mf ? unesc(mf[1]) : null, cv: mf ? (/<v>([^<]*)<\/v>/.exec(ci) || [])[1] : undefined, v: !!(ci && /<(v|is)\b/.test(ci)) }; if (r >= first && s) { var k = cl + '|' + s[1]; styleCnt[k] = (styleCnt[k] || 0) + 1; } return x; });
    rows[r] = { at: at, cells: cells }; order.push(r);
    if (r >= first && !attrsDef) attrsDef = at.replace(/\s*\br="\d+"/, '');
    return all;
  });
  var colStyle = {}; Object.keys(styleCnt).forEach(function (k) { var p = k.split('|'); var c = p[0]; if (!colStyle[c] || styleCnt[k] > styleCnt[c + '|' + colStyle[c]]) colStyle[c] = p[1]; });
  if (attrsDef === null) attrsDef = '';
  var colsN = cols.slice().sort(function (a, b) { return colNum(a) - colNum(b); });
  var allR = {}; order.forEach(function (r) { allR[r] = 1; }); for (var r = first; r <= last; r++) allR[r] = 1;
  var out = [];
  Object.keys(allR).map(Number).sort(function (a, b) { return a - b; }).forEach(function (r) {
    var t = rows[r];
    if (r < first || r > last) { if (t) out.push('<row' + t.at + (Object.keys(t.cells).length ? '>' + Object.keys(t.cells).sort(function (a, b) { return colNum(a) - colNum(b); }).map(function (k) { return t.cells[k].xml; }).join('') + '</row>' : '/>')); return; }
    var tc = t ? t.cells : {}, sp = build(r, tc), keys = {};
    if (sp === null) { if (t) out.push('<row' + t.at + (Object.keys(tc).length ? '>' + Object.keys(tc).sort(function (a, b) { return colNum(a) - colNum(b); }).map(function (k) { return tc[k].xml; }).join('') + '</row>' : '/>')); return; } // fila que no se toca
    sp = sp || {};
    colsN.forEach(function (k) { keys[k] = 1; }); Object.keys(tc).forEach(function (k) { keys[k] = 1; });
    var cx = Object.keys(keys).sort(function (a, b) { return colNum(a) - colNum(b); }).map(function (k) {
      if (cols.indexOf(k) < 0) return tc[k].xml;
      var s = tc[k] && tc[k].s != null ? tc[k].s : colStyle[k];
      var spec = sp[k];
      if (!spec && (s == null || (t && !tc[k]))) return ''; // celda que no existía y sigue vacía: no se crea
      return xmlCelda(k + r, s, spec);
    }).join('');
    var at = t ? t.at : ' r="' + r + '"' + (attrsDef ? ' ' + attrsDef.trim() : '');
    if (!/\br="/.test(at)) at = ' r="' + r + '"' + at;
    out.push('<row' + at + '>' + cx + '</row>');
  });
  var res = xml.slice(0, i0) + '<sheetData>' + out.join('') + '</sheetData>' + xml.slice(selfClose ? open + 1 : i1 + 12);
  var maxR = Math.max.apply(null, Object.keys(allR).map(Number));
  res = res.replace(/<dimension ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"\/>/, function (a, c1, r1, c2, r2) { return '<dimension ref="' + c1 + r1 + ':' + c2 + Math.max(+r2, maxR) + '"/>'; });
  return { xml: res, tplRows: rows };
}
function ultimaFila(xml) { var m = 0; xml.replace(/<row\b[^>]*?\br="(\d+)"/g, function (a, r) { if (+r > m) m = +r; return a; }); return m; }
function filaConFormula(rows, r, col) { var t = rows[r]; return !!(t && t.cells[col] && t.cells[col].f); }

function isNum(v) { return typeof v === 'number' && isFinite(v); }
function vacio(v) { return v === null || v === undefined || v === ''; }

// fórmulas de la hoja de roca para la fila r (con su valor calculado)
function formulasRoca(r, x, ctx, conValor) {
  var D = n(x.D), E = n(x.E), F = {}, V = conValor, m = x._m || {}, mano = function (k, y) { return k in m ? (m[k] === null ? '' : m[k]) : y; };
  var M = mano('M', D === null ? '' : r6(100 * (E - D)));
  F.G = { f: 'E' + r + '-D' + r, v: V ? (E === null || D === null ? 0 : r6(E - D)) : undefined };
  F.C = r === 4 ? { v: ctx.cod || '' } : { f: 'IF(D' + r + '="","",$C$4)', v: V ? (D === null ? '' : (ctx.cod || '')) : undefined };
  var lito = ctx.litoNum && x.H != null ? ctx.litoNum[String(x.H).trim()] : undefined;
  F.J = { f: "_xlfn.XLOOKUP(H" + r + ", '" + ctx.hojaLito + "'!$A$2:$A$" + ctx.litoFin + ", '" + ctx.hojaLito + "'!$C$2:$C$" + ctx.litoFin + ', "")', v: V ? (lito == null ? '' : lito) : undefined };
  F.K = r === 4 ? { v: ctx.anio } : { f: 'IF(E' + r + '>0,K' + (r - 1) + ',"")', v: V ? (E !== null && E > 0 ? ctx.anio : '') : undefined };
  F.L = { f: 'IF(ISNUMBER(D' + r + '),"' + String(x.L || ctx.diam || '').replace(/"/g, '') + '","")', v: V ? (D === null ? '' : (x.L || ctx.diam || '')) : undefined };
  F.M = { f: 'IF(D' + r + '="","",100*(E' + r + '-D' + r + '))', v: V ? M : undefined };
  var N = n(x.N);
  F.O = { f: 'IF(N' + r + '="","",(N' + r + '/((E' + r + '-D' + r + ')*100))*100)', v: V ? (vacio(x.N) ? '' : (N !== null && E !== D ? r6(N / ((E - D) * 100) * 100) : { err: '#DIV/0!' })) : undefined };
  var T0 = vacio(x.T) ? 0 : n(x.T);
  F.Q = { f: 'IF(D' + r + '="", "", IF(AND(BG' + r + '="",T' + r + '=0),"Si", "No"))', v: V ? (D === null ? '' : (vacio(x.BG) && T0 === 0 ? 'Si' : 'No')) : undefined };
  var R = x.R;
  F.S = { f: 'IF(R' + r + '="-","-",IF(ISNUMBER(R' + r + '),R' + r + '/M' + r + '*100,""))', v: V ? (R === '-' ? '-' : (isNum(R) ? (isNum(M) && M ? r6(R / M * 100) : { err: '#DIV/0!' }) : '')) : undefined };
  var T = x.T, AR = x.AR, U;
  if (vacio(T) || T === '-') U = ''; else if (n(T) === 0 && vacio(AR)) U = '#tramos'; else if (vacio(AR)) U = '#tramos'; else U = r6(n(T) / 5 + n(AR));
  U = mano('U', U);
  F.U = { f: 'IF(OR(T' + r + '="",T' + r + '="-"),"",IF(AND(T' + r + '=0,AR' + r + '=""),"#tramos",IF(AR' + r + '="","#tramos",(T' + r + '/5)+AR' + r + ')))', v: V ? U : undefined };
  var AH = vacio(x.AH) ? 0 : n(x.AH);
  F.AI = { f: 'IF(U' + r + '="","",AH' + r + '+U' + r + ')', v: V ? (U === '' ? '' : (isNum(U) && AH !== null ? r6(AH + U) : { err: '#VALUE!' })) : undefined };
  var AS = x.AS;
  F.AT = { f: 'IF(AS' + r + '="-","-",IF(AS' + r + '="","",IF(AS' + r + '=0,"6",IF(AS' + r + '=22,"25",""))))', v: V ? (AS === '-' ? '-' : vacio(AS) ? '' : n(AS) === 0 ? '6' : n(AS) === 22 ? '25' : '') : undefined };
  var BH = x.BH, BI;
  if (BH === '-') BI = '-'; else if (vacio(BH)) BI = ''; else BI = ({ 0: '6', 6: '9', 9: '12', 12: '16', 16: '20', 20: '22', 22: 25 })[n(BH)]; if (BI === undefined) BI = '';
  F.BI = { f: 'IF(BH' + r + '="-","-",IF(BH' + r + '="","",IF(BH' + r + '=0,"6",IF(BH' + r + '=6,"9",IF(BH' + r + '=9,"12",IF(BH' + r + '=12,"16",IF(BH' + r + '=16,"20",IF(BH' + r + '=20,"22",IF(BH' + r + '=22,25,"")))))))))', v: V ? BI : undefined };
  var BN = x.BN, BO;
  if (M === '') BO = 'ERROR'; else if (BN === '-') BO = '-'; else if (isNum(BN)) BO = r6(D + BN / 100); else BO = '';
  BO = mano('BO', BO);
  F.BO = { f: 'IF(M' + r + '="","ERROR",IF(BN' + r + '="-","-",IF(ISNUMBER(BN' + r + '),D' + r + '+BN' + r + '/100,"")))', v: V ? BO : undefined };
  var BP; if (BO === '') BP = ''; else if (isNum(BO) && isNum(ctx.boPrev)) BP = r6((BO - ctx.boPrev) * 100); else BP = { err: '#VALUE!' };
  F.BP = { f: 'IF(BO' + r + '="","",(BO' + r + '-BO' + (r - 1) + ')*100)', v: V ? BP : undefined };
  ctx.boPrev = BO;
  var BY = x.BY;
  F.BZ = { f: 'IF(BY' + r + '="-","-",IF(ISNUMBER(BY' + r + '),BY' + r + '+2,""))', v: V ? (BY === '-' ? '-' : isNum(BY) ? BY + 2 : '') : undefined };
  return F;
}

// la fórmula que ya tenía esa celda en el Excel, si tenía; si no, la de siempre
// misma = false: la fila cambió de sitio, así que una fórmula especial de esa celda ya no le corresponde
function suya(tc, k, sp, misma) {
  if (!tc[k] || !tc[k].fx || !sp || sp.f == null) return sp; var j = function (t) { return t.replace(/\s+/g, ''); }; if (j(tc[k].fx) === j(sp.f)) return { f: tc[k].fx, v: sp.v };
  if (misma === false) return sp; var c = tc[k].cv; return { f: tc[k].fx, v: c !== undefined && c !== '' && isFinite(+c) ? +c : sp.v };
}
function hayDatos(tc, cols) { return cols.some(function (k) { return tc[k] && tc[k].v && !tc[k].f; }); }

// filas de la hoja a partir de las corridas
function filasRoca(roca) {
  var out = [];
  (roca.corridas || []).forEach(function (c) {
    var v = c.v || {}, est = c.est || [];
    var f1 = Object.assign({}, v, est[0] || {}); delete f1._fila;
    if (v._m || (est[0] || {})._m) { f1._m = Object.assign({}, v._m); var m0 = (est[0] || {})._m; if (est[0]) FEST.forEach(function (k) { delete f1._m[k]; if (m0 && k in m0) f1._m[k] = m0[k]; }); } out.push(f1);
    for (var i = 1; i < est.length; i++) { var e = Object.assign({ D: v.D, E: v.E, L: v.L }, est[i]); delete e._fila; out.push(e); }
  });
  return out;
}

async function escribirRoca(tplBuf, data) {
  var L = await abrirLibro(tplBuf), res = {};
  var hRoca = null, hNA = null, hPar = null, hLito = null;
  for (var i = 0; i < L.hojas.length; i++) {
    var h = L.hojas[i], nm = h.name.trim().toLowerCase();
    if (/litolog/.test(nm)) hLito = h; else if (nm === 'na' || /niveles? de agua/.test(nm)) hNA = h; else if (/par[aá]metros/.test(nm)) hPar = h;
    else if (!hRoca) { var x = await L.get(h.path); if (x && esRoca(celdas(x.slice(0, 60000) + '</sheetData>', L.sst))) hRoca = h; }
  }
  if (!hRoca) throw new Error('La plantilla no tiene la hoja de logueo de roca ("Codigo de sondaje").');
  var roca = data.roca, filas = filasRoca(roca);
  // tabla de litología de la plantilla (para el valor de la columna J)
  var litoNum = {}, litoFin = 182, hojaLito = hLito ? hLito.name : 'Codigos litología Antamina';
  if (hLito) { var lx = await L.get(hLito.path), lc = celdas(lx, L.sst), rr = Object.keys(lc).map(Number); litoFin = Math.max(182, Math.max.apply(null, rr)); rr.forEach(function (r) { if (r >= 2 && lc[r].A != null) litoNum[String(lc[r].A).trim()] = n(lc[r].C) != null ? n(lc[r].C) : lc[r].C; }); }
  var ctx = { cod: data.cod || roca.cod || '', anio: data.anio || roca.anio || new Date().getFullYear(), diam: '', litoNum: litoNum, litoFin: litoFin, hojaLito: hojaLito.replace(/'/g, "''"), boPrev: 'BO' };
  var xml = await L.get(hRoca.path), tplLast = ultimaFila(xml), last = Math.max(tplLast, filas.length + 3);
  ctx.boPrev = null;
  var orig = celdas(xml, L.sst), origF = conFormula(xml);
  var R1 = reescribir(xml, 4, last, COLS, function (r, tc) {
    var idx = r - 4, x = filas[idx], sp = {};
    if (x) {
      if (x.L) ctx.diam = x.L;
      // sin marca de «a mano» (logueo cargado antes): si la fila es la misma del Excel, manda lo que el Excel tenía
      if (!x._m) { var y = orig[r]; if (y && r > 3 && n(y.D) === n(x.D) && n(y.E) === n(x.E)) x = Object.assign({}, x, { _m: aMano(y, origF[r], FORM.slice(1)) }); }
      ENTRADA.forEach(function (k) { if (x[k] !== undefined && x[k] !== null && x[k] !== '') sp[k] = { v: x[k] }; });
      var F = formulasRoca(r, x, ctx, true), m = x._m || {}, o = orig[r] || {}, misma = n(o.D) === n(x.D) && n(o.E) === n(x.E); Object.keys(F).forEach(function (k) { if (k in m && !(r === 4 && (k === 'K' || k === 'C'))) { if (m[k] !== null) sp[k] = { v: m[k] }; } else sp[k] = suya(tc, k, F[k], k === 'L' ? misma && igual(o.L, x.L) : misma); }); // el diámetro va dentro de su fórmula: si lo cambiaste, manda el tuyo
    } else { // fila sin datos: si ya estaba vacía no se toca; si tenía datos de otro logueo, se borran y quedan sus fórmulas
      if (!hayDatos(tc, COLS)) return null;
      FORM.forEach(function (k) { if (tc[k] && tc[k].f) sp[k] = { f: tc[k].fx }; });
    }
    return sp;
  });
  res[hRoca.path] = R1.xml;
  // parámetros de perforación (tabla propia: no siempre coincide con las corridas)
  if (hPar && data.params) {
    var px = await L.get(hPar.path), cs = data.params, pl = Math.max(ultimaFila(px), cs.length + 2);
    res[hPar.path] = reescribir(px, 3, pl, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], function (r, tc) {
      var c = cs[r - 3], sp = {}, A = "'" + hRoca.name.replace(/'/g, "''") + "'!C" + (r + 1);
      if (!c) { if (!hayDatos(tc, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'])) return null; ['A', 'B', 'D'].forEach(function (k) { if (tc[k] && tc[k].f) sp[k] = { f: tc[k].fx }; }); return sp; }
      var d = n(c.d), h = n(c.h), prevH = r > 3 && cs[r - 4] ? n(cs[r - 4].h) : null;
      sp.A = tc.A && tc.A.v && !tc.A.f ? { v: ctx.cod } : suya(tc, 'A', { f: A, v: ctx.cod });
      sp.B = r > 3 && prevH !== null && d !== null && Math.abs(prevH - d) < 1e-6 && !(tc.B && tc.B.v && !tc.B.f) ? { f: 'C' + (r - 1), v: d } : { v: d };
      sp.C = { v: h }; sp.D = suya(tc, 'D', { f: '(C' + r + '-B' + r + ')*100', v: d !== null && h !== null ? r6((h - d) * 100) : 0 });
      if (c.rpm != null) sp.E = { v: c.rpm }; if (c.t != null) sp.F = { v: c.t }; if (c.emp != null) sp.G = { v: c.emp }; if (c.tor != null) sp.H = { v: c.tor };
      return sp;
    }).xml;
  }
  // niveles de agua y retorno
  if (hNA && data.na) {
    var nx = await L.get(hNA.path), na = data.na, nl = Math.max(ultimaFila(nx), na.length + 3), hPrev = 0;
    res[hNA.path] = reescribir(nx, 4, nl, ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'I'], function (r, tc) {
      var x = na[r - 4], sp = {};
      if (!x) { if (!hayDatos(tc, ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'I'])) return null; ['G', 'H'].forEach(function (k) { if (tc[k] && tc[k].f) sp[k] = { f: tc[k].fx }; }); return sp; }
      var T = x._t || {};
      if (x.p != null) sp.A = { v: x.p }; if (x.v != null) sp.B = { v: x.v }; if (x.t) sp.C = { v: x.t }; if (x.f) { var fs = serial(x.f); sp.D = { v: T.D !== undefined && fechaTxt(T.D) === x.f ? T.D : fs !== null ? fs : x.f }; }
      if (x.h) { var m = /^(\d{1,2}):(\d{2})/.exec(x.h); sp.E = T.E !== undefined && horaTxt(T.E) === x.h ? { v: T.E } : T.En !== undefined && horaTxt(T.En) === x.h ? { v: T.En } : m ? { v: (+m[1] * 60 + +m[2]) / 1440 } : { v: x.h }; }
      var H = x.p != null ? x.p : 0;
      sp.G = suya(tc, 'G', { f: 'IF(H' + (r - 1) + '="","",H' + (r - 1) + ')', v: hPrev }); sp.H = suya(tc, 'H', { f: 'A' + r, v: H }); hPrev = H;
      if (x.ret != null) sp.I = { v: x.ret }; ['A', 'B', 'I'].forEach(function (k) { if (!sp[k] && T[k] !== undefined) sp[k] = { v: T[k] }; });
      return sp;
    }).xml;
  }
  return guardar(L, res);
}

async function escribirSuelo(tplBuf, data) {
  var L = await abrirLibro(tplBuf), hS = null;
  for (var i = 0; i < L.hojas.length; i++) { var x = await L.get(L.hojas[i].path); if (x && esSuelo(celdas(x.slice(0, 40000) + '</sheetData>', L.sst))) { hS = L.hojas[i]; break; } }
  if (!hS) throw new Error('La plantilla no tiene la hoja de registro en suelo ("Core log-SUCS").');
  var tr = (data.suelo && data.suelo.tramos) || [], xml = await L.get(hS.path), last = Math.max(ultimaFila(xml), tr.length + 1), cod = data.cod || (data.suelo && data.suelo.cod) || '';
  var out = reescribir(xml, 2, last, SUELO, function (r, tc) {
    var t = tr[r - 2], sp = {};
    if (!t) { if (!hayDatos(tc, SUELO)) return null; ['A', 'B', 'D', 'G'].forEach(function (k) { if (tc[k] && tc[k].f) sp[k] = { f: tc[k].fx }; }); return sp; }
    var d = n(t.B), h = n(t.C), prev = tr[r - 3], F = n(t.F), D = d !== null && h !== null ? r6(h - d) : null;
    sp.A = r === 2 ? { v: cod } : suya(tc, 'A', { f: 'A' + (r - 1), v: cod });
    sp.B = r > 2 && prev && n(prev.C) !== null && Math.abs(n(prev.C) - d) < 1e-6 && !(tc.B && tc.B.v && !tc.B.f) ? { f: '+C' + (r - 1), v: d } : { v: d };
    sp.C = { v: h }; sp.D = suya(tc, 'D', { f: 'C' + r + '-B' + r, v: D });
    sp.G = suya(tc, 'G', { f: 'F' + r + '/D' + r + '*100', v: F !== null && D ? r6(F / D * 100) : (F === null ? 0 : { err: '#DIV/0!' }) });
    SUELO.forEach(function (k) { if ('ABCDG'.indexOf(k) >= 0 && k.length === 1) return; if (t[k] !== undefined && t[k] !== null && t[k] !== '') sp[k] = { v: t[k] }; });
    return sp;
  }).xml;
  var res = {}; res[hS.path] = out;
  return guardar(L, res);
}

async function guardar(L, res) {
  var out = [];
  for (var i = 0; i < L.list.length; i++) {
    var e = L.list[i];
    if (e.name === 'xl/calcChain.xml') continue;
    if (e.name === 'xl/workbook.xml') { var w = L.wb; w = /<calcPr\b/.test(w) ? w.replace(/<calcPr\b([^>]*?)\/>/, function (a, b) { return '<calcPr' + b.replace(/\s*fullCalcOnLoad="[^"]*"/, '') + ' fullCalcOnLoad="1"/>'; }) : w.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>'); out.push(await mkEntry(e.name, te.encode(w))); continue; }
    if (res[e.name] != null) out.push(await mkEntry(e.name, te.encode(res[e.name])));
    else out.push(e);
  }
  var quitar = async function (name, re) { var idx = out.findIndex(function (e) { return e.name === name; }); if (idx < 0) return; var x = td.decode(await entryBytes(out[idx])); out[idx] = await mkEntry(name, te.encode(x.replace(re, ''))); };
  await quitar('xl/_rels/workbook.xml.rels', /<Relationship [^>]*Target="[^"]*calcChain\.xml"[^>]*\/>/);
  await quitar('[Content_Types].xml', /<Override [^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/);
  return zipWrite(out);
}

/* ---------- Control antes de entregar el archivo ----------
   Vuelve a leer el Excel recién hecho y lo compara:
   1. con lo que hay en la app: todo dato tiene que estar, y lo escrito a mano sobre una fórmula, igual;
   2. con el archivo que se cargó: qué corridas o tramos cambian, qué se agregó y qué ya no está;
   3. las fórmulas de cada corrida que no se movió tienen que ser las mismas.
   Devuelve {mal: [errores], cambios: [textos], total} */
var CORTOS = { D: 'desde', E: 'hasta', N: 'recuperación (cm)', R: 'RQD (cm)', T: 'LRF (cm)', H: 'código de roca', AR: '# estructuras', AH: '# estructuras sin L', L: 'diámetro', CF: 'observaciones' };
function titulos(c) { var o = {}; [1, 2].forEach(function (f) { var x = c[f] || {}; Object.keys(x).forEach(function (k) { var t = String(x[k]).replace(/\s+/g, ' ').trim(); if (t && !/^(STN|GTEC_)/.test(t)) o[k] = t; }); }); return o; }
function igual(a, b) { if (vacio(a) && vacio(b)) return true; if (vacio(a) || vacio(b)) return false; if (typeof a === 'string') a = a.trim(); if (typeof b === 'string') b = b.trim(); if (String(a) === String(b)) return true; var x = Number(a), y = Number(b); return a !== '' && b !== '' && isFinite(x) && isFinite(y) && Math.abs(x - y) < 1e-6; }
function campos(a, b) { var k = {}; [a || {}, b || {}].forEach(function (o) { Object.keys(o).forEach(function (q) { if (q[0] !== '_') k[q] = 1; }); }); return Object.keys(k); }
async function hojaDe(buf, prueba, tope) { var L = await abrirLibro(buf); for (var i = 0; i < L.hojas.length; i++) { var x = await L.get(L.hojas[i].path); if (!x) continue; if (prueba(celdas(x.slice(0, 60000) + '</sheetData>', L.sst))) { var z = x.indexOf('<row r="' + tope + '"'); if (z > 0) x = x.slice(0, z) + '</sheetData>'; x = expandirCompartidas(x); return { cel: celdas(x, L.sst), fx: conFormula(x), xml: x }; } } return null; }
function textoFormulas(xml) { var o = {}; xml.replace(CELL_RE, function (all, cl, rw, at, inner) { var m = inner && /<f\b[^>]*>([\s\S]*?)<\/f>/.exec(inner); if (m) (o[rw] = o[rw] || {})[cl] = unesc(m[1]).replace(/\s+/g, ''); return all; }); return o; }
async function revisar(tipo, original, nuevo, datos, mismo) {
  var roca = tipo === 'roca', tope = 400 + (roca ? filasRoca(datos) : datos.tramos || []).length, A = await hojaDe(original, roca ? esRoca : esSuelo, tope), B = await hojaDe(nuevo, roca ? esRoca : esSuelo, tope), mal = [], cam = [], T = titulos(A.cel), nom = function (k) { return CORTOS[k] && roca ? CORTOS[k] : (T[k] || 'columna ' + k).toLowerCase(); }, v = function (x) { return vacio(x) ? 'vacío' : String(x).length > 40 ? String(x).slice(0, 37) + '…' : String(x); };
  var filas = roca ? filasRoca(datos) : (datos.tramos || []).slice(), f0 = roca ? 4 : 2, KD = roca ? 'D' : 'B', KH = roca ? 'E' : 'C', met = function (x) { return n(x[KD]) === null ? '?' : n(x[KD]).toFixed(2) + '–' + (n(x[KH]) === null ? '?' : n(x[KH]).toFixed(2)) + ' m'; };
  // 1. lo de la app está completo en el archivo nuevo
  filas.forEach(function (x, i) { var y = B.cel[f0 + i] || {}, fy = B.fx[f0 + i] || {};
    campos(x).forEach(function (k) { if (roca && k !== 'L' && FORM.indexOf(k) >= 0) return; if (!igual(x[k], y[k])) mal.push(met(x) + ': ' + nom(k) + ' debía ser ' + v(x[k]) + ' y salió ' + v(y[k])); });
    Object.keys(x._m || {}).forEach(function (k) { if (fy[k] || !igual(x._m[k], y[k])) { if (!(i === 0 && (k === 'K' || k === 'C'))) mal.push(met(x) + ': ' + nom(k) + ', escrito a mano, debía quedar en ' + v(x._m[k])); } }); });
  // 2 y 3. contra el archivo que se cargó
  if (mismo) {
    var ta = textoFormulas(A.xml), tb = textoFormulas(B.xml), grupo = function (C) { var o = {}, l = []; Object.keys(C).map(Number).filter(function (r) { return r >= f0; }).sort(function (p, q) { return p - q; }).forEach(function (r) { var x = C[r]; if (n(x[KD]) === null && n(x[KH]) === null) return; var k = n(x[KD]) + '|' + n(x[KH]); if (!o[k]) { o[k] = []; l.push(k); } o[k].push(r); }); return { o: o, l: l }; }, ga = grupo(A.cel), gb = grupo(B.cel);
    ga.l.forEach(function (k) { var a = ga.o[k], b = gb.o[k], x = A.cel[a[0]]; if (!b) { cam.push(met(x) + ': ya no está'); return; }
      if (a.length !== b.length) cam.push(met(x) + ': ' + (b.length > a.length ? 'se agregaron ' + (b.length - a.length) : 'se quitaron ' + (a.length - b.length)) + (roca ? ' estructura(s)' : ' fila(s)'));
      for (var i = 0; i < Math.min(a.length, b.length); i++) { var p = A.cel[a[i]], q = B.cel[b[i]], fa = A.fx[a[i]] || {}, fb = B.fx[b[i]] || {};
        campos(p, q).forEach(function (c) { if ((fa[c] || fb[c]) && !(roca && c === 'L')) return; if ((roca && (c === 'C' || c === 'K')) || (!roca && c === 'A')) return; if (!igual(p[c], q[c])) cam.push(met(p) + ': ' + nom(c) + ' ' + v(p[c]) + ' → ' + v(q[c])); });
        if (a[i] === b[i] && a.length === b.length) campos(ta[a[i]], tb[b[i]]).forEach(function (c) { var o = (ta[a[i]] || {})[c], w = (tb[b[i]] || {})[c]; if (o === w || (c === KD && (o === undefined) !== (w === undefined)) || (roca && c === 'L' && !igual(p.L, q.L)) || (roca && FEST.indexOf(c) >= 0 && !EST.some(function (e) { return !vacio(p[e]); }) && EST.some(function (e) { return !vacio(q[e]); }))) return; mal.push(met(p) + ': cambió la fórmula de ' + nom(c)); }); } });
    gb.l.forEach(function (k) { if (!ga.o[k]) cam.push(met(B.cel[gb.o[k][0]]) + ': agregada'); });
  }
  return { mal: mal, cambios: cam, filas: filas.length };
}

G.LogMotor = { revisar: revisar, leer: leer, escribirRoca: escribirRoca, escribirSuelo: escribirSuelo, filasRoca: filasRoca, EST: EST, ENTRADA: ENTRADA, n: n };
})(typeof window !== 'undefined' ? window : globalThis);
