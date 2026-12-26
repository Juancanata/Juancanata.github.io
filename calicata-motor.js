/* Calicatas · cálculos de los ensayos y llenado de los formatos Excel de Stantec. Usa PermMotor. Funciona en el navegador y en node. */
(function (G) {
  'use strict';
  var M = function () { return G.PermMotor; };
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function txt(v) { v = v == null ? '' : String(v).trim(); return v || null; }
  function serie(iso) { if (!/^\d{4}-\d\d-\d\d/.test(iso || '')) return null; var p = iso.split('-'); return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2].slice(0, 2)) - Date.UTC(1899, 11, 30)) / 864e5); }
  function dmy(iso) { return /^\d{4}-\d\d-\d\d/.test(iso || '') ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
  function miles(v, d) { var x = n(v); if (x === null) return ''; var p = x.toFixed(d || 0).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); }

  /* ---------- cálculos ---------- */
  // densidad del agua (g/cm³) con la temperatura en °C, fórmula de Kell
  function rhoAgua(t) { t = n(t); if (t === null) return null; return Math.round((999.83952 + 16.945176 * t - 7.9870401e-3 * t * t - 46.170461e-6 * t * t * t + 105.56302e-9 * Math.pow(t, 4) - 280.54253e-12 * Math.pow(t, 5)) / (1 + 16.879850e-3 * t) / 1000 * 1e5) / 1e5; }
  function cono(e) {
    var pm = n(e.mat), ta = n(e.tara) || 0, a = n(e.ini), c = n(e.cono), f = n(e.fin), r = n(e.rho), w = n(e.hum), o = {};
    o.hum = pm === null ? null : pm - ta; o.neta = a === null || c === null || f === null ? null : a - c - f; o.vol = o.neta === null || !(r > 0) ? null : o.neta / r;
    o.dens = o.hum !== null && o.vol > 0 ? o.hum / o.vol : null; o.seca = o.dens !== null && w !== null ? o.dens / (1 + w / 100) : null; return o;
  }
  // volumen mínimo del hueco, ASTM D1556, según el tamaño máximo en pulgadas. null = no corresponde cono
  function volMin(tm) { tm = n(tm); if (tm === null) return null; return tm <= .5 ? 1415 : tm <= 1 ? 2125 : tm <= 2 ? 2830 : null; }
  // hueco para reemplazo por agua, ASTM D5030 tabla A1.1: tamaño máx (pulg), volumen (m³), marco o anillo, profundidad (cm)
  var ANILLO = [[3, .03, 'Marco cuadrado de 60 cm', 45], [5, .06, 'Marco cuadrado de 75 cm', 30], [8, .23, 'Anillo de 1.20 m', 60], [12, .76, 'Anillo de 1.80 m', 60], [18, 2.55, 'Anillo de 2.70 m', 90]];
  function anillo(tm) { tm = n(tm); if (tm === null) return null; for (var i = 0; i < ANILLO.length; i++) if (tm <= ANILLO[i][0]) return { tm: ANILLO[i][0], vol: ANILLO[i][1], marco: ANILLO[i][2], prof: ANILLO[i][3] }; return { tm: null }; }
  function agua(e) {
    var pm = n(e.mat), am = n(e.am), af = n(e.af), r = rhoAgua(e.temp), so = (n(e.r4) || 0) + (n(e.r3) || 0) + (n(e.r34) || 0), w = n(e.hum), wf = n(e.humf), gb = n(e.gb) || 2.7, o = { rho: r, so: so };
    o.vol = am === null || af === null || r === null ? null : (af - am) * 1000 / r;   // cm³
    o.dens = pm !== null && o.vol > 0 ? pm * 1000 / o.vol : null; o.seca = o.dens !== null && w !== null ? o.dens / (1 + w / 100) : null; o.pso = pm > 0 ? so / pm * 100 : null;
    // densidad seca de la fracción menor de 3/4" (procedimiento B), igual que el formato
    if (o.vol > 0 && wf !== null && pm !== null) { var v = (af - am) * 1000 - so * 1000 / (gb * r); o.finos = v > 0 ? (pm - so) * 1000 / (1 + wf / 100) / v : null; }
    return o;
  }
  /* infiltración: h = niveles en cm; t = tiempo acumulado en s; D = diámetro del hueco en cm */
  function infil(e) {
    var D = n(e.D), H = [], T = [], o = { f: [], kh: null, kp: null, H: H, T: T };
    (e.h || []).forEach(function (x, i) { var a = n(x), b = n((e.t || [])[i]); if (a !== null && b !== null) { H.push(a); T.push(b); } });
    if (!(D > 0) || H.length < 2) return o; var R = D / 2, sh = 0, sp = 0, m = 0;
    for (var i = 0; i < H.length; i++) {
      var dt = T[i] - T[0]; if (!i || !(dt > 0) || !(H[i] > 0) || !(H[i] < H[0])) { o.f.push(null); continue; }
      var k = Math.PI * D * Math.log(H[0] / H[i]) / (11 * dt), p = R * Math.log((2 * H[0] + R) / (2 * H[i] + R)) / (2 * dt);
      o.f.push({ h: k, p: p }); sh += Math.log(k); sp += Math.log(p); m++;
    }
    if (m) { o.kh = Math.exp(sh / m); o.kp = Math.exp(sp / m); } o.R = R; return o;
  }
  function vel(e) {
    var D = n(e.D), H = n(e.H), it = (n(e.it) || 0) * Math.PI / 180, ib = (n(e.ib) || 0) * Math.PI / 180, fr = n(e.fric) || 0;
    var su = function (T) { T = n(T); if (T === null || !(D > 0) || !(H > 0)) return null; T -= fr; return 1e3 * 12 * T / (Math.PI * D * D * (D / Math.cos(it) + D / Math.cos(ib) + 6 * H)); };
    var a = su(e.tmax), b = su(e.trem); return { su: a, sur: b, st: a > 0 && b > 0 ? a / b : null };
  }

  /* ---------- qué ensayo conviene según el material ----------
     e: estrato {sucs, g, s, f, tm (pulgadas), comp, hum, pl, can, bol, blo, de, a}; ctx: {na, pared}. Cada ensayo sale con v: 'si', 'quiza' o 'no', y el porqué. */
  function sugiere(e, ctx) {
    e = e || {}; ctx = ctx || {}; var cl = G.Sucs.clase(e.sucs), fino = cl === 'fino', org = /^(OL|OH|PT)$/.test(e.sucs || ''), tm = n(e.tm), na = n(ctx.na), co = [].concat(e.comp || []).join(' ');
    var agua1 = /satur/i.test(e.hum || '') || (na !== null && n(e.a) !== null && n(e.a) > na), blando = /blanda/.test(co), dura = /dura/.test(co), cae = /derrumb/i.test(ctx.pared || ''), R = {}, p = function (k, v, t) { R[k] = { v: v, por: t }; };
    if (org) {
      var o = 'Suelo orgánico: se retira, no se ensaya'; p('cono', 'no', o); p('agua', 'no', o); p('inf', 'no', o);
      if (e.sucs === 'OH' || blando) p('vel', 'quiza', 'Solo si piden su resistencia; con raíces no sirve'); else p('vel', 'no', o); R.orden = []; return R;
    }
    // densidad
    var mal = cae ? 'Las paredes se caen: el hueco no mantiene su forma' : agua1 ? 'El agua entra al hueco y cambia el volumen' : blando ? 'Suelo blando: el hueco se deforma al excavar' : '';
    if (mal) { p('cono', 'no', mal); p('agua', 'no', mal); }
    else {
      var suelta = cl === 'limpio' && /suelta/.test(co) && !/densa/.test(co);
      if (tm === null) { p('cono', fino ? 'si' : 'quiza', fino ? 'Suelo fino firme: hueco de 1415 cm³ o más' : 'Falta el tamaño máximo para saberlo'); p('agua', fino ? 'no' : 'quiza', fino ? 'El cono es más rápido y basta' : 'Falta el tamaño máximo para saberlo'); }
      else {
        if (tm > 3) p('cono', 'no', 'Hay partículas mayores de 3": no entran en el hueco del cono'); else if (tm > 2) p('cono', 'quiza', 'Partículas de más de 2": mejor por agua'); else p('cono', suelta ? 'quiza' : 'si', suelta ? 'Limpia y suelta: el hueco puede caerse' : 'Partículas de hasta ' + tm + '": hueco de ' + volMin(tm) + ' cm³ o más');
        var an = anillo(tm); if (tm <= 2) p('agua', fino ? 'no' : 'quiza', fino ? 'El cono es más rápido y basta' : 'Se puede, pero el cono es más rápido'); else if (!an.tm) p('agua', 'si', 'Con bolones y bloques: anillo de 1.20 m o más, donde no haya bloques de más de 18"'); else p('agua', 'si', 'Partículas de hasta ' + tm + '": ' + an.marco.toLowerCase() + ' y hueco de ' + an.vol + ' m³ o más');
      }
    }
    // infiltración
    if (agua1) p('inf', 'no', 'Bajo el nivel de agua no hay infiltración: se mide con otro ensayo'); else if (cae) p('inf', 'quiza', 'Las paredes se caen: pon 5 cm de grava al fondo y trabaja rápido'); else if (/^G[WP]$/.test(e.sucs || '')) p('inf', 'quiza', 'Grava limpia: el agua se va muy rápido, prepara varios baldes'); else if (fino && e.pl === 'A') p('inf', 'quiza', 'Arcilla plástica: puede bajar menos de 1 cm en una hora'); else p('inf', 'si', 'Material sobre el nivel de agua: mide cuánto infiltra');
    // veleta
    if (!fino) p('vel', 'no', 'En arenas y gravas la veleta no mide resistencia sin drenaje'); else if (dura) p('vel', 'no', 'Muy dura: pasa los 200 kPa de la norma. Usa penetrómetro de bolsillo'); else if ((n(e.g) || 0) >= 15 || (n(e.s) || 0) >= 30) p('vel', 'quiza', 'Con tanta arena o grava el torque sale alto'); else p('vel', 'si', 'Suelo fino: mide la resistencia pico y la remoldeada');
    R.orden = ['agua', 'cono', 'vel', 'inf'].filter(function (k) { return R[k].v === 'si'; }); return R;
  }

  /* ---------- fotos y dibujos dentro del Excel ---------- */
  async function lee(L, p) { L.extra = L.extra || {}; return L.extra[p] != null ? L.extra[p] : L.leer(p); }
  // mdw: ancho en píxeles de un dígito con la letra base del libro (7 con Calibri 11; 9 con Helv 12)
  function medidas(xml, mdw) {
    var W = [], dw = +((/defaultColWidth="([\d.]+)"/.exec(xml) || [])[1] || 9.14), dh = +((/defaultRowHeight="([\d.]+)"/.exec(xml) || [])[1] || 15), H = {};
    xml.replace(/<col [^>]*>/g, function (c) { var a = +/min="(\d+)"/.exec(c)[1], b = Math.min(+/max="(\d+)"/.exec(c)[1], 200), w = /hidden="(1|true)"/.test(c) ? 0 : +((/ width="([\d.]+)"/.exec(c) || [])[1] || dw); for (var i = a; i <= b; i++) W[i] = w; });
    xml.replace(/<row [^>]*>/g, function (r) { H[+/ r="(\d+)"/.exec(r)[1]] = /hidden="(1|true)"/.test(r) ? 0 : +((/ ht="([\d.]+)"/.exec(r) || [])[1] || dh); });
    return { w: function (c) { return Math.trunc((W[c] == null ? dw : W[c]) * (mdw || 7) + .5) * 9525; }, h: function (r) { return Math.round((H[r] == null ? dh : H[r]) * 12700); } };
  }
  /* pone cada imagen dentro de su caja sin deformarla. I = [{b: bytes, ext: 'jpeg'|'png', w, h, caja: {c0, f0, c1, f1, x, an, y, al}, llena}] (columnas y filas desde 1; x, an, y, al: parte de la caja de 0 a 1) */
  async function imagenes(L, hoja, I) {
    I = I.filter(function (i) { return i && i.b && i.b.length; }); if (!I.length) return;
    var S = L.sheets[hoja], rel = await lee(L, S.path.replace('worksheets/', 'worksheets/_rels/') + '.rels'), dib = 'xl/drawings/' + /drawings\/(drawing\d+\.xml)"/.exec(rel)[1], rp = dib.replace('drawings/', 'drawings/_rels/') + '.rels';
    var D = await lee(L, dib), R = await lee(L, rp), CT = await lee(L, '[Content_Types].xml'), me = medidas(S.xml, L.mdw), k = Object.keys(L.extra).filter(function (x) { return /media\/cal/.test(x); }).length;
    I.forEach(function (im) {
      var c = im.caja, W = 0, H = 0, i; for (i = c.c0; i <= c.c1; i++) W += me.w(i); for (i = c.f0; i <= c.f1; i++) H += me.h(i);
      var x0 = W * (c.x || 0), y0 = H * (c.y || 0), aw = W * (c.an || 1), ah = H * (c.al || 1), m = im.llena ? 0 : 40000; x0 += m; y0 += m; aw -= 2 * m; ah -= 2 * m;
      var w = aw, h = ah; if (!im.llena) { var e = Math.min(aw / im.w, ah / im.h); w = im.w * e; h = im.h * e; x0 += (aw - w) / 2; y0 += (ah - h) / 2; }
      var col = c.c0, fil = c.f0; while (x0 >= me.w(col) && col < c.c1) { x0 -= me.w(col); col++; } while (y0 >= me.h(fil) && fil < c.f1) { y0 -= me.h(fil); fil++; }
      k++; var nm = 'cal' + k + '.' + im.ext, id = 'rIdCal' + k; L.extra['xl/media/' + nm] = im.b;
      R = R.replace('</Relationships>', '<Relationship Id="' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/' + nm + '"/></Relationships>');
      var ns = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
      D = D.replace(/<\/xdr:wsDr>\s*$/, (im.llena ? '<xdr:twoCellAnchor editAs="twoCell">' : '<xdr:oneCellAnchor>') + '<xdr:from><xdr:col>' + (col - 1) + '</xdr:col><xdr:colOff>' + Math.round(x0) + '</xdr:colOff><xdr:row>' + (fil - 1) + '</xdr:row><xdr:rowOff>' + Math.round(y0) + '</xdr:rowOff></xdr:from>' + (im.llena ? '<xdr:to><xdr:col>' + c.c1 + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + c.f1 + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>' : '<xdr:ext cx="' + Math.round(w) + '" cy="' + Math.round(h) + '"/>') +
        '<xdr:pic ' + ns + '><xdr:nvPicPr><xdr:cNvPr id="' + (900 + k) + '" name="Foto ' + k + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="' + id + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + Math.round(w) + '" cy="' + Math.round(h) + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' + (im.llena ? '' : '<a:ln w="6350"><a:solidFill><a:srgbClr val="8F877E"/></a:solidFill></a:ln>') + '</xdr:spPr></xdr:pic><xdr:clientData/></xdr:' + (im.llena ? 'twoCellAnchor' : 'oneCellAnchor') + '></xdr:wsDr>');
      if (CT.indexOf('Extension="' + im.ext + '"') < 0) CT = CT.replace(/<Types [^>]*>/, function (t) { return t + '<Default Extension="' + im.ext + '" ContentType="image/' + im.ext + '"/>'; });
    });
    L.extra[dib] = D; L.extra[rp] = R; L.extra['[Content_Types].xml'] = CT;
  }
  // de 1 a 4 fotos en una caja: una al centro, dos al costado, o 2 × 2
  function reparte(F, caja) {
    F = (F || []).slice(0, 4); var c2 = F.length > 1, f2 = F.length > 2;
    return F.map(function (f, i) { return { b: f.b, ext: f.ext || 'jpeg', w: f.w, h: f.h, caja: Object.assign({}, caja, { x: c2 ? (i % 2) * .5 : 0, an: c2 ? .5 : 1, y: f2 ? Math.floor(i / 2) * .5 : 0, al: f2 ? .5 : 1 }) }; });
  }

  /* ---------- los 5 formatos ---------- */
  function poner(L, h, O) { Object.keys(O).forEach(function (r) { M().fijar(L, h, r, O[r]); }); }
  function coord(p, v, d, u) { var x = miles(v, d); return p + (x ? ' ' + x + (u || '') : ''); }
  async function exCono(buf, C, e, fotos) {
    var L = await M().abrir(buf), h = '1', c = cono(e);
    poner(L, h, { E2: txt(C.nproy), D8: txt(C.nproy), D9: txt(C.cli), D10: txt(C.ubic), J8: txt(C.cod), J9: serie(e.fecha), D11: coord('N:', C.norte, 2), F11: coord('E:', C.este, 2), D12: coord('C:', C.cota, 2), D13: txt(e.quien || C.ing), J11: txt(e.tipo), J12: txt(e.suelo),
      F16: n(e.estr), F17: n(e.mat), F18: n(e.tara) || 0, F20: n(e.ini), F21: n(e.cono), F22: n(e.fin), F24: n(e.rho) });
    (e.obs || []).slice(0, 5).forEach(function (t, i) { M().fijar(L, h, 'D' + (49 + i), txt(t)); });
    await imagenes(L, h, reparte(fotos, { c0: 2, f0: 28, c1: 11, f1: 46 }));
    var r = await M().guardar(L); r.calc = c; r.hoja = h; return r;
  }
  async function exAgua(buf, C, e, fotos) {
    var L = await M().abrir(buf), h = 'IMPRIMIR', c = agua(e), g = function (k) { var x = n(e[k]); return x === null ? null : Math.round(x * 1e6) / 1000; };
    poner(L, h, { C8: txt(C.nproy), C9: txt(C.cli), C10: txt(C.ubic), I8: txt(C.cod), I9: serie(e.fecha), I10: serie(e.fecha), D11: n(C.norte), F11: n(C.este), C12: coord('C:', C.cota, 2), C13: txt(e.quien || C.ing), I13: txt(C.ing), I11: txt(e.tipo), I12: txt(e.suelo),
      E16: txt(C.cod), E17: txt(e.met || 'A'), K18: n(e.mat), L18: n(e.am), M18: n(e.af), E24: n(e.temp), E25: c.rho, E28: n(e.hum) === null ? 'Pendiente' : n(e.hum), E29: c.seca === null ? 'Pendiente' : Math.round(c.seca * 1000) / 1000, E30: txt(e.marco),
      K43: g('r4'), K44: g('r3'), K45: g('r34'), G62: n(e.humf) === null ? null : n(e.humf) / 100, D63: n(e.gb) || 2.7 });
    (e.obs || []).slice(0, 5).forEach(function (t, i) { M().fijar(L, h, 'C' + (49 + i), txt(t)); });
    await imagenes(L, h, reparte(fotos, { c0: 1, f0: 32, c1: 9, f1: 46 }));
    var r = await M().guardar(L); r.calc = c; r.hoja = h; return r;
  }
  async function exInfil(buf, C, e) {
    var L = await M().abrir(buf), h = 'Perm-Variable', c = infil(e), m = Math.min(12, c.H.length), i, D = n(e.D);
    poner(L, h, { D2: 'Cliente: ' + (C.cli || ''), B5: 'Número proyecto: ' + (C.proy || ''), D5: 'Proyecto: ' + (C.nproy || ''), K5: txt(C.cod), D6: txt(C.cli), J6: serie(e.fecha), D7: txt(C.ubic), J7: e.suelo ? e.suelo + ' (*)' : null, D8: coord('Norte:  ', C.norte), F8: coord('Este:  ', C.este), J8: n(C.cota), D9: txt(e.quien || C.ing),
      E22: D, E23: D, E24: c.H[0], E25: c.H[m - 1], E26: m ? c.T[m - 1] - c.T[0] : null, J22: D === null ? null : D / 2, J23: c.H[0], J24: c.H[m - 1], J25: 0, J26: m ? c.T[m - 1] - c.T[0] : null });
    for (i = 0; i < 12; i++) {
      var f = 30 + i, a = i < m ? c.H[i] : null, t = i < m ? c.T[i] - c.T[0] : null; poner(L, h, { ['C' + f]: a, ['H' + f]: a, ['D' + f]: t, ['I' + f]: t });
      if (i >= m) { M().soltarFormula(L, h, 'E' + f, null); M().soltarFormula(L, h, 'J' + f, null); }
    }
    (e.obs || []).slice(0, 2).forEach(function (x, k) { M().fijar(L, h, 'D' + (64 + k), x ? '• ' + x : null); });
    var r = await M().guardar(L); r.calc = c; r.hoja = h; return r;
  }
  async function exVel(buf, C, e) {
    var L = await M().abrir(buf), h = 'IMPRIMIR', c = vel(e), fr = n(e.fric) || 0;
    poner(L, h, { F2: 'Cliente: ' + (C.cli || ''), B5: 'Número proyecto: ' + (C.proy || ''), F5: 'Proyecto: ' + (C.nproy || ''), P5: txt(C.cod), E6: txt(C.cli), P6: dmy(e.fecha), E7: txt(C.ubic), P7: dmy(e.fecha), F8: n(C.norte) === null ? null : miles(C.norte, 2) + ' m', J8: n(C.este) === null ? null : miles(C.este, 2) + ' m',
      P8: txt(e.tipo), E9: n(C.cota) === null ? null : n(C.cota).toFixed(2) + ' msnm', I9: n(e.zo), M9: n(e.zf), P9: e.suelo ? e.suelo + ' (*)' : null, E10: txt(e.quien || C.ing), P13: txt(e.forma), P14: n(e.D), P15: n(e.H), P16: n(e.d), P17: n(e.it) || 0, P18: n(e.ib) || 0, P19: n(e.zo), P20: n(e.zf),
      P24: n(e.seg), P25: n(e.tmax) === null ? null : n(e.tmax) - fr, P26: n(e.trem) === null ? null : n(e.trem) - fr });
    (e.obs || []).slice(0, 6).forEach(function (x, k) { M().fijar(L, h, 'E' + (53 + k), x ? '• ' + x : null); });
    var r = await M().guardar(L); r.calc = c; r.hoja = h; return r;
  }
  /* Hoja de registro: el formato trae 2 estratos fijos; aquí se reparten sus filas (23 a 45) según los que haya y crecen si el texto es largo */
  async function exRegistro(buf, C, R) {
    var crece = false, L = await M().abrir(buf), h = 'Registro', S = L.sheets[h], E = R.estratos.slice(0, 11), N = E.length, na = n(R.na), f2 = function (x) { return n(x) === null ? '' : n(x).toFixed(2); };
    poner(L, h, { M2: 'Client: ' + (C.cli || ''), BA2: 'Test Pit N° \n\n                 ' + (C.cod || ''), B7: 'Project Number: ' + (C.proy || ''), M7: 'Project:  ' + (C.nproy || ''), B9: 'Company: Stantec Perú S.A.', H11: /manual/i.test(C.metodo || '') ? 'x' : null, M11: /manual/i.test(C.metodo || '') ? null : 'x',
      B15: 'Responsable Operator: ' + [C.oper, C.contr].filter(Boolean).join(' · '), B16: 'Helpers: ' + (C.ayud || ''), Q9: coord('North (WGS84):', C.norte, 2, ' m'), Q10: coord('East (WGS84):', C.este, 2, ' m'), Q15: 'Elevation: ' + (n(C.cota) === null ? '' : n(C.cota).toFixed(2) + ' msnm'), Q16: 'General Location: ' + (C.ubic || ''),
      Z9: 'Total Depth: ' + (f2(R.prof) ? f2(R.prof) + ' m' : ''), Z10: 'Width: ' + (n(C.ancho) === null ? '' : n(C.ancho) + ' m'), Z15: 'Length: ' + (n(C.largo) === null ? '' : n(C.largo) + ' m'), AE9: 'Depth Water Table: ' + (na === null ? 'no detectado' : f2(na) + ' m'), AE10: 'Depth of rock: ' + (n(R.roca) === null ? 'no detectada' : f2(R.roca) + ' m'),
      AE15: 'Start Date: ' + dmy(C.ini), AE16: 'Finish Date: ' + dmy(C.fin || C.ini), AP10: 'Field Engineer: \n\n' + (C.ing || ''), AP16: 'SHEET N° 1', AV16: 'of: 1' });
    if (N) {
      var COL = []; (function () { for (var i = 2; i <= 61; i++) { var s = '', q = i; while (q) { var r = (q - 1) % 26; s = String.fromCharCode(65 + r) + s; q = (q - 1 - r) / 26; } COL.push(s); } })();
      var est = {}, copia = function (m) { est[m] = {}; COL.forEach(function (c) { var x = S.cells[c + m]; est[m][c] = x ? x.attrs : null; }); }; [23, 24, 26, 27, 28, 45].forEach(copia);
      var ren = E.map(function (e) { return String(e.desc || '').split('\n').reduce(function (a, l) { return a + Math.max(1, Math.ceil(l.length / 118)); }, 0) + 1; }), tot = ren.reduce(function (a, b) { return a + b; }, 0), FIL = 23, min = Math.max(2, Math.min(3, Math.floor(FIL / N)));
      var fil = ren.map(function (r) { return Math.max(min, Math.floor(FIL * r / tot)); }), sum = function () { return fil.reduce(function (a, b) { return a + b; }, 0); };
      while (sum() > FIL) { var g = fil.indexOf(Math.max.apply(null, fil)); fil[g]--; } while (sum() < FIL) { var mx = 0; ren.forEach(function (r, i) { if (r / fil[i] > ren[mx] / fil[mx]) mx = i; }); fil[mx]++; }
      // si caben, los 2 estratos quedan como en el formato original: filas 23-26 y 27-45
      if (N === 2 && ren[0] * 14.6 + 6 <= 4 * 13.5 + 6 && ren[1] * 14.6 + 6 <= 19 * 13.5 + 20) fil = [4, 19];
      var f = 23, uni = [], alto = {}, sim = [];
      E.forEach(function (e, i) {
        var a = f, b = f + fil[i] - 1, ult = i === N - 1, ht = N === 2 && fil[0] === 4 && fil[1] === 19 ? 13.5 : Math.max(13.5, Math.ceil((ren[i] * 14.6 + 6) / fil[i] * 2) / 2); if (ht > 13.5) crece = true; f = b + 1;
        for (var r = a; r <= b; r++) {
          alto[r] = ht;
          COL.forEach(function (c) {
            var m = r === a ? (i ? 27 : 23) : r === b ? (ult ? 45 : i && !/^[H-J]$/.test(c) ? 45 : 26) : i ? 28 : 24; if (c === 'K') m = r === 23 ? 23 : 28; if (!i && ult && /^[H-J]$/.test(c) && r === b) m = 45;
            var at = est[m][c], x = S.cells[c + r]; if (at == null && !x) return; if (!x) x = S.cells[c + r] = { attrs: '', nueva: true }; x.attrs = at || ''; x.v = null; x.cambio = true;
          });
        }
        poner(L, h, { ['B' + a]: e.sucs ? e.sucs + '\n(*)' : null, ['F' + a]: i + 1, ['H' + a]: n(e.de), ['L' + a]: txt(e.desc) }); if (ult) M().fijar(L, h, 'H' + b, n(e.a));
        var mu = e.mu || {}, am = i ? a : 22; if (mu.n) poner(L, h, { ['BA' + am]: mu.n, ['BC' + am]: f2(mu.de) + ' a ' + f2(mu.a), ['BF' + am]: dmy(mu.fecha) + (mu.hora ? '\n' + mu.hora : '') });
        uni.push('B' + a + ':C' + b, 'F' + a + ':G' + a, 'H' + a + ':J' + a, 'L' + a + ':AZ' + b, 'BA' + am + ':BB' + b, 'BC' + am + ':BE' + b, 'BF' + am + ':BI' + b); if (ult) uni.push('H' + b + ':J' + b);
        sim.push({ e: e, caja: { c0: 4, f0: a, c1: 5, f1: b } });
      });
      // la fila 22 cierra la cabecera; las uniones viejas de 22 a 45 se cambian por las nuevas
      S.xml = S.xml.replace(/<mergeCells[^>]*>([\s\S]*?)<\/mergeCells>/, function (m, x) { var L2 = (x.match(/ref="[^"]+"/g) || []).map(function (q) { return q.slice(5, -1); }).filter(function (q) { var p = q.match(/\d+/g).map(Number); return !(p[0] >= 22 && p[1] <= 45); }).concat(uni); return '<mergeCells count="' + L2.length + '">' + L2.map(function (q) { return '<mergeCell ref="' + q + '"/>'; }).join('') + '</mergeCells>'; });
      S.xml = S.xml.replace(/<row r="(\d+)"([^>]*?)(\/?)>/g, function (m, r, at, z) { return alto[r] ? '<row r="' + r + '"' + at.replace(/ ht="[^"]*"| customHeight="[^"]*"/g, '') + ' ht="' + alto[r] + '" customHeight="1"' + z + '>' : m; });
      var me = medidas(S.xml, L.mdw), simb = [];
      if (R.simbolo) for (var s = 0; s < sim.length; s++) { var W = me.w(4) + me.w(5), H = 0; for (var q = sim[s].caja.f0; q <= sim[s].caja.f1; q++) H += me.h(q); var im = await R.simbolo(sim[s].e.sucs, W / 9525, H / 9525); if (im) simb.push({ b: im, ext: 'png', llena: true, caja: sim[s].caja }); }
      await imagenes(L, h, simb);
    }
    if (crece) { // creció el cuadro de estratos: que siga saliendo en una página
      if (!/fitToPage/.test(S.xml)) S.xml = /<sheetPr[^>]*\/>/.test(S.xml) ? S.xml.replace(/<sheetPr([^>]*)\/>/, '<sheetPr$1><pageSetUpPr fitToPage="1"/></sheetPr>') : /<sheetPr/.test(S.xml) ? S.xml.replace(/<\/sheetPr>/, '<pageSetUpPr fitToPage="1"/></sheetPr>') : S.xml.replace(/(<worksheet[^>]*>)/, '$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
      S.xml = S.xml.replace(/<pageSetup([^>]*?)\/>/, function (m, a) { return '<pageSetup' + a.replace(/ (scale|fitToWidth|fitToHeight)="[^"]*"/g, '') + ' fitToWidth="1" fitToHeight="1"/>'; });
    }
    await imagenes(L, h, reparte(R.fotos, { c0: 2, f0: 47, c1: 61, f1: 67 }));
    if (R.ubica) await imagenes(L, h, [{ b: R.ubica.b, ext: R.ubica.ext || 'jpeg', w: R.ubica.w, h: R.ubica.h, caja: { c0: 53, f0: 8, c1: 61, f1: 16 } }]);
    // la hoja lleva el código de la calicata, como en el original
    var nh = String(C.cod || 'Registro').replace(/[\\\/?*\[\]:']/g, '-').slice(0, 31), nx = nh.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), wb = await lee(L, 'xl/workbook.xml'); L.extra['xl/workbook.xml'] = wb.replace('name="Registro"', 'name="' + nx + '"').replace(/'Registro'!/g, "'" + nx + "'!");
    var r = await M().guardar(L); r.hoja = h; return r;
  }
  /* latitud y longitud (WGS84) a UTM, serie de Krüger: error menor de 1 mm */
  function utm(lat, lon) {
    var a = 6378137, f = 1 / 298.257223563, q = f / (2 - f), q2 = q * q, q3 = q2 * q, q4 = q3 * q, A = a / (1 + q) * (1 + q2 / 4 + q4 / 64), al = [q / 2 - 2 / 3 * q2 + 5 / 16 * q3 + 41 / 180 * q4, 13 / 48 * q2 - 3 / 5 * q3 + 557 / 1440 * q4, 61 / 240 * q3 - 103 / 140 * q4, 49561 / 161280 * q4];
    var z = Math.min(60, Math.floor((lon + 180) / 6) + 1), r = Math.PI / 180, l = (lon - (z * 6 - 183)) * r, e = Math.sqrt(f * (2 - f)), sf = Math.sin(lat * r), t = Math.sinh(Math.atanh(sf) - e * Math.atanh(e * sf)), x = Math.atan2(t, Math.cos(l)), y = Math.atanh(Math.sin(l) / Math.sqrt(1 + t * t)), N = x, E = y;
    al.forEach(function (k, i) { var j = 2 * (i + 1); N += k * Math.sin(j * x) * Math.cosh(j * y); E += k * Math.cos(j * x) * Math.sinh(j * y); });
    return { z: z, h: lat < 0 ? 'S' : 'N', n: .9996 * A * N + (lat < 0 ? 1e7 : 0), e: 5e5 + .9996 * A * E };
  }
  G.CalMotor = { imagenes: imagenes, reparte: reparte, n: n, utm: utm, rhoAgua: rhoAgua, cono: cono, agua: agua, infil: infil, vel: vel, volMin: volMin, anillo: anillo, ANILLO: ANILLO, dmy: dmy, serie: serie, exCono: exCono, exAgua: exAgua, exInfil: exInfil, exVel: exVel, exRegistro: exRegistro, sugiere: sugiere };
})(typeof window !== 'undefined' ? window : globalThis);
