/* Cajas de testigos dibujadas, con el tramo que se elige para cada ensayo, y el cono invertido.
   Son dibujos propios: se usan en el Plan de muestreo, en Tubería, en los manuales y en la hoja de ejemplos del Excel. */
(function () {
  'use strict';
  var RJ = '#D3201F', W = 700, SC = 640, X0 = 30, uid = 0;
  // número al azar que siempre sale igual, para que el dibujo no cambie
  function azar(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function f1(v) { return v.toFixed(1); }
  /* Filas de la caja. Cada pieza: [tipo, largo en m, opción]
     c = testigo sano · z = tramo roto · t = taco con profundidad · e = vacío
     opción de c: i/d = extremo izquierdo o derecho inclinado, v = vetilla, n = fractura natural (con óxido) en el extremo derecho */
  var CAJAS = {
    UCS: { r: 'o', sel: [3, .02, .25], a: '49.75', b: '50.00', F: [[['c', .2], ['c', .57], ['t', '48.25'], ['e', .16]], [['c', .13, 'd'], ['c', .37, 'vn'], ['c', .22], ['e', .22]], [['c', .7], ['t', '49.75'], ['e', .23]], [['c', .33], ['c', .42], ['t', '50.55'], ['e', .18]]],
      q: 'Un cilindro sano, sin fracturas ni vetillas', p: ['Se tomó de 49.75 a 50.00 m: 25 cm para una probeta de 13 a 16 cm en HQ. Lo que sobra es para cortar los extremos.', 'Está lejos de la rotura del centro de la fila.', 'La fila de arriba también sirve: es otro trozo entero.'] },
    TX: { r: 'o', sel: [1, .02, .5], a: '34.30', b: '34.80', F: [[['c', .22, 'd'], ['c', .13], ['t', '34.00'], ['c', .27], ['e', .28]], [['c', .54], ['c', .19, 'v'], ['e', .22]], [['c', .35, 'vd'], ['t', '35.45'], ['c', .36, 'id'], ['e', .18]], [['c', .12, 'v'], ['c', .62], ['c', .17]]],
      q: 'Un tramo largo y parejo, para sacar 3 probetas de la misma roca', p: ['De 34.30 a 34.80 m: 50 cm. Las 3 probetas salen juntas, del mismo material.', 'Si cada probeta fuera de una roca distinta, los puntos no forman una curva.', 'El trozo con vetilla blanca de la derecha no se usa.'] },
    TI: { r: 'o', sel: [3, .53, .3], a: '33.30', b: '33.60', F: [[['c', .37, 'i'], ['c', .33, 'd'], ['c', .22]], [['c', .11], ['t', '30.90'], ['c', .2], ['z', .1], ['c', .28, 'n'], ['z', .11]], [['z', .1], ['c', .2, 'i'], ['z', .07], ['c', .16], ['t', '32.25'], ['c', .15], ['c', .17]], [['c', .13], ['c', .1], ['z', .06], ['t', '33.00'], ['z', .08], ['c', .12], ['c', .32]]],
      q: 'Un trozo sano que no hace falta que sea largo', p: ['De 33.30 a 33.60 m: 30 cm. De ahí se cortan los discos, de 2 a 5 cm de alto cada uno en HQ.', 'La caja está fracturada, pero este trozo alcanza para tracción.', 'Para triaxial no alcanzaría: faltan centímetros.'] },
    PLTD: { r: 'o', sel: [1, .004, .9], a: '27.20', b: '28.10', F: [[['c', .17], ['c', .18], ['c', .31, 'v'], ['c', .09], ['c', .07], ['t', '27.20'], ['e', .03]], [['c', .92], ['t', '28.10']], [['c', .23], ['z', .05], ['c', .27], ['c', .36, 'vd']], [['c', .13, 'id'], ['c', .08], ['z', .19], ['t', '29.40'], ['c', .46, 'd']]],
      q: 'Una corrida larga y sana, para partirla en unos 10 trozos', p: ['De 27.20 a 28.10 m: 90 cm. Cada trozo debe ser más largo que su diámetro: en HQ, 7 cm o más.', 'Los trozos ya sueltos también sirven si están sanos.', 'Haz uno pegado a cada UCS: así se calcula el factor de tu roca.'] },
    PLTA: { r: 'g', sel: [3, .468, .3], a: '14.20', b: '14.50', F: [[['c', .16], ['c', .1, 'n'], ['c', .05], ['t', '11.30'], ['c', .13, 'n'], ['c', .16, 'n'], ['c', .28]], [['c', .09, 'n'], ['c', .17], ['c', .3, 'n'], ['c', .2], ['t', '12.80'], ['z', .08]], [['c', .08, 'n'], ['c', .17, 'n'], ['c', .33, 'vn'], ['c', .22], ['e', .13]], [['c', .06], ['c', .27], ['z', .09], ['t', '14.20'], ['c', .33], ['c', .16, 'i']]],
      q: 'Un trozo sano que se corta en piezas cortas', p: ['De 14.20 a 14.50 m: 30 cm. Se cortan 3 piezas de 2 a 6 cm de alto en HQ.', 'La carga va a lo largo del testigo.', 'Sirve lo que sobra de un UCS, si no se rompió.'] },
    CDdisc: { r: 'r', sel: [0, .08, .3], a: '19.20', b: '19.50', F: [[['c', .22, 'N'], ['c', .34], ['t', '19.80'], ['c', .09, 'n'], ['c', .12, 'n'], ['c', .07], ['e', .04]], [['c', .15, 'n'], ['c', .1], ['z', .06], ['c', .24, 'n'], ['z', .11], ['t', '20.80'], ['c', .15], ['c', .08]], [['c', .1], ['z', .05], ['c', .18], ['c', .14], ['c', .15, 'n'], ['t', '21.70'], ['z', .17], ['e', .08]], [['c', .15, 'id'], ['z', .1], ['c', .1], ['z', .12], ['t', '22.50'], ['z', .16], ['c', .1], ['z', .13]]],
      q: 'Una fractura natural, con roca a los dos lados', p: ['De 19.20 a 19.50 m: la fractura queda al medio, con más de 6 cm de roca a cada lado.', 'Es natural: tiene óxido. Una rotura de perforación es fresca y limpia.', 'No se abre para mirarla. Se amarra con cinta antes de moverla.'] }
  };
  function caja(k) {
    var d = CAJAS[k], id = 'cj' + (++uid), G = azar(d.r.charCodeAt(0) * 97 + k.length * 31 + k.charCodeAt(0)), y0 = 16, HF = 62, H = 46, s = '', col = d.r === 'o' ? ['#4A4F57', '#2C3036', '#6A707A'] : d.r === 'g' ? ['#BDBBB4', '#8E8C86', '#DCDAD3'] : ['#C3B3AB', '#94857E', '#E0D3CB'], tape = 0;
    var yf = function (i) { return y0 + 10 + i * HF + (i > 1 ? 16 : 0); }, AL = 4 * HF + 16 + 20;
    s += '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col[1] + '"/><stop offset=".3" stop-color="' + col[2] + '"/><stop offset=".55" stop-color="' + col[0] + '"/><stop offset="1" stop-color="' + col[1] + '"/></linearGradient></defs>';
    s += '<rect x="4" y="' + y0 / 2 + '" width="' + (W - 8) + '" height="' + AL + '" rx="8" fill="#ECEAE5" stroke="#B9B5AE" stroke-width="2"/>';
    d.F.forEach(function (F, i) {
      var y = yf(i), x = X0; s += '<rect x="' + (X0 - 8) + '" y="' + (y - 4) + '" width="' + (SC + 16) + '" height="' + (H + 8) + '" rx="3" fill="#FAF9F6" stroke="#CFCBC4"/>';
      F.forEach(function (p) {
        var w = (p[0] === 't' ? .035 : p[1]) * SC, o = p[2] || '';
        if (p[0] === 'c') {
          var a = o.indexOf('i') >= 0 ? 22 : 3, b = /d/.test(o) ? 24 : /[nN]/.test(o) ? 15 : 3, x2 = x + w - 2.5;
          s += '<path d="M' + f1(x + a) + ' ' + y + 'H' + f1(x2) + 'L' + f1(x2 - b) + ' ' + (y + H) + 'H' + f1(x) + 'z" fill="url(#' + id + 'g)" stroke="#1d1d1d" stroke-opacity=".55" stroke-width="1"/>';
          if (d.r !== 'o') for (var q = 0; q < w / 3; q++) s += '<circle cx="' + f1(x + 5 + G() * Math.max(1, w - 26)) + '" cy="' + f1(y + 3 + G() * (H - 6)) + '" r="' + f1(.7 + G() * 1.3) + '" fill="' + (G() > .5 ? '#5b5751' : '#fff') + '" fill-opacity=".6"/>';
          else s += '<path d="M' + f1(x + 8) + ' ' + (y + 15) + 'H' + f1(x2 - 14) + '" stroke="#fff" stroke-opacity=".16" stroke-width="5"/>';
          if (/v/.test(o)) s += '<path d="M' + f1(x + w * .42) + ' ' + (y + H - 3) + 'q' + f1(w * .14) + ' -12 ' + f1(w * .3) + ' -' + (H - 12) + '" fill="none" stroke="#F4F2EC" stroke-width="3.2"/>';
          if (/[nN]/.test(o)) s += '<path d="M' + f1(x2 + 1) + ' ' + y + 'L' + f1(x2 - b + 1) + ' ' + (y + H) + '" stroke="' + (o.indexOf('N') >= 0 ? '#A9560F' : '#C9A227') + '" stroke-width="' + (o.indexOf('N') >= 0 ? 6 : 4) + '"/>';
        } else if (p[0] === 'z') { for (var z = 0; z < w / 5.5; z++) { var cx = x + 4 + G() * (w - 8), cy = y + 7 + G() * (H - 12), r = 5 + G() * 6; s += '<path d="M' + f1(cx - r) + ' ' + f1(cy) + 'l' + f1(r * .7) + ' ' + f1(-r) + 'l' + f1(r) + ' ' + f1(r * .5) + 'l' + f1(-r * .3) + ' ' + f1(r) + 'z" fill="' + col[z % 3] + '" stroke="#1d1d1d" stroke-opacity=".6"/>'; } } else if (p[0] === 't') { s += '<rect x="' + f1(x + 1) + '" y="' + (y - 1) + '" width="' + f1(w - 2) + '" height="' + (H + 2) + '" rx="3" fill="#fff" stroke="#6b6b6b" stroke-width="1.3"/><text x="' + f1(x + w / 2 + 5.4) + '" y="' + (y + H / 2) + '" font-size="15.5" font-weight="700" style="fill:#111;stroke:none" text-anchor="middle" transform="rotate(-90 ' + f1(x + w / 2 + 5.4) + ' ' + (y + H / 2) + ')">' + p[1] + '</text>'; }
        x += w;
      });
    });
    // flexómetro
    var yt = yf(1) + H + 7; s += '<rect x="' + (X0 - 10) + '" y="' + yt + '" width="' + (SC + 20) + '" height="12" fill="#F2CF2A" stroke="#8a7510" stroke-width=".8"/>'; for (tape = 0; tape <= 100; tape += 2) s += '<path d="M' + f1(X0 + tape / 100 * SC) + ' ' + yt + 'v' + (tape % 10 ? 4 : 8) + '" stroke="#222" stroke-width="' + (tape % 10 ? .7 : 1.4) + '"/>';
    // tramo elegido
    var S = d.sel, ys = yf(S[0]), xs = X0 + S[1] * SC, ws = S[2] * SC; s += '<rect x="' + f1(xs) + '" y="' + (ys - 7) + '" width="' + f1(ws) + '" height="' + (H + 14) + '" rx="3" fill="' + RJ + '" fill-opacity=".1" stroke="' + RJ + '" stroke-width="4.5"/>';
    var lb = k + ' · ' + f1(S[2] * 100).replace('.0', '') + ' cm', lw = lb.length * 11.4 + 14, lx = xs + (ws - lw) / 2, ly = ys + H - 14; s += '<rect x="' + f1(lx) + '" y="' + ly + '" width="' + f1(lw) + '" height="28" rx="5" fill="' + RJ + '"/><text x="' + f1(lx + lw / 2) + '" y="' + (ly + 20.5) + '" font-size="19.5" font-weight="700" style="fill:#fff;stroke:none" text-anchor="middle">' + lb + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + (AL + y0) + '" width="100%" style="display:block" font-family="Roboto,Arial,sans-serif" role="img" aria-label="Caja de testigos dibujada. Tramo elegido para ' + k + ', de ' + d.a + ' a ' + d.b + ' metros">' + s + '</svg>';
  }

  /* ---------- cono invertido ---------- */
  function cono() {
    var id = 'cn' + (++uid), Y = 0, s = '', cx = 118, L = function (x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 14) + '"' + (o.b ? ' font-weight="700"' : '') + ' style="stroke:none;fill:' + (o.c || 'currentColor') + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + '>' + t + '</text>'; }, F = function (x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="currentColor" stroke-width="1.2"/><circle cx="' + x2 + '" cy="' + y2 + '" r="2.6" fill="currentColor"/>'; };
    s += '<defs><pattern id="' + id + 'r" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#A8A39B"/><path d="M0 12L12 0" stroke="#8C867D" stroke-width="1.4"/></pattern><pattern id="' + id + 'b" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#8D969B"/><circle cx="4" cy="4" r="2.2" fill="#5E6A71"/></pattern></defs>';
    s += '<rect x="30" y="10" width="176" height="380" fill="url(#' + id + 'r)"/><rect x="66" y="10" width="104" height="380" fill="#fff"/><rect x="66" y="10" width="104" height="66" fill="#C9C4BD"/><rect x="66" y="76" width="104" height="100" fill="url(#' + id + 'b)"/><path d="M68 150L104 186H132L168 150z" fill="url(#' + id + 'b)"/><path d="M66 176V390H170V176z" fill="#2F7DC2" fill-opacity=".22"/>';
    s += '<rect x="104" y="10" width="28" height="380" fill="#F7F5F2" stroke="#55504B" stroke-width="2"/>'; for (Y = 274; Y < 380; Y += 9) s += '<path d="M108 ' + Y + 'h20" stroke="#ED6631" stroke-width="3"/>';
    s += '<path d="M67 146L103 188M169 146L133 188" stroke="#D3201F" stroke-width="8" stroke-linecap="round"/><rect x="99" y="184" width="38" height="11" rx="2" fill="#3a3a3a"/>';
    s += '<path d="M84 96v26m0 0l-5 -8m5 8l5 -8M152 96v26m0 0l-5 -8m5 8l5 -8" stroke="#fff" stroke-width="3" fill="none"/>';
    s += F(222, 44, 150, 44) + L(228, 49, 'Relleno o grout') + F(222, 112, 160, 112) + L(228, 108, 'Sello de bentonita', { b: 1 }) + L(228, 125, 'Su peso abre el cono', { s: 12.5 }) + F(222, 166, 164, 152) + L(228, 162, 'Cono invertido', { b: 1, c: '#D3201F' }) + L(228, 179, 'Goma, con la boca arriba', { s: 12.5 }) + F(222, 206, 137, 190) + L(228, 211, 'Abrazadera, en tubo ciego') + F(222, 244, 152, 236) + L(228, 240, 'Anular libre') + L(228, 257, 'Por aquí entra el agua', { s: 12.5 }) + F(222, 324, 128, 324) + L(228, 329, 'Tubo ranurado', { b: 1 });
    s += '<path d="M20 190V272M15 190h10M15 272h10" stroke="currentColor" stroke-width="1.6" fill="none"/>' + '<text x="13" y="231" font-size="12.5" text-anchor="middle" style="fill:currentColor;stroke:none" transform="rotate(-90 13 231)">según diseño</text>';
    return '<svg viewBox="0 0 400 400" width="100%" style="display:block;max-width:440px;margin:0 auto" font-family="Roboto,Arial,sans-serif" role="img" aria-label="Cono invertido: una goma en forma de embudo, con la boca hacia arriba, abrazada al tubo ciego debajo del sello y encima del ranurado">' + s + '</svg>';
  }
  /* ---------- qué se construye encima y dónde queda la muestra ---------- */
  function obra(k, D) {
    var N = '#ED6631', AZ = '#2F7DC2', TE = 'fill="#B8945F" fill-opacity=".4"', RE = 'fill="#8C8C8C" fill-opacity=".38" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"', s = '', cu = D ? 30 : 0;
    var t = function (x, y, q, a, b, c) { return '<text x="' + x + '" y="' + y + '" font-size="12.5"' + (a ? ' text-anchor="' + a + '"' : '') + (b ? ' font-weight="700"' : '') + ' style="stroke:none;fill:' + (c || 'currentColor') + '">' + q + '</text>'; };
    var cota = function (x, a, b) { return '<path d="M' + x + ' ' + a + 'V' + b + 'M' + (x - 5) + ' ' + a + 'h10M' + (x - 5) + ' ' + b + 'h10" stroke="currentColor" stroke-width="1.5" fill="none"/>'; }, mu = function (x, y) { return '<rect x="' + (x - 7) + '" y="' + (y - 13) + '" width="14" height="26" rx="3" fill="' + N + '" stroke="none"/>'; };
    var pie = function (al) { return '<svg class="dib" viewBox="0 0 340 ' + (al + cu) + '" width="100%" role="img" aria-label="' + al2 + '" fill="none" font-family="Roboto,Arial,sans-serif" style="display:block;max-width:440px;margin:0 auto">' + s + (D ? t(170, al + 17, D, 'middle', 1, N) : '') + '</svg>'; }, al2 = '';
    if (k === 'taj') {
      al2 = 'Tajo: lo que queda encima de la muestra al terminar'; s = '<path d="M0 34H70L82 62H112L124 90H154L166 118H196L210 146H340V196H0z" ' + TE + '/><path d="M0 34H70L82 62H112L124 90H154L166 118H196L210 146H340" stroke="currentColor" stroke-width="2"/><path d="M70 34H340" stroke="#8C8C8C" stroke-width="1.5" stroke-dasharray="6 5"/>' + t(335, 26, 'Terreno de hoy', 'end') + '<path d="M138 34V157" stroke="#8C8C8C" stroke-width="1.4" stroke-dasharray="3 4"/>' + mu(138, 170) + cota(127, 91, 170) + t(117, 128, 'Queda', 'end', 1) + t(117, 144, 'encima', 'end', 1) + t(152, 175, 'Muestra') + t(262, 98, 'Se excava', 'middle'); return pie(196);
    }
    var x = k === 'rel' ? 206 : 172; al2 = 'Obra sobre el terreno y la muestra debajo'; s = '<rect x="0" y="118" width="340" height="70" ' + TE + '/><path d="M0 118H340" stroke="currentColor" stroke-width="2"/>';
    if (k === 'bot') s += '<path d="M24 118L58 92H76L102 70H120L150 48H232L262 118z" ' + RE + '/>';
    else if (k === 'pre') s += '<path d="M176 60H296V118H232z" fill="' + AZ + '" fill-opacity=".35"/><path d="M30 118L128 46H156L254 118z" ' + RE + '/><path d="M124 118L137 52H147L160 118z" fill="#8C8C8C" fill-opacity=".6"/>';
    else if (k === 'rel') s += '<path d="M108 56H300V118H66z" fill="' + AZ + '" fill-opacity=".18"/><path d="M96 72H300M82 88H300M74 104H300" stroke="#8C8C8C" stroke-width="1.3" stroke-dasharray="7 4"/><path d="M14 118L74 48H100L142 118z" ' + RE + '/>';
    else if (k === 'pad') s += '<path d="M44 112L58 96H70L82 80H94L106 64H118L130 48H222L234 64H246L258 112z" ' + RE + '/><path d="M58 96H254M82 80H250M106 64H246" stroke="currentColor"/><path d="M22 115H282" stroke="' + N + '" stroke-width="4"/>' + t(4, 136, 'Geomembrana');
    else s += '<rect x="118" y="52" width="110" height="54" ' + RE + '/><path d="M100 106H246V130H100z" ' + RE + '/>';
    s += '<path d="M' + x + ' 60V140m0 0l-6 -10m6 10l6 -10" stroke="' + N + '" stroke-width="3" stroke-linecap="round"/>' + mu(x, 164) + t(x + 14, 170, 'Muestra'); if (k !== 'cim') s += cota(306, 48, 118) + t(315, 87, 'H', '', 1); return pie(190);
  }
  window.Muestras = { CAJAS: CAJAS, caja: caja, cono: cono, obra: obra };
  window.FIG = window.FIG || {}; Object.keys(CAJAS).forEach(function (k) { window.FIG['mt_ej_' + k] = function () { return caja(k); }; }); window.FIG.pz_cono = cono; window.FIG.mt_obra_bot = function () { return obra('bot', 'Hoy 151 kPa · con el botadero 2 151 kPa'); }; window.FIG.mt_obra_taj = function () { return obra('taj', 'Hoy 2 625 kPa · después de excavar 648 kPa'); };
})();
