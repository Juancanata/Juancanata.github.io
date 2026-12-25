/* Reportes largos (reporte diario, cambio de guardia): lista de secciones con su estado y se abre solo la que toca.
   o = {form, lista() → [{k: clave, n: nombre, el: <section>, e: {k:'ok'|'falta'|'nada', t: texto}}], despues: elemento tras el que va la lista, activo() → ¿se usa ahora?}
   Estados: ok = lleno · falta = hay algo por llenar o revisar · nada = sin datos en este turno (no hace falta llenarla) */
(function () {
  'use strict';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.Secciones = function (o) {
    var F = o.form, I = document.createElement('section'), N = document.createElement('div'), P = document.createElement('div'), sel = null, y0 = 0, tmr = 0, KV = 'reportes_todo';
    I.className = 'card'; I.id = 'secIdx'; N.className = 'sx-n'; P.className = 'sx-n sx-p'; o.despues.after(I); I.after(N); F.appendChild(P);
    var todo = function () { return localStorage.getItem(KV) === '1'; }, on = function () { return !o.activo || o.activo(); };
    function pinta() {
      if (!on()) { F.classList.remove('porSec', 'abierta'); I.hidden = true; N.innerHTML = P.innerHTML = ''; return; }
      I.hidden = false; var L = o.lista(), T = todo(); if (sel !== null && !L.some(function (s) { return s.k === sel; })) sel = null;
      F.classList.toggle('porSec', !T); F.classList.toggle('abierta', !T && sel !== null);
      L.forEach(function (s) { s.el.classList.toggle('sel', s.k === sel); });
      var li = L.filter(function (s) { return s.e.k !== 'falta'; }).length, h = '<div class="sx-t"><h2>Secciones</h2><button type="button" class="sx-todo" data-sx-todo>' + (T ? 'Ver como lista' : 'Ver todo seguido') + '</button></div>';
      h += '<div class="sx-b"><i style="width:' + Math.round(li / Math.max(1, L.length) * 100) + '%"></i></div><div class="hint">' + (li === L.length ? 'Todo listo. Ya puedes descargar.' : li + ' de ' + L.length + ' listas') + '</div>';
      if (!T) h += '<div class="sx-l">' + L.map(function (s) { return '<button type="button" class="sx-i" data-sx="' + esc(s.k) + '"><span class="c s-' + s.e.k + '">' + (s.e.k === 'ok' ? Ic('ok', 20) : s.e.k === 'falta' ? '!' : '–') + '</span><span class="x"><b>' + esc(s.n) + '</b><small class="s-' + s.e.k + '">' + esc(s.e.t) + '</small></span><span aria-hidden="true">›</span></button>'; }).join('') + '</div>';
      if (I.innerHTML !== h && I.dataset.h !== h) { I.innerHTML = h; I.dataset.h = h; }
      if (!T && sel !== null) { var i = L.findIndex(function (s) { return s.k === sel; }), nx = L[i + 1], g = '<button type="button" class="btn" data-sx-atras>‹ Secciones</button>' + (nx ? '<button type="button" class="btn pri" data-sx="' + esc(nx.k) + '">' + esc(nx.n) + ' ›</button>' : '<button type="button" class="btn pri" data-sx-atras>Listo</button>'); N.innerHTML = '<button type="button" class="btn" data-sx-atras>‹ Secciones</button>'; if (P.innerHTML !== g) P.innerHTML = g; } else N.innerHTML = P.innerHTML = '';
    }
    function abre(k) { if (sel === null) y0 = window.scrollY; sel = k; pinta(); if (!(history.state && history.state.sec)) history.pushState(Object.assign({}, history.state, { sec: 1 }), ''); window.scrollTo(0, 0); if (o.alAbrir) o.alAbrir(k); }
    function lista() { sel = null; pinta(); window.scrollTo(0, y0); }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sx],[data-sx-atras],[data-sx-todo]'); if (!b) return; e.preventDefault();
      if (b.dataset.sxTodo !== undefined) { localStorage.setItem(KV, todo() ? '0' : '1'); sel = null; pinta(); if (o.alAbrir) o.alAbrir(null); return; }
      if (b.dataset.sxAtras !== undefined) { if (history.state && history.state.sec) history.back(); else lista(); return; }
      abre(b.dataset.sx);
    });
    function pronto() { clearTimeout(tmr); tmr = setTimeout(pinta, 180); }
    F.addEventListener('input', pronto); F.addEventListener('change', pronto); F.addEventListener('click', pronto);
    // clase «sel» en las secciones que se vuelven a dibujar
    new MutationObserver(function (m) { if (m.some(function (x) { return !I.contains(x.target) && !N.contains(x.target) && !P.contains(x.target); })) { if (sel !== null) o.lista().forEach(function (s) { s.el.classList.toggle('sel', s.k === sel); }); pronto(); } }).observe(F, { childList: true, subtree: true });
    return { pinta: pinta, abre: abre, cierra: function () { sel = null; y0 = 0; pinta(); }, atras: function () { if (sel === null) return false; lista(); return true; }, sel: function () { return sel; } };
  };
})();
