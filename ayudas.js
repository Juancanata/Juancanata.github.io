/* Ayudas comunes de los cálculos (Lugeon, Lefranc, Sarta, Nivel de agua, Casagrande y Cuerda vibrante):
   nombre de la casilla tocable, «Falta» que lleva a la casilla, pasos, detalle plegado, lecturas raras y cronómetro. */
(function () {
  'use strict';
  document.documentElement.classList.add('calc');
  var CTL = 'input:not([type=hidden]):not([type=file]),select,textarea', num = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  function quieto() { return document.documentElement.dataset.anim === 'no' || matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- 1. tocar el nombre lleva a la casilla (y los lectores de pantalla lo leen) ---------- */
  function limpio(l) { var c = l.cloneNode(true); c.querySelectorAll('.hint,button,input,select').forEach(function (x) { x.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
  function enlazar() {
    document.querySelectorAll('label:not([for])').forEach(function (l) {
      if (l.dataset.ok) return; var p = l.parentElement; if (!p) return;
      var dentro = l.querySelector(CTL), c = null;
      if (!dentro || dentro.type === 'checkbox') { for (var s = l.nextElementSibling; s && !c; s = s.nextElementSibling) { if (s.tagName === 'LABEL') break; c = s.matches(CTL) ? s : s.querySelector(CTL); } }
      l.dataset.ok = 1; if (!c) return;
      if (dentro) { if (!c.getAttribute('aria-label')) c.setAttribute('aria-label', limpio(l)); return; }
      if (!c.id) c.id = 'ay' + (++num); l.htmlFor = c.id;
    });
    // casillas dentro de tablas: toman el título de su columna
    document.querySelectorAll('td input:not([aria-label]),td select:not([aria-label])').forEach(function (i) {
      if (i.labels && i.labels.length) return; var td = i.closest('td'), tb = i.closest('table'), th = tb && tb.tHead && tb.tHead.rows[0] && tb.tHead.rows[0].cells[td.cellIndex], tr = td.parentElement;
      if (th && th.textContent.trim()) i.setAttribute('aria-label', th.textContent.trim() + ', fila ' + (tr.sectionRowIndex + 1));
    });
  }
  var cola = 0;
  function vigilar() { enlazar(); new MutationObserver(function () { if (!cola) cola = requestAnimationFrame(function () { cola = 0; enlazar(); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigilar); else vigilar();

  /* ---------- 2. «Falta»: cada dato es un botón que lleva a su casilla ----------
     L = [{t: nombre, q: selector de la casilla, p: paso o pestaña}]. La página define window.irFalta(p) para abrir ese paso. */
  function boton(x) { return '<button type="button" class="fch" data-fq="' + esc(x.q) + '" data-fp="' + esc(x.p == null ? '' : x.p) + '">' + esc(x.t) + '</button>'; }
  window.Falta = {
    html: function (L, tit) { return L.length ? '<div class="falta"><b>' + (tit || (L.length === 1 ? 'Falta 1 dato' : 'Faltan ' + L.length + ' datos')) + '</b><span class="falta-s">Tócalo para llenarlo</span><div class="falta-l">' + L.map(boton).join('') + '</div></div>' : ''; },
    boton: boton,
    ir: function (q, p) {
      if (window.irFalta) window.irFalta(p); var e = document.querySelector(q); if (!e) return;
      for (var d = e.closest('details:not([open])'); d; d = d.parentElement.closest('details:not([open])')) d.open = true;
      e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' });
      var c = e.closest('.inp') || e; c.classList.remove('marcada'); void c.offsetWidth; c.classList.add('marcada'); setTimeout(function () { c.classList.remove('marcada'); }, 2400);
    }
  };
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-fq]'); if (b) { e.preventDefault(); window.Falta.ir(b.dataset.fq, b.dataset.fp); } });

  /* ---------- 3. detalle plegado: recuerda si lo dejaste abierto mientras la pantalla se recalcula ---------- */
  var AB = {};
  window.plegar = function (clave, tit, html, abierto) { var on = clave in AB ? AB[clave] : !!abierto; return '<details class="mas" data-mas="' + esc(clave) + '"' + (on ? ' open' : '') + '><summary>' + tit + '</summary><div class="mas-c">' + html + '</div></details>'; };
  document.addEventListener('click', function (e) { var s = e.target.closest('details.mas>summary'); if (s) AB[s.parentElement.dataset.mas] = !s.parentElement.open; });

  /* ---------- 4. pasos de un formulario largo ----------
     o = {raiz, nav, ant, sig, nombres:['Equipo',…], clave, fin: texto del último botón, alFin, alCambiar} */
  window.Pasos = function (o) {
    var N = o.nombres.length, act = 1;
    o.nav.innerHTML = o.nombres.map(function (t, i) { return '<button type="button" data-ir="' + (i + 1) + '"><i>' + (i + 1) + '</i>' + t + '</button>'; }).join('');
    function marcar() {
      o.nav.querySelectorAll('button').forEach(function (b) {
        var p = b.dataset.ir, on = +p === act; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.classList.toggle('mal', [].some.call(o.raiz.querySelectorAll('[data-p~="' + p + '"] .err'), function (e) { return e.textContent.trim(); }));
      });
    }
    function ir(p, sinMover) {
      p = Math.max(1, Math.min(N, +p || 1)); var an = act; act = p; o.raiz.dataset.paso = p; try { localStorage.setItem(o.clave, p); } catch (e) {}
      o.ant.style.visibility = p > 1 ? '' : 'hidden'; o.sig.style.display = p < N || o.fin ? '' : 'none'; o.sig.textContent = p < N ? 'Siguiente: ' + (o.nombres[p] === o.nombres[p].toUpperCase() ? o.nombres[p] : o.nombres[p].toLowerCase()) + ' ›' : (o.fin || '');
      marcar(); if (o.alCambiar) o.alCambiar(p); if (sinMover) return; window.scrollTo(0, 0);
      o.raiz.querySelectorAll('[data-p~="' + p + '"]').forEach(function (s) { if (!s.offsetParent) return; s.style.setProperty('--de', p < an ? '-40px' : '40px'); s.classList.remove('entra'); void s.offsetWidth; s.classList.add('entra'); });
    }
    o.nav.addEventListener('click', function (e) { var b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir); });
    o.ant.addEventListener('click', function () { ir(act - 1); });
    o.sig.addEventListener('click', function () { if (act < N) ir(act + 1); else if (o.alFin) o.alFin(); });
    ['input', 'change'].forEach(function (ev) { o.raiz.addEventListener(ev, function () { setTimeout(marcar, 0); }); });
    return { ir: ir, marcar: marcar, actual: function () { return act; } };
  };

  /* ---------- 5. lecturas raras (error de tecleo) ----------
     Caudalímetro en m³: solo puede subir. Devuelve [{i, m}] con la fila y el motivo.
     o.previa = última lectura de la etapa anterior; o.min(i) = minuto de la fila i */
  window.Lecturas = {
    caudalimetro: function (r, o) {
      o = o || {}; var V = r.map(n), R = [], malo = {}, min = o.min || function (i) { return i; }, ult = -1, i, k;
      for (i = 0; i < V.length; i++) if (V[i] !== null) ult = i;
      var pon = function (i, m) { if (!malo[i]) { malo[i] = 1; R.push({ i: i, m: m }); } };
      for (i = 0; i < ult; i++) if (V[i] === null) pon(i, 'Falta la lectura del minuto ' + min(i) + '. El Excel la toma como cero y el caudal sale mal.');
      var Q = []; for (i = 1; i <= ult; i++) if (V[i] !== null && V[i - 1] !== null && V[i] >= V[i - 1]) Q.push((V[i] - V[i - 1]) * 1000);
      Q.sort(function (a, b) { return a - b; }); var med = Q.length ? Q[Math.floor((Q.length - 1) / 2)] : 0;
      var salto = function (q) { return q > 500 || (Q.length >= 4 && q > 4 * med && q - med > 20); };
      var b = null; // última lectura buena
      if (V[0] !== null && n(o.previa) !== null && V[0] < n(o.previa) - 1e-9) pon(0, 'Es menor que la última de la etapa anterior (' + o.previa + ').');
      for (i = 0; i <= ult; i++) {
        if (V[i] === null) continue; if (b === null) { b = i; continue; }
        var q = (V[i] - V[b]) * 1000 / Math.max(1, i - b);
        if (q < -1e-6) { // ¿la mala es esta o la anterior?
          for (k = b - 1; k >= 0 && (V[k] === null || malo[k]); k--); var qk = k >= 0 ? (V[i] - V[k]) * 1000 / (i - k) : null, qb = k >= 0 ? (V[b] - V[k]) * 1000 / (b - k) : 0;
          if ((qk !== null && qk >= 0 && qb > 5 * Math.max(qk, 1)) || (k < 0 && V[i + 1] != null && V[i + 1] >= V[i] && !salto((V[i + 1] - V[i]) * 1000))) { pon(b, 'La siguiente lectura es menor. Revisa el punto decimal.'); b = i; continue; }
          pon(i, 'Es menor que la anterior (' + r[b] + '). El caudalímetro solo sube.'); continue;
        }
        if (salto(q)) { pon(i, 'Da ' + (Math.round(q * 10) / 10) + ' L/min, mucho más que lo normal. Revisa el punto decimal.'); continue; }
        b = i;
      }
      return R.sort(function (a, b) { return a.i - b.i; });
    },
    // nivel dentro del tubo (m): sigue una sola dirección; un salto contrario suele ser un error
    nivel: function (r, o) {
      o = o || {}; var L = r.map(function (v, i) { return { i: i, v: n(v) }; }).filter(function (x) { return x.v !== null; }), R = [], tope = o.tope;
      if (tope != null) L = L.filter(function (x) { if (x.v <= tope + 1e-9) return true; R.push({ i: x.i, m: 'Está más abajo que el fondo del ensayo. Va en metros.' }); return false; });
      if (L.length > 2) { var s = L[L.length - 1].v >= L[0].v ? 1 : -1; for (var k = 1; k < L.length; k++) { var d = (L[k].v - L[k - 1].v) * s; if (d < -0.03) { var pr = L[k - 2], sg = L[k + 1], j = pr && sg && (L[k].v - pr.v) * s >= 0 && (sg.v - L[k - 1].v) * s < 0 ? k - 1 : k; if (!R.some(function (x) { return x.i === L[j].i; })) R.push({ i: L[j].i, m: 'No sigue a las demás lecturas. Revísala.' }); } } }
      return R.sort(function (a, b) { return a.i - b.i; });
    }
  };

  /* ---------- 5b. comentarios fijos del ensayo ----------
     Las frases son siempre las mismas del Excel; solo se cambian los datos en los recuadros.
     o = {el, ens() → ensayo, frases() → [{id, p:[partes]}], filas, guardar()}
     parte: 'texto' · {k, auto(), t:'n'|'x' (número o texto), an: ancho en letras, nota} · {si:'k', p:[partes]} sale solo si ese dato está lleno
     Se guarda en ens.com = {k: valor escrito, _id: frase escrita a mano} y ens.mas = [comentarios agregados] */
  window.Comentarios = function (o) {
    var el = o.el, limpio = function (t) { return String(t == null ? '' : t).trim(); };
    function C() { var e = o.ens(); if (!e.com) { e.com = {}; e.mas = limpio(e.notas) ? e.notas.split(/\n/).map(limpio).filter(Boolean) : []; if (e.mas.length) e.com.libre = 1; } if (!Array.isArray(e.mas)) e.mas = []; return e.com; }
    function val(p) { var c = C(), v = c[p.k]; if (limpio(v)) return limpio(v); return p.auto ? limpio(p.auto()) : ''; }
    function frase(P) { // texto completo, o '' si falta algún dato
      var s = '', ok = true; P.forEach(function (p) { if (typeof p === 'string') s += p; else if (p.si) { var x = val(p.p.filter(function (q) { return q.k === p.si; })[0]); if (x) s += frase(p.p); } else { var v = val(p); if (!v) ok = false; s += v; } }); return ok ? s : ''; }
    function lineas() { var c = C(), L = []; if (!c.libre) o.frases().forEach(function (f) { var t = c['_' + f.id] !== undefined ? limpio(c['_' + f.id]) : frase(f.p); if (t) L.push(t); }); return L.concat(o.ens().mas.map(limpio).filter(Boolean)); }
    // renglones del Excel: si hay más comentarios que renglones, los últimos van juntos
    function filas() { var L = lineas(), n0 = o.filas; if (L.length > n0) L = L.slice(0, n0 - 1).concat(L.slice(n0 - 1).map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).join(' ')); return L; }
    function parte(p) { if (typeof p === 'string') return '<span>' + esc(p) + '</span>'; var c = C(), m = limpio(c[p.k]) !== ''; return '<input data-ck="' + p.k + '" class="' + (m ? '' : 'au') + '" style="width:' + (p.an || 6) + 'ch" ' + (p.t === 'x' ? '' : 'inputmode="decimal" ') + 'autocomplete="off" data-pr-sug="0" aria-label="' + esc(p.n) + '" placeholder="' + esc(p.ej || '') + '" value="' + esc(val(p)) + '">'; }
    // el signo que sigue a un recuadro (punto, coma) va pegado a él y no salta de renglón
    function oracion(P) { var F = []; (function rec(Q) { Q.forEach(function (p) { if (p.si) rec(p.p); else F.push(p); }); })(P); return F.map(function (p, i) { if (typeof p !== 'string') { var s = typeof F[i + 1] === 'string' ? F[i + 1].match(/^\S*/)[0] : ''; return '<span class="nw">' + parte(p) + esc(s) + '</span>'; } return parte(i && typeof F[i - 1] !== 'string' ? p.replace(/^\S*/, '') : p); }).join(''); }
    function pinta() {
      var c = C(), e = o.ens(), h = '';
      if (c.libre) h += '<p class="small">Este ensayo ya tenía sus comentarios escritos. Siguen igual.</p><button type="button" class="btn" data-c="fijos">Usar los comentarios de siempre</button>';
      else o.frases().forEach(function (f, i) { var li = c['_' + f.id] !== undefined;
        h += '<div class="cm"><b>' + (i + 1) + '</b><div class="cm-t">' + (li ? '<textarea rows="2" data-cl="' + f.id + '" aria-label="Comentario ' + (i + 1) + '">' + esc(c['_' + f.id]) + '</textarea>' : oracion(f.p)) + '<small class="cm-n">' + (li ? 'Escrito por ti.' : '') + '</small></div><button type="button" class="cm-b" data-c="' + (li ? 'vuelve' : 'edita') + '" data-id="' + f.id + '" aria-label="' + (li ? 'Volver a la frase de siempre' : 'Cambiar toda la frase') + '">' + Ic(li ? 'otra' : 'lapiz', 20) + '</button></div>'; });
      e.mas.forEach(function (t, i) { h += '<div class="cm"><b>' + ((c.libre ? 0 : o.frases().length) + i + 1) + '</b><div class="cm-t"><textarea rows="2" data-cm="' + i + '" aria-label="Comentario agregado" placeholder="Escribe el comentario">' + esc(t) + '</textarea></div><button type="button" class="cm-b" data-c="quita" data-id="' + i + '" aria-label="Quitar este comentario">' + Ic('basura', 20) + '</button></div>'; });
      h += '<button type="button" class="btn" data-c="mas">' + Ic('mas', 18) + ' Agregar comentario</button><p class="small" data-cn></p>'; el.innerHTML = h; notas();
    }
    function notas() { // qué dato falta y si todo entra en el Excel
      var c = C(), F = c.libre ? [] : o.frases(), N = el.querySelectorAll('.cm-n');
      F.forEach(function (f, i) { if (c['_' + f.id] !== undefined || !N[i]) return; var au = [], fa = []; (function rec(P) { P.forEach(function (p) { if (typeof p === 'string') return; if (p.si) return rec(p.p); if (!val(p)) { if (!p.op) fa.push(p.n.toLowerCase()); else if (p.pide) au.push(p.pide); } else if (!limpio(c[p.k]) && p.nota) au.push(p.nota); }); })(f.p);
        N[i].textContent = fa.length ? 'Falta ' + fa.join(' y ') + ': esta frase no sale en el Excel todavía.' : au.join(' '); N[i].classList.toggle('fa', fa.length > 0); });
      var L = lineas(), q = filas(), lar = q.some(function (x) { return x.length > 112; }), t = el.querySelector('[data-cn]'); if (t) t.textContent = L.length > o.filas ? 'El formato tiene ' + o.filas + ' renglones: los últimos comentarios salen juntos en el renglón ' + o.filas + '.' : 'Usas ' + q.length + ' de los ' + o.filas + ' renglones del formato.'; if (t && lar) t.textContent += ' Hay un renglón muy largo: puede salir cortado al imprimir.';
    }
    el.addEventListener('input', function (ev) { var t = ev.target, c = C(), e = o.ens(); if (t.dataset.ck) { c[t.dataset.ck] = t.value; t.classList.toggle('au', !limpio(t.value)); } else if (t.dataset.cl) c['_' + t.dataset.cl] = t.value; else if (t.dataset.cm) e.mas[+t.dataset.cm] = t.value; else return; ev.stopPropagation(); o.guardar(); notas(); });
    el.addEventListener('change', function (ev) { if (ev.target.dataset.ck && !limpio(ev.target.value)) pinta(); }); // vacío: vuelve el dato automático
    el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-c]'); if (!b) return; var c = C(), e = o.ens(), q = b.dataset.c, id = b.dataset.id;
      if (q === 'mas') { e.mas.push(''); o.guardar(); pinta(); var T = el.querySelectorAll('[data-cm]'); T[T.length - 1].focus(); return; }
      if (q === 'quita') { if (limpio(e.mas[+id]) && !confirm('¿Quitar este comentario?')) return; e.mas.splice(+id, 1); }
      if (q === 'edita') { var f = o.frases().filter(function (x) { return x.id === id; })[0]; c['_' + id] = frase(f.p) || f.p.map(function (p) { return typeof p === 'string' ? p : p.si ? '' : val(p) || '…'; }).join(''); }
      if (q === 'vuelve') delete c['_' + id]; if (q === 'fijos') delete c.libre;
      o.guardar(); pinta(); if (q === 'edita') { var a = el.querySelector('[data-cl="' + id + '"]'); a.focus(); } });
    return { pinta: pinta, notas: notas, filas: filas, lineas: lineas, agrega: function (t, quita) { var e = o.ens(); C(); e.mas = e.mas.filter(function (x) { return !(quita && quita.test(x)); }).concat(t); o.guardar(); pinta(); } };
  };

  /* ---------- 6. cronómetro de lecturas ----------
     o = {el, clave(), nombre(), tiempos() en minutos, valor(i), poner(i, texto), sufijo, pista(i), dato(i) texto de la última, revisar(i, texto) → aviso o '', completo() → html}
     La hora de inicio se guarda en el teléfono: si se bloquea o recargas, el tiempo sigue bien. */
  var KC = 'crono_ensayo', ctx = null, wake = null;
  function est() { try { return JSON.parse(localStorage.getItem(KC)); } catch (e) { return null; } }
  function sonar(fuerte) {
    try { if (navigator.vibrate) navigator.vibrate(fuerte ? [250, 120, 250] : 80); } catch (e) {}
    if (localStorage.getItem('crono_sin_sonido') === '1' || !ctx) return;
    try { if (ctx.state === 'suspended') ctx.resume(); (fuerte ? [0, 0.28] : [0]).forEach(function (d) { var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d; o.frequency.value = fuerte ? 1180 : 760; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerte ? 0.5 : 0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.25); }); } catch (e) {}
  }
  function despertar(on) { try { if (!on) { if (wake) wake.release(); wake = null; return; } if (navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }, function () {}); } catch (e) {} }
  function reloj(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); }
  window.Crono = function (o) {
    var el = o.el, avis = {}, forzar = null, tmr = null, sig = '';
    function mio() { var e = est(); return e && e.k === o.clave() ? e : null; }
    function prox() { var T = o.tiempos(); for (var i = 0; i < T.length; i++) if (n(o.valor(i)) === null) return i; return -1; }
    var mt = function (i) { return String(+(+o.tiempos()[i]).toFixed(2)); };
    function campo(i) { return '<div class="cr-f"><label for="crI">' + (i === 0 ? 'Lectura inicial (minuto 0)' : 'Lectura del minuto ' + mt(i)) + '</label><span class="inp"><input id="crI" inputmode="decimal" autocomplete="off" data-pr-sug="0" placeholder="' + esc(o.pista ? o.pista(i) : '') + '"><span>' + o.sufijo + '</span></span></div>'; }
    var son = function () { return '<button type="button" class="cr-s" data-cr="son" aria-pressed="' + (localStorage.getItem('crono_sin_sonido') !== '1') + '">Sonido: ' + (localStorage.getItem('crono_sin_sonido') === '1' ? 'no' : 'sí') + '</button>'; };
    function pinta(foco) {
      var e = mio(), i = prox(), u = i - 1, ot = est(), T = o.tiempos(), h = '', K = [e ? e.t0 : 0, i, o.clave()].join('|'), I = document.getElementById('crI'), esc0 = I && sig === K ? I.value : '';
      if (sig !== K) forzar = null; sig = K; el.style.display = ''; el.classList.toggle('andando', !!(e && i >= 0));
      if (i < 0) { if (e) { localStorage.removeItem(KC); despertar(false); } el.innerHTML = '<div class="cr-ok">✓ ' + esc(o.nombre()) + ' completa</div>' + (o.completo ? o.completo() : ''); parar(); return; }
      if (e) {
        h = '<div class="cr-t"><b class="cr-r" id="crR">0:00</b><div class="cr-d"><span id="crQ"></span><small id="crU">' + (u >= 0 ? o.dato(u) : '') + '</small></div></div><div class="cr-b"><i id="crB"></i></div>' + campo(i) + '<div class="cr-m" id="crM" role="status"></div><button type="button" class="btn pri" data-cr="anota">Anotar minuto ' + mt(i) + '</button><div class="cr-p"><button type="button" class="cr-s" data-cr="para">Detener</button>' + son() + '</div>';
      } else {
        h = '<div class="cr-h">Cronómetro de lecturas</div>' + (ot && ot.k !== o.clave() ? '<div class="cr-m">El cronómetro sigue en ' + esc(ot.n) + '.</div>' : '');
        if (i === 0) h += campo(0) + '<div class="cr-m" id="crM" role="status"></div><button type="button" class="btn pri" data-cr="ini">' + Ic('iniciar', 20) + ' Iniciar</button>';
        else h += '<div class="cr-x">' + (u === 0 ? 'Ya está la lectura inicial. Toca Iniciar cuando empiece el tiempo.' : 'Va en el minuto ' + mt(u) + '. Al seguir, el reloj parte desde ese minuto.') + '</div><button type="button" class="btn pri" data-cr="ini">' + Ic('iniciar', 20) + ' ' + (u === 0 ? 'Iniciar' : 'Seguir desde el minuto ' + mt(u)) + '</button>';
        h += '<div class="cr-p"><span class="cr-n">Avisa en cada lectura. Deja la pantalla encendida y el teléfono sin silencio.</span>' + son() + '</div>';
      }
      el.innerHTML = h; I = document.getElementById('crI'); if (I && esc0) I.value = esc0; if (I && foco) I.focus({ preventScroll: true });
      if (e) { andar(); tic(); despertar(true); } else parar();
    }
    function tic() {
      var e = mio(), i = prox(); if (!e || i < 0) return; var R = document.getElementById('crR'); if (!R) return;
      var T = o.tiempos(), s = (Date.now() - e.t0) / 1000, d = T[i] * 60, p = (i ? T[i - 1] : 0) * 60, f = d - s, Q = document.getElementById('crQ');
      R.textContent = reloj(s); Q.textContent = f > 0 ? 'Minuto ' + mt(i) + ' en ' + reloj(Math.ceil(f)) : f > -60 ? '¡Anota el minuto ' + mt(i) + ' ahora!' : 'Falta anotar el minuto ' + mt(i);
      el.classList.toggle('ya', f <= 0); document.getElementById('crB').style.width = Math.max(0, Math.min(100, d > p ? (s - p) / (d - p) * 100 : 100)) + '%';
      if (f <= 10 && f > 0 && avis[i] !== 1 && d - p > 20) { avis[i] = 1; sonar(false); } if (f <= 0 && avis[i] !== 2) { avis[i] = 2; if (f > -5) sonar(true); }
    }
    function andar() { if (!tmr) tmr = setInterval(tic, 250); } function parar() { if (tmr) clearInterval(tmr); tmr = null; }
    function escribir(i) { // devuelve true si se guardó
      var I = document.getElementById('crI'), v = I ? I.value.trim() : '', M = document.getElementById('crM'); if (n(v) === null) { M.textContent = 'Escribe la lectura.'; I.classList.remove('sacude'); void I.offsetWidth; I.classList.add('sacude'); I.focus(); return false; }
      var a = o.revisar(i, v); if (a && forzar !== i + '|' + v) { forzar = i + '|' + v; M.innerHTML = '<b>' + esc(a) + '</b> Si está bien, toca otra vez.'; I.focus(); return false; }
      forzar = null; o.poner(i, v); if (o.hora) o.hora(i, Date.now()); return true;
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-cr]'); if (!b) return; var q = b.dataset.cr, i = prox();
      if (q === 'son') { localStorage.setItem('crono_sin_sonido', localStorage.getItem('crono_sin_sonido') === '1' ? '0' : '1'); pinta(false); return; }
      if (q === 'para') { localStorage.removeItem(KC); despertar(false); pinta(false); return; }
      if (q === 'anota') { if (escribir(i)) pinta(true); return; }
      if (q === 'ini') {
        try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
        if (i === 0) { if (!escribir(0)) return; } var u = Math.max(0, prox() < 0 ? 0 : prox() - 1); avis = {};
        localStorage.setItem(KC, JSON.stringify({ k: o.clave(), n: o.nombre(), t0: Date.now() - o.tiempos()[u] * 60000 })); pinta(true); el.scrollIntoView({ block: 'start', behavior: quieto() ? 'auto' : 'smooth' });
      }
    });
    el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.id === 'crI') { ev.preventDefault(); var b = el.querySelector('[data-cr="anota"],[data-cr="ini"]'); if (b) b.click(); } });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && mio()) { despertar(true); tic(); } });
    return { pinta: pinta, parar: parar };
  };
})();
