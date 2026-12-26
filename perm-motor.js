/* Permeabilidad Lefranc · motor: llena la plantilla .xlsx de Stantec, recalcula las fórmulas y actualiza el gráfico.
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
  if (e < 0) throw new Error('Plantilla .xlsx dañada');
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
function splitRef(r) { var m = /^([A-Z]+)(\d+)$/.exec(r); return { c: colNum(m[1]), r: +m[2] }; }
var CELL_RE = /<c r="([A-Z]+\d+)"([^>\/]*)(?:\/>|>([\s\S]*?)<\/c>)/g;

/* ---------- Fórmulas ---------- */
function shiftFormula(f, dr, dc) {
  // mueve las referencias relativas (sin $) dentro de una fórmula compartida
  var out = '', i = 0;
  while (i < f.length) {
    var ch = f[i];
    if (ch === '"') { var j = f.indexOf('"', i + 1); while (f[j + 1] === '"') j = f.indexOf('"', j + 2); out += f.slice(i, j + 1); i = j + 1; continue; }
    if (ch === "'") { var k = f.indexOf("'", i + 1); out += f.slice(i, k + 1); i = k + 1; continue; }
    var m = /^(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\w(])/.exec(f.slice(i));
    var prev = i ? f[i - 1] : '';
    if (m && !/[A-Za-z0-9_.]/.test(prev)) {
      var c = colNum(m[2]), r = +m[4];
      if (!m[1]) c += dc; if (!m[3]) r += dr;
      out += m[1] + colStr(c) + m[3] + r; i += m[0].length; continue;
    }
    var w = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(f.slice(i));
    if (w) { out += w[0]; i += w[0].length; continue; }
    out += ch; i++;
  }
  return out;
}
function tokenize(f) {
  var t = [], i = 0, m;
  while (i < f.length) {
    var s = f.slice(i), ch = f[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '"') { var j = i + 1, v = ''; for (;;) { if (f[j] === '"' && f[j + 1] === '"') { v += '"'; j += 2; } else if (f[j] === '"') break; else v += f[j++]; } t.push({ k: 'str', v: v }); i = j + 1; continue; }
    if ((m = /^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_ ]*?))!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?/.exec(s))) {
      t.push({ k: 'ref', sh: m[1] || m[2], a: m[3] + m[4], b: m[5] ? m[5] + m[6] : null }); i += m[0].length; continue;
    }
    if ((m = /^\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?(?![\w(])/.exec(s))) {
      t.push({ k: 'ref', sh: null, a: m[1] + m[2], b: m[3] ? m[3] + m[4] : null }); i += m[0].length; continue;
    }
    if ((m = /^\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|^\.\d+/.exec(s))) { t.push({ k: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
    if ((m = /^#(?:REF!|DIV\/0!|VALUE!|NUM!|N\/A|NAME\?)/.exec(s))) { t.push({ k: 'err', v: m[0] }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_][A-Za-z0-9_.]*(?=\()/.exec(s))) { t.push({ k: 'fn', v: m[0].toUpperCase() }); i += m[0].length; continue; }
    if ((m = /^(<>|<=|>=|[-+*\/^&=<>(),:%])/.exec(s))) { t.push({ k: 'op', v: m[0] }); i += m[0].length; continue; }
    throw new Error('Fórmula no reconocida: ' + f);
  }
  return t;
}
function parse(f) {
  var t = tokenize(f), p = 0;
  function peek() { return t[p]; }
  function isOp(v) { return t[p] && t[p].k === 'op' && t[p].v === v; }
  function cmp() { var a = cat(); while (t[p] && t[p].k === 'op' && /^(=|<>|<|>|<=|>=)$/.test(t[p].v)) { var o = t[p++].v; a = { o: o, a: a, b: cat() }; } return a; }
  function cat() { var a = add(); while (isOp('&')) { p++; a = { o: '&', a: a, b: add() }; } return a; }
  function add() { var a = mul(); while (isOp('+') || isOp('-')) { var o = t[p++].v; a = { o: o, a: a, b: mul() }; } return a; }
  function mul() { var a = pw(); while (isOp('*') || isOp('/')) { var o = t[p++].v; a = { o: o, a: a, b: pw() }; } return a; }
  function pw() { var a = un(); while (isOp('^')) { p++; a = { o: '^', a: a, b: un() }; } return a; }
  function un() { if (isOp('-')) { p++; return { o: 'neg', a: un() }; } if (isOp('+')) { p++; return un(); } return prim(); }
  function prim() {
    var k = t[p++];
    if (!k) throw new Error('Fórmula incompleta: ' + f);
    if (k.k === 'num') return { n: k.v };
    if (k.k === 'str') return { s: k.v };
    if (k.k === 'err') return { e: k.v };
    if (k.k === 'ref') return { r: k };
    if (k.k === 'fn') { p++; var args = []; if (!isOp(')')) { for (;;) { if (isOp(',') ) { args.push(null); p++; continue; } args.push(cmp()); if (isOp(',')) { p++; if (isOp(')')) { args.push(null); } continue; } break; } } p++; return { fn: k.v, args: args }; }
    if (k.k === 'op' && k.v === '(') { var e = cmp(); p++; return e; }
    throw new Error('Fórmula no reconocida: ' + f);
  }
  var ast = cmp();
  if (isOp('%')) p++;
  return ast;
}
function Err(v) { this.e = v; }
function isErr(x) { return x instanceof Err; }
function num(x) {
  if (isErr(x)) return x; if (x === null || x === undefined || x === '') return x === '' ? new Err('#VALUE!') : 0;
  if (typeof x === 'number') return x; if (typeof x === 'boolean') return x ? 1 : 0;
  var n = Number(x); return isNaN(n) ? new Err('#VALUE!') : n;
}
function txt(x) {
  if (x === null || x === undefined) return ''; if (typeof x === 'boolean') return x ? 'TRUE' : 'FALSE';
  if (typeof x === 'number') return String(Number(x.toPrecision(15)));
  return String(x);
}
function ok(n) { return (typeof n !== 'number' || !isFinite(n)) ? new Err(isNaN(n) ? '#NUM!' : '#DIV/0!') : n; }

function Book(sheets) { this.sh = sheets; this.memo = {}; }
Book.prototype.cell = function (sheet, ref) {
  var key = sheet + '!' + ref;
  if (key in this.memo) { if (this.memo[key] === '__calc__') throw new Error('Referencia circular en ' + key); return this.memo[key]; }
  var c = this.sh[sheet].cells[ref], v;
  if (!c) v = null;
  else if (c.f != null) { this.memo[key] = '__calc__'; v = this.ev(c.ast || (c.ast = parse(c.f)), sheet); if (Array.isArray(v)) v = v[0]; }
  else v = c.v;
  this.memo[key] = v; return v;
};
Book.prototype.range = function (sheet, a, b) {
  var A = splitRef(a), B = splitRef(b), out = [];
  for (var r = Math.min(A.r, B.r); r <= Math.max(A.r, B.r); r++) for (var c = Math.min(A.c, B.c); c <= Math.max(A.c, B.c); c++) out.push(this.cell(sheet, colStr(c) + r));
  return out;
};
Book.prototype.ev = function (n, sheet) {
  var self = this;
  if (!n) return null;
  if ('n' in n) return n.n; if ('s' in n) return n.s; if ('e' in n) return new Err(n.e);
  if (n.r) { var sh = n.r.sh || sheet; if (!this.sh[sh]) return new Err('#REF!'); return n.r.b ? this.range(sh, n.r.a, n.r.b) : this.cell(sh, n.r.a); }
  if (n.fn) return this.fn(n.fn, n.args, sheet);
  if (n.o === 'neg') { var x = num(one(this.ev(n.a, sheet))); return isErr(x) ? x : -x; }
  var a = one(this.ev(n.a, sheet)), b = one(this.ev(n.b, sheet));
  if (n.o === '&') { if (isErr(a)) return a; if (isErr(b)) return b; return txt(a) + txt(b); }
  if (/^(=|<>|<|>|<=|>=)$/.test(n.o)) {
    if (isErr(a)) return a; if (isErr(b)) return b;
    if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
    if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
    var r;
    if (typeof a === typeof b) { var x1 = typeof a === 'string' ? a.toLowerCase() : a, y1 = typeof b === 'string' ? b.toLowerCase() : b; r = x1 < y1 ? -1 : x1 > y1 ? 1 : 0; }
    else { var rk = function (v) { return typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2; }; r = rk(a) - rk(b); }
    return { '=': r === 0, '<>': r !== 0, '<': r < 0, '>': r > 0, '<=': r <= 0, '>=': r >= 0 }[n.o];
  }
  a = num(a); b = num(b); if (isErr(a)) return a; if (isErr(b)) return b;
  switch (n.o) {
    case '+': return a + b; case '-': return a - b; case '*': return a * b;
    case '/': return b === 0 ? new Err('#DIV/0!') : a / b;
    case '^': return ok(Math.pow(a, b));
  }
  function one(v) { return Array.isArray(v) ? (v.length ? v[0] : null) : v; }
};
function flat(vals) { var o = []; vals.forEach(function (v) { if (Array.isArray(v)) o.push.apply(o, v); else o.push(v); }); return o; }
Book.prototype.fn = function (name, args, sheet) {
  var self = this;
  var E = function (i) { return self.ev(args[i], sheet); };
  var one = function (v) { return Array.isArray(v) ? v[0] : v; };
  var nums = function () { // números para AVERAGE/MAX/GEOMEAN: en rangos se ignora texto y vacío
    var out = [];
    for (var i = 0; i < args.length; i++) {
      var v = E(i);
      if (Array.isArray(v)) { for (var j = 0; j < v.length; j++) { if (isErr(v[j])) return v[j]; if (typeof v[j] === 'number') out.push(v[j]); } }
      else { var n = num(v); if (isErr(n)) return n; out.push(n); }
    }
    return out;
  };
  var x, l;
  switch (name) {
    case 'IF': {
      var c = one(E(0)); if (isErr(c)) return c;
      var b = typeof c === 'string' ? (c.toUpperCase() === 'TRUE' ? true : c.toUpperCase() === 'FALSE' ? false : new Err('#VALUE!')) : !!num(c);
      if (isErr(b)) return b;
      if (b) return args.length > 1 ? (args[1] ? E(1) : 0) : true;
      return args.length > 2 ? (args[2] ? E(2) : 0) : false;
    }
    case 'AND': case 'OR': { var lo = args.map(function (x, i) { return one(E(i)); }), er = lo.filter(isErr)[0]; if (er) return er; return name === 'AND' ? lo.every(Boolean) : lo.some(Boolean); }
    case 'ISNUMBER': return typeof one(E(0)) === 'number';
    case 'AVERAGE': l = nums(); if (isErr(l)) return l; return l.length ? l.reduce(function (a, b) { return a + b; }, 0) / l.length : new Err('#DIV/0!');
    case 'GEOMEAN': l = nums(); if (isErr(l)) return l; if (!l.length || l.some(function (v) { return v <= 0; })) return new Err('#NUM!'); return Math.exp(l.reduce(function (a, b) { return a + Math.log(b); }, 0) / l.length);
    case 'MAX': l = nums(); if (isErr(l)) return l; return l.length ? Math.max.apply(null, l) : 0;
    case 'MIN': l = nums(); if (isErr(l)) return l; return l.length ? Math.min.apply(null, l) : 0;
    case 'SUM': l = nums(); if (isErr(l)) return l; return l.reduce(function (a, b) { return a + b; }, 0);
    case 'COS': case 'SIN': x = num(one(E(0))); if (isErr(x)) return x; return name === 'COS' ? Math.cos(x) : Math.sin(x);
    case 'LN': x = num(one(E(0))); if (isErr(x)) return x; return x <= 0 ? new Err('#NUM!') : Math.log(x);
    case 'SQRT': x = num(one(E(0))); if (isErr(x)) return x; return x < 0 ? new Err('#NUM!') : Math.sqrt(x);
    case 'SIN': x = num(one(E(0))); if (isErr(x)) return x; return Math.sin(x);
    case 'ABS': x = num(one(E(0))); if (isErr(x)) return x; return Math.abs(x);
    case 'PI': return Math.PI;
    case 'RADIANS': x = num(one(E(0))); if (isErr(x)) return x; return x * Math.PI / 180;
    case 'ROUND': { x = num(one(E(0))); if (isErr(x)) return x; var d = args.length > 1 ? num(one(E(1))) : 0; if (isErr(d)) return d; d = Math.trunc(d); var f = Math.pow(10, d), sg = x < 0 ? -1 : 1; return sg * Math.round(parseFloat((Math.abs(x) * f).toPrecision(15))) / f; }
    case 'COUNT': { var cn = 0; for (var ci = 0; ci < args.length; ci++) { var cv = E(ci); if (Array.isArray(cv)) { for (var cj = 0; cj < cv.length; cj++) if (typeof cv[cj] === 'number') cn++; } else if (typeof cv === 'number' || (typeof cv === 'string' && cv.trim() !== '' && !isNaN(+cv))) cn++; } return cn; }
    case 'CONCATENATE': { var s = ''; for (var i = 0; i < args.length; i++) { var v = one(E(i)); if (isErr(v)) return v; s += txt(v); } return s; }
  }
  return new Err('#NAME?');
};

/* ---------- Libro ---------- */
async function abrir(buf) {
  var list = zipRead(buf), files = {};
  for (var i = 0; i < list.length; i++) files[list[i].name] = list[i];
  var leer = async function (n) { return td.decode(await entryBytes(files[n])); };
  var wb = await leer('xl/workbook.xml'), rels = await leer('xl/_rels/workbook.xml.rels');
  var ss = [];
  if (files['xl/sharedStrings.xml']) {
    var sx = await leer('xl/sharedStrings.xml');
    (sx.match(/<si>[\s\S]*?<\/si>/g) || []).forEach(function (si) {
      var t = ''; si.replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<t(?: [^>]*)?>([\s\S]*?)<\/t>/g, function (m, v) { t += unesc(v); }); ss.push(t);
    });
  }
  var sheets = {}, orden = [];
  wb.replace(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g, function (m, name, rid) {
    var re = new RegExp('<Relationship [^>]*Id="' + rid + '"[^>]*>'), rel = re.exec(rels)[0], tg = /Target="([^"]+)"/.exec(rel)[1];
    var path = tg.charAt(0) === '/' ? tg.slice(1) : 'xl/' + tg;
    sheets[unesc(name)] = { path: path }; orden.push(unesc(name));
  });
  for (var k = 0; k < orden.length; k++) {
    var S = sheets[orden[k]]; S.xml = await leer(S.path); S.cells = {};
    var shared = {};
    S.xml.replace(CELL_RE, function (m, r, at, body) {
      var c = { attrs: at };
      var t = (/ t="([^"]+)"/.exec(at) || [])[1];
      body = body || '';
      var fm = /<f(?: ([^>]*?))?(?:\/>|>([\s\S]*?)<\/f>)/.exec(body);
      if (fm) {
        var fa = fm[1] || '', ft = fm[2] != null ? unesc(fm[2]) : null, si = (/si="(\d+)"/.exec(fa) || [])[1];
        if (/t="shared"/.test(fa)) { if (ft != null) { shared[si] = { f: ft, at: r }; c.f = ft; } else c.sharedSi = si; }
        else c.f = ft;
      } else {
        var vm = /<v>([\s\S]*?)<\/v>/.exec(body);
        if (t === 's') c.v = vm ? ss[+vm[1]] : null;
        else if (t === 'inlineStr') { var iv = ''; body.replace(/<t(?: [^>]*)?>([\s\S]*?)<\/t>/g, function (mm, v) { iv += unesc(v); }); c.v = iv; }
        else if (t === 'str') c.v = vm ? unesc(vm[1]) : '';
        else if (t === 'b') c.v = vm ? vm[1] === '1' : null;
        else if (t === 'e') c.v = vm ? new Err(vm[1]) : null;
        else c.v = vm ? parseFloat(vm[1]) : null;
      }
      S.cells[r] = c;
    });
    Object.keys(S.cells).forEach(function (r) {
      var c = S.cells[r]; if (c.sharedSi == null) return;
      var M = shared[c.sharedSi]; if (!M) return;
      var a = splitRef(M.at), b = splitRef(r); c.f = shiftFormula(M.f, b.r - a.r, b.c - a.c);
    });
  }
  return { files: files, list: list, sheets: sheets, orden: orden, leer: leer };
}

