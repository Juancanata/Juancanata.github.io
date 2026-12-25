/* Esquemas que responden: al tocar una casilla se resalta en el dibujo qué medir.
   Esquema.montar(contenedor, tipo, mapa) · mapa = [[selector de la casilla, clave del dibujo], …] */
(function () {
  'use strict';
  var AZ = '#2F7FD1';
  function ln(x1, y1, x2, y2, c, w, d) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || 'var(--fg)') + '" stroke-width="' + (w || 1.4) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>'; }
  function re(x, y, w, h, f, s, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (f || 'none') + '" stroke="' + (s || 'none') + '"' + (o || '') + '/>'; }
  // cota: línea con topes entre y1 y y2 en x, con su nombre al lado (lado: 1 derecha, -1 izquierda); g = línea guía hasta el pozo
  function cota(k, x, y1, y2, t, lado, g, gy, yt) {
    var m = yt || (y1 + y2) / 2, s = '<g class="dm" data-d="' + k + '">';
    if (g != null) (gy || [y1, y2]).forEach(function (y) { s += '<line class="gu" x1="' + x + '" y1="' + y + '" x2="' + g + '" y2="' + y + '"/>'; });
    return s + '<path d="M' + (x - 4) + ' ' + y1 + 'H' + (x + 4) + 'M' + x + ' ' + y1 + 'V' + y2 + 'M' + (x - 4) + ' ' + y2 + 'H' + (x + 4) + '"/><text x="' + (x + (lado || 1) * 8) + '" y="' + (m + 4.5) + '" text-anchor="' + (lado === -1 ? 'end' : 'start') + '">' + t + '</text></g>';
  }
  // zona resaltable (una parte del dibujo, no una medida)
  function zona(k, forma, x, y, t, a) { return '<g class="dz" data-d="' + k + '">' + forma + (t ? '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'start') + '">' + t + '</text>' : '') + '</g>'; }
  function suelo(y, izq, der) { var s = ln(8, y, izq, y, '#854F0B', 2) + ln(der, y, 332, y, '#854F0B', 2); for (var x = 18; x < 330; x += 20) if (x < izq - 4 || x > der + 8) s += ln(x, y, x - 6, y + 6, '#854F0B', 1); return s; }
  function agua(x1, x2, y, y2) { return re(x1, y, x2 - x1, y2 - y, AZ, '', ' opacity=".28"') + ln(x1, y, x2, y, AZ, 1.6); }
  function broca(x, y, w) { return '<path d="M' + x + ' ' + (y - 9) + 'H' + (x + w) + 'V' + (y - 2) + 'q-' + w / 2 + ' 7 -' + w + ' 0Z" fill="#8C857D"/>'; }

  var D = {
    lugeon: {
      alto: 236, ini: 'Toca una casilla y aquí se resalta qué medir.',
      svg: function () {
        return re(8, 66, 324, 20, '#C9A26B', '', ' opacity=".3"') + suelo(66, 150, 190) +
          re(152, 66, 36, 160, 'var(--inp)') + agua(152, 188, 112, 226) + ln(152, 66, 152, 226) + ln(188, 66, 188, 226) + ln(152, 226, 188, 226, '', 2) +
          re(163, 44, 14, 110, 'var(--card)', 'var(--fg)') + broca(161, 156, 18) + ln(170, 44, 170, 28) + ln(170, 28, 122, 28) +
          '<circle cx="114" cy="28" r="9" fill="var(--card)" stroke="var(--fg)" stroke-width="1.6"/>' + ln(114, 28, 118, 23, '#D9342B', 1.8) +
          zona('pw', '<rect class="lle" x="153" y="160" width="34" height="13" rx="6"/><rect class="lle" x="166" y="140" width="8" height="12" rx="4"/>', 0, 0, '') +
          zona('tramo', re(153, 175, 34, 50, 'transparent'), 0, 0, '') +
          cota('hm', 92, 28, 66, 'hm', -1, 114, [28]) + cota('a', 208, 44, 66, 'a', 1, 178, [44]) + cota('hsoil', 40, 66, 86, 'h suelo', 1) + cota('gw', 240, 66, 112, 'GWI', 1, 188, [112]) +
          cota('desde', 290, 66, 174, 'Desde', 1, 188, [174]) + cota('hasta', 118, 66, 226, 'Hasta', -1, 152, [226]) + cota('L', 208, 174, 226, 'L', 1, 188) +
          '<g class="dm" data-d="D"><path d="M152 231v5M152 233.5H188M188 231v5"/><text x="196" y="236">Ø pozo</text></g>';
      },
      txt: { desde: 'Desde: inicio del tramo de ensayo, donde sella el packer.', hasta: 'Hasta: fin del tramo. Con packer simple es el fondo del pozo.', L: 'L: largo del tramo. Sale solo.', gw: 'GWI: del suelo al agua, con la sonda y antes del ensayo. Si mides desde el tope del tubo, réstale «a».', hm: 'hm: altura del manómetro sobre el terreno.', a: 'a: del suelo al tope del tubo.', hsoil: 'h suelo: espesor de suelo hasta llegar a la roca.', tramo: 'RQD del tramo de ensayo, según el logueo. Con él salen las presiones PM1 a PM5.', D: 'Diámetro del pozo en el tramo. Viene del sondaje.', pw: 'Pw: presión de agua que se suma para calcular el inflado del packer (Pp).' }
    },
    lefranc: {
      alto: 226, ini: 'Toca una casilla y aquí se resalta qué medir.',
      svg: function () {
        return suelo(54, 146, 194) + re(148, 54, 44, 162, 'var(--inp)') + ln(148, 150, 148, 216, '', 1.2, '4 3') + ln(192, 150, 192, 216, '', 1.2, '4 3') + ln(148, 216, 192, 216, '', 1.6) +
          re(148, 54, 6, 96, '#8C857D') + re(186, 54, 6, 96, '#8C857D') + re(154, 22, 32, 128, 'var(--inp)') + agua(154, 186, 40, 150) + agua(148, 192, 150, 216) + ln(154, 22, 154, 150, '', 1.8) + ln(186, 22, 186, 150, '', 1.8) +
          ln(192, 108, 320, 108, AZ, 1.2, '6 4') + ln(20, 108, 148, 108, AZ, 1.2, '6 4') +
          zona('tramo', re(149, 151, 42, 64, 'transparent'), 0, 0, '') +
          cota('a', 128, 22, 54, 'a', -1, 154, [22]) + cota('z', 208, 22, 40, 'Z', 1, 186) + cota('gw', 262, 54, 108, 'GW', 1, null, null, 80) + cota('desde', 60, 54, 150, 'Desde', -1, 148, [150], 132) + cota('hasta', 104, 54, 216, 'Hasta', -1, 148, [216], 186) + cota('L', 210, 150, 216, 'L', 1, 192) +
          '<g class="dm" data-d="D"><path d="M148 219v5M148 221.5H192M192 219v5"/><text x="200" y="226">D</text></g><g class="dm" data-d="d"><path d="M154 82v6M154 85H186M186 82v6"/><text x="170" y="78" text-anchor="middle">d</text></g>';
      },
      txt: { desde: 'Desde: inicio del tramo. Es la profundidad del casing (DC).', hasta: 'Hasta: fondo del tramo de ensayo.', L: 'L: largo del tramo. Sale solo.', a: 'a: del suelo al tope del tubo.', gw: 'Nivel de agua del terreno: del suelo al agua, medido antes de echar agua.', z: 'Z: del tope del tubo al agua que echas. Si está llena hasta el tope, es 0.', tramo: 'Tramo donde el agua entra al terreno.', D: 'D: diámetro del pozo en el tramo.', d: 'd: diámetro interior del tubo donde baja el agua.' }
    },
    sarta: {
      alto: 236, ini: 'Toca una casilla y aquí se resalta qué medir.',
      svg: function () {
        return suelo(48, 150, 190) + re(152, 48, 36, 180, 'var(--inp)') + agua(152, 188, 104, 228) + re(148, 48, 5, 42, '#8C857D') + re(187, 48, 5, 42, '#8C857D') + ln(152, 48, 152, 228) + ln(188, 48, 188, 228) + ln(152, 228, 188, 228, '', 2) +
          re(164, 18, 12, 132, 'var(--card)', 'var(--fg)') + [44, 70, 96, 122].map(function (y) { return ln(162, y, 178, y, 'var(--fg)', 1.6); }).join('') +
          zona('patEx', '<rect class="lle" x="163" y="134" width="14" height="14"/>', 0, 0, '') + re(162, 150, 16, 32, 'var(--soft)', 'var(--fg)') + broca(161, 192, 18) +
          '<g class="dz" data-d="hang"><path d="M214 14V44M222 14V44M214 44H222M218 14V8H176" fill="none" stroke="var(--fg)" stroke-width="1.4"/></g>' +
          cota('sob', 134, 18, 48, 'Sobrante', -1, 164, [18]) + cota('cas', 208, 48, 90, 'Casing', 1, 192, [90], 66) + cota('nw', 270, 48, 104, 'Agua', 1, 188, [104], 66) + cota('T', 208, 96, 122, 'Tubo', 1, 178, null, 114) + cota('bar', 208, 150, 192, 'Barril', 1, 178) +
          cota('profAct', 66, 48, 192, 'Broca', -1, 160, [192]) + cota('fondo', 118, 48, 228, 'Fondo', -1, 152, [228]) + cota('obj', 326, 48, 168, 'Objetivo', -1, 188, [168], 140) +
          '<g class="dm" data-d="ens"><path d="M196 206h8M200 206V228M196 228h8"/><text x="208" y="221">Tramo</text></g>';
      },
      txt: { bar: 'Largo del barril, con su broca si marcas la casilla.', T: 'Largo de cada tubo.', patEx: 'Pateros que ya están dentro de la sarta.', bro: 'Largo de la broca, si no está incluida en el barril.', profAct: 'Dónde está la broca ahora, desde el terreno.', sob: 'Sobrante: lo que sale de la tubería sobre el terreno.', fondo: 'Fondo: hasta dónde está perforado el pozo.', hang: 'Tubo suelto en el cabezal. No se cuenta en la sarta.', cas: 'Hasta dónde llega el casing.', nw: 'Del terreno al agua.', obj: 'A qué profundidad quieres dejar la broca.', ens: 'Inicio del tramo de ensayo. Termina en el fondo.' }
    },
    soplado: {
      alto: 236, ini: 'Toca una casilla y aquí se resalta qué medir.',
      svg: function () {
        return suelo(48, 146, 194) + re(148, 48, 44, 180, 'var(--inp)') + agua(148, 192, 96, 228) + re(143, 48, 6, 62, '#8C857D') + re(191, 48, 6, 62, '#8C857D') + ln(148, 48, 148, 228) + ln(192, 48, 192, 228) + ln(148, 228, 192, 228, '', 2) +
          re(160, 18, 20, 180, 'var(--card)', 'var(--fg)') + agua(161, 179, 96, 198) + broca(159, 206, 22) + '<path d="M170 8V188" stroke="#BA7517" stroke-width="3" fill="none"/>' +
          cota('sob', 130, 18, 48, 'Sobrante', -1, 160, [18]) + cota('na0', 210, 18, 96, 'Sonda', 1, 180, null, 34) + cota('casT', 244, 48, 110, 'Casing', 1, 197, [110], 72) + cota('toma', 322, 48, 188, 'Manguera', -1, 172, [188], 150) +
          cota('bit', 60, 48, 206, 'Broca', -1, 158, [206]) + cota('fondo', 112, 48, 228, 'Fondo', -1, 148, [228]) + '<g class="dm" data-d="dHole"><path d="M148 231v5M148 233.5H192M192 231v5"/><text x="200" y="236">Ø pozo</text></g>';
      },
      txt: { fondo: 'Fondo del pozo, desde el terreno.', dHole: 'Diámetro del pozo: el de la broca con que se perforó.', sob: 'Sobrante: del terreno al tope de la tubería. Desde ahí se mide con la sonda.', na0: 'Lectura de la sonda: del tope de la tubería al agua, antes de soplar.', casT: 'Hasta dónde llega el casing.', bit: 'Hasta dónde llega la tubería (la broca).', toma: 'Punta de la manguera de aire, desde el terreno.' }
    },
    casagrande: {
      alto: 236, ini: 'Toca una casilla y aquí se resalta qué medir.',
      svg: function () {
        return suelo(48, 142, 198) + re(144, 48, 52, 180, 'var(--inp)') + re(145, 150, 50, 77, '#EF9F27', '', ' opacity=".35"') + re(145, 126, 50, 24, '#8C6A3F', '', ' opacity=".55"') + re(140, 48, 5, 54, '#8C857D') + re(195, 48, 5, 54, '#8C857D') + ln(144, 48, 144, 228) + ln(196, 48, 196, 228) + ln(144, 228, 196, 228, '', 2) +
          re(158, 26, 14, 194, 'var(--card)', 'var(--fg)') + [180, 187, 194, 201, 208].map(function (y) { return ln(160, y, 170, y, 'var(--fg)', 1.4); }).join('') + re(180, 14, 8, 96, 'var(--soft)', 'var(--fg)') +
          cota('stick', 130, 26, 48, 'Stick up', -1, 158, [26]) + cota('cas', 212, 48, 102, 'Casing', 1, 200, [102], 72) + cota('tremT', 284, 48, 110, 'Tremie', 1, 188, [110], 84) + cota('ran', 212, 176, 212, 'Ranurado', 1, 172) +
          cota('pvc', 52, 48, 220, 'PVC', -1, 158, [220]) + cota('fondo', 106, 48, 228, 'Fondo', -1, 144, [228]) + '<g class="dm" data-d="dHole"><path d="M144 231v5M144 233.5H196M196 231v5"/><text x="204" y="236">Ø pozo</text></g>';
      },
      txt: { fondo: 'Fondo del pozo, medido por el sondaje.', stick: 'Stick up: lo que sale del PVC sobre el terreno.', dHole: 'Diámetro del pozo debajo de las tuberías.', cas: 'Hasta dónde llega ahora la zapata del casing o de las barras.', pvc: 'Fondo del tubo PVC.', ran: 'Tramo ranurado del PVC, por ejemplo 251-269.', tremT: 'Hasta dónde llega la punta del tremie.' }
    },
    certificado: {
      alto: 250, ini: 'Certificado de ejemplo. Toca una casilla y aquí ves dónde está el dato.',
      svg: function () {
        var f = function (k, y, t, v, x) { x = x || 24; return '<g class="ct" data-d="' + k + '"><rect x="' + (x - 6) + '" y="' + (y - 14) + '" width="' + (x > 100 ? 146 : 142) + '" height="20" rx="4"/><text x="' + x + '" y="' + y + '">' + t + '</text><text class="v" x="' + (x > 100 ? 312 : 152) + '" y="' + y + '" text-anchor="end">' + v + '</text></g>'; };
        return '<rect x="8" y="4" width="324" height="242" rx="6" fill="#fff" stroke="#C9C4BD"/><text x="170" y="24" text-anchor="middle" style="font-size:12px;font-weight:700;fill:#000">Calibration Report · EJEMPLO</text><path d="M20 32H320" stroke="#C9C4BD"/>' +
          f('modelo', 50, 'Model', '4500-X') + f('serie', 50, 'Serial No.', '0000000', 180) + f('rango', 72, 'Range', '700 kPa') + f('cable', 72, 'Cable length', '100 m', 180) +
          '<path d="M20 84H320M20 98H320M20 112H320M20 126H320M95 84V126M170 84V126M245 84V126" stroke="#E2DDDB" fill="none"/>' + ['Pressure', 'Reading', 'Linear', 'Error'].map(function (t, i) { return '<text x="' + (57 + i * 75) + '" y="94" text-anchor="middle" style="font-size:9px;fill:#55504B">' + t + '</text>'; }).join('') +
          f('G', 148, 'Gage factor (G)', '0.1700') + f('K', 148, 'Thermal factor (K)', '−0.0500', 180) + f('uG', 170, 'Unidad de G y K', 'kPa / digit') +
          '<text x="24" y="196" style="font-size:11px;font-weight:700;fill:#000">Factory zero reading</text>' + f('R0c', 214, 'Reading (digits)', '9000') + f('T0c', 214, 'Temperature', '21.0 °C', 180) + f('S0c', 236, 'Barometer', '101.0 kPa');
      },
      txt: { modelo: 'Modelo del sensor (Model).', serie: 'N° de serie (Serial No.). Debe ser igual al grabado en el sensor.', rango: 'Rango: la presión máxima del sensor (Range).', cable: 'Largo del cable. Compáralo con el que te entregaron.', G: 'G: factor de presión (Linear gage factor o Gage factor). Escríbelo positivo.', K: 'K: factor de temperatura (Thermal factor). Lleva su signo.', uG: 'Unidad de G y K: mira si está en kPa, MPa o psi por dígito.', R0c: 'Lectura cero de fábrica, en dígitos (Factory zero reading).', T0c: 'Temperatura cuando se tomó la lectura cero de fábrica.', S0c: 'Presión del aire en fábrica (Barometer). Algunas marcas la dan en mbar: 10 mbar = 1 kPa.' }
    }
  };

  window.Esquema = {
    montar: function (c, tipo, mapa) {
      var d = D[tipo]; if (!c || !d) return; c.classList.add('esq');
      c.innerHTML = '<svg viewBox="0 0 340 ' + (d.alto + 4) + '" role="img" aria-label="Esquema de las medidas">' + d.svg() + '</svg><div class="esq-p"><p class="esq-t" aria-live="polite">' + d.ini + '</p><button type="button"></button></div>';
      // chico (al lado del texto) por defecto; «Ampliar» lo muestra con todos sus nombres. El certificado va siempre grande
      var bt = c.querySelector('.esq-p button'), KD = 'sin_dibujo_' + tipo, fijo = tipo === 'certificado';
      function mostrar() { var e = localStorage.getItem(KD), no = e === '1', gr = fijo || e === 'g'; c.classList.toggle('no', no); c.classList.toggle('chi', !no && !gr); bt.textContent = no ? 'Ver dibujo' : fijo ? 'Ocultar' : gr ? 'Reducir' : 'Ampliar'; bt.setAttribute('aria-expanded', !no && gr); } mostrar();
      bt.addEventListener('click', function () { var e = localStorage.getItem(KD); localStorage.setItem(KD, e === '1' ? '0' : fijo ? '1' : e === 'g' ? '0' : 'g'); mostrar(); });
      var tx = c.querySelector('.esq-t'), ult = null;
      function ver(k) { if (k === ult) return; ult = k; c.classList.toggle('sel', !!k); c.querySelectorAll('[data-d]').forEach(function (g) { g.classList.toggle('on', g.dataset.d === k); }); var on = c.querySelector('.on'); if (on && on.parentNode) on.parentNode.appendChild(on); tx.textContent = k && d.txt[k] ? d.txt[k] : d.ini; tx.classList.toggle('on', !!k); }
      document.addEventListener('focusin', function (e) { var t = e.target; if (!t.matches || !t.matches('input,select,textarea')) return; for (var i = 0; i < mapa.length; i++) if (t.matches(mapa[i][0])) { var k = typeof mapa[i][1] === 'function' ? mapa[i][1](t) : mapa[i][1]; if (k) { ver(k); return; } } });
      return { ver: ver };
    },
    tipos: D
  };
})();