function fijar(L, hoja, ref, val) {
  var S = L.sheets[hoja]; if (!S) throw new Error('No existe la hoja ' + hoja);
  var c = S.cells[ref];
  if (c && c.f != null) throw new Error('La celda ' + hoja + '!' + ref + ' tiene fórmula');
  if (!c) { c = S.cells[ref] = { attrs: '', nueva: true }; }
  if (val === '' || val === undefined) val = null;
  c.v = val; c.cambio = true;
}

/* cambiar o quitar la fórmula de una celda (p. ej. K y Lugeon reportados según el tipo de flujo) */
function fijarFormula(L, hoja, ref, f) {
  var S = L.sheets[hoja]; if (!S) throw new Error('No existe la hoja ' + hoja);
  var c = S.cells[ref]; if (!c) c = S.cells[ref] = { attrs: '', nueva: true };
  if (f == null || f === '') { c.f = null; c.ast = null; c.fNueva = false; c.cambio = true; c.v = null; return; }
  c.f = String(f).replace(/^=/, ''); c.ast = null; c.fNueva = true; c.sharedSi = null; c.cambio = true;
}
function soltarFormula(L, hoja, ref, val) { // la celda deja de ser fórmula y queda con un valor fijo
  var S = L.sheets[hoja]; if (!S) throw new Error('No existe la hoja ' + hoja);
  var c = S.cells[ref]; if (!c) c = S.cells[ref] = { attrs: '', nueva: true };
  c.f = null; c.ast = null; c.fNueva = false; if (val === '' || val === undefined) val = null; c.v = val; c.cambio = true;
}

function xmlCelda(r, c, val) {
  var at = c.attrs.replace(/ t="[^"]*"/, '');
  var body = '';
  if (c.f != null) {
    // conservar la etiqueta <f> original
    body = c.fxml;
  }
  if (val === null || val === undefined) return '<c r="' + r + '"' + at + (body ? '>' + body + '</c>' : '/>');
  if (isErr(val)) return '<c r="' + r + '"' + at + ' t="e">' + body + '<v>' + esc(val.e) + '</v></c>';
  if (typeof val === 'boolean') return '<c r="' + r + '"' + at + ' t="b">' + body + '<v>' + (val ? 1 : 0) + '</v></c>';
  if (typeof val === 'number') return '<c r="' + r + '"' + at + '>' + body + '<v>' + String(val) + '</v></c>';
  if (c.f != null) return '<c r="' + r + '"' + at + ' t="str">' + body + '<v>' + esc(val) + '</v></c>';
  return '<c r="' + r + '"' + at + ' t="inlineStr"><is><t xml:space="preserve">' + esc(val) + '</t></is></c>';
}

async function guardar(L) {
  var book = new Book(L.sheets), res = {};
  for (var k = 0; k < L.orden.length; k++) {
    var nombre = L.orden[k], S = L.sheets[nombre];
    var xml = S.xml.replace(CELL_RE, function (m, r, at, body) {
      var c = S.cells[r];
      if (c.f != null) {
        if (c.fNueva) c.fxml = '<f>' + esc(c.f) + '</f>';
        else { var fx = /<f(?: [^>]*?)?(?:\/>|>[\s\S]*?<\/f>)/.exec(body || ''); c.fxml = fx ? fx[0] : ''; }
        var v = book.cell(nombre, r);
        return xmlCelda(r, c, v);
      }
      if (c.cambio) return xmlCelda(r, c, c.v);
      return m;
    });
    // celdas nuevas (no existían en la plantilla)
    Object.keys(S.cells).forEach(function (r) {
      var c = S.cells[r]; if (!c.nueva || c.v == null) return;
      var p = splitRef(r), cx = xmlCelda(r, c, c.v);
      var rowRe = new RegExp('<row r="' + p.r + '"[^>]*?(?:/>|>([\\s\\S]*?)</row>)');
      var rm = rowRe.exec(xml);
      if (!rm) {
        // insertar fila nueva en orden
        var rows = [], re2 = /<row r="(\d+)"/g, mm, pos = xml.indexOf('</sheetData>');
        while ((mm = re2.exec(xml))) { if (+mm[1] > p.r) { pos = mm.index; break; } }
        xml = xml.slice(0, pos) + '<row r="' + p.r + '">' + cx + '</row>' + xml.slice(pos);
        return;
      }
      var fila = rm[0], open = /^<row [^>]*?(?=\/?>)/.exec(fila)[0], inner = rm[1] || '', hecho = false;
      inner = inner.replace(CELL_RE, function (m2, r2) { if (!hecho && splitRef(r2).c > p.c) { hecho = true; return cx + m2; } return m2; });
      if (!hecho) inner += cx;
      xml = xml.replace(fila, open + '>' + inner + '</row>');
    });
    res[S.path] = xml;
  }
  // gráficos: actualizar los valores guardados
  for (var n in L.files) {
    if (!/^xl\/charts\/chart\d+\.xml$/.test(n)) continue;
    var cx2 = await L.leer(n);
    cx2 = cx2.replace(/<c:numRef><c:f>([^<]*)<\/c:f><c:numCache>([\s\S]*?)<\/c:numCache><\/c:numRef>/g, function (m, f, cache) {
      var t = tokenize(unesc(f))[0]; if (!t || t.k !== 'ref') return m;
      var vals = t.b ? book.range(t.sh, t.a, t.b) : [book.cell(t.sh, t.a)];
      var fc = (/<c:formatCode>[\s\S]*?<\/c:formatCode>/.exec(cache) || [''])[0], pts = '';
      vals.forEach(function (v, i) { if (typeof v === 'number' && isFinite(v)) pts += '<c:pt idx="' + i + '"><c:v>' + v + '</c:v></c:pt>'; });
      return '<c:numRef><c:f>' + f + '</c:f><c:numCache>' + fc + '<c:ptCount val="' + vals.length + '"/>' + pts + '</c:numCache></c:numRef>';
    });
    res[n] = cx2;
  }
  // que Excel recalcule al abrir
  var wb = await L.leer('xl/workbook.xml');
  res['xl/workbook.xml'] = /<calcPr/.test(wb) ? wb.replace(/<calcPr([^>]*?)\/>/, function (m, a) { return '<calcPr' + a.replace(/ fullCalcOnLoad="[^"]*"/, '') + ' fullCalcOnLoad="1"/>'; }) : wb;
  var out = [];
  for (var i = 0; i < L.list.length; i++) {
    var e = L.list[i];
    if (e.name === 'xl/calcChain.xml') continue;
    if (res[e.name] != null) out.push(await mkEntry(e.name, te.encode(res[e.name])));
    else out.push(e);
  }
  // partes que agrega o cambia quien llama (fotos, dibujos): L.extra = { ruta: texto o bytes }
  for (var ex in (L.extra || {})) {
    var en = await mkEntry(ex, typeof L.extra[ex] === 'string' ? te.encode(L.extra[ex]) : L.extra[ex]), ix = out.findIndex(function (e) { return e.name === ex; });
    if (ix < 0) out.push(en); else out[ix] = en;
  }
  // quitar calcChain de las relaciones y tipos
  var quitarCC = async function (name, re) { var idx = out.findIndex(function (e) { return e.name === name; }); if (idx < 0) return; var x = td.decode(await entryBytes(out[idx])); out[idx] = await mkEntry(name, te.encode(x.replace(re, ''))); };
  await quitarCC('xl/_rels/workbook.xml.rels', /<Relationship [^>]*Target="calcChain\.xml"[^>]*\/>/);
  await quitarCC('[Content_Types].xml', /<Override [^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/);
  return { blob: zipWrite(out), book: book };
}

G.PermMotor = { mkEntry: mkEntry, zipWrite: zipWrite, zipRead: zipRead, entryBytes: entryBytes, abrir: abrir, fijar: fijar, fijarFormula: fijarFormula, soltarFormula: soltarFormula, guardar: guardar, parse: parse, Book: Book, shiftFormula: shiftFormula, isErr: isErr };
})(typeof window !== 'undefined' ? window : globalThis);
