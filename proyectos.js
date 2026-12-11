/* Apps de campo · Proyectos (un proyecto = un sondaje).
   Los datos generales se llenan una vez y todas las apps los usan.
   Se guardan en 'sondajes' (lista) y 'sondaje_<id>' (datos); el elegido en este equipo, en 'proyecto_activo'. */
(function () {
  'use strict';
  if (window.Proyectos) return;
  var ls = window.localStorage;
  function get(k, d) { try { var v = JSON.parse(ls.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { ls.setItem(k, JSON.stringify(v)); } catch (e) { alert('No se pudo guardar (memoria del teléfono llena).'); } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function n(v) { if (v == null || String(v).trim() === '') return null; var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
  var TUB_D = { BQ: 6.00, NQ: 7.57, HQ: 9.61, PQ: 12.26 }, TUB_d = { BQ: 4.60, NQ: 6.03, HQ: 7.78, PQ: 10.32, HWT: 10.16 };

  function lista() { return get('sondajes', []).slice().sort(function (a, b) { return (b.upd || 0) - (a.upd || 0); }); }
  function datos(id) { return get('sondaje_' + id, null); }
  function activoId() { var id = get('proyecto_activo', null); return id && datos(id) ? id : null; }
  function activo() { var id = activoId(); if (!id) return null; var d = datos(id); d.id = id; return d; }
  function tocar(id, cod) { var L = get('sondajes', []), k = L.findIndex(function (x) { return x.id === id; }); if (k >= 0) { L[k].upd = Date.now(); if (cod) L[k].codigo = cod; put('sondajes', L); } }
  var oyentes = [];
  function elegir(id) { put('proyecto_activo', id); tocar(id); oyentes.forEach(function (f) { try { f(activo()); } catch (e) {} }); }

  /* ---------- hojas (paneles que suben desde abajo) ---------- */
  function hoja(html) {
    var v = document.getElementById('prHoja'); if (v) v.remove();
    var f = document.createElement('div'); f.id = 'prHoja';
    f.setAttribute('style', 'position:fixed;inset:0;z-index:10003;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center');
    f.innerHTML = '<div style="background:var(--bg,#F2EFEC);color:var(--fg,#000);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 14px calc(env(safe-area-inset-bottom) + 18px);font:15px Roboto,Arial,sans-serif;box-sizing:border-box">' + html + '</div>';
    f.addEventListener('click', function (e) { if (e.target === f) f.remove(); });
    document.body.appendChild(f); return f;
  }
  var S = {
    card: 'background:var(--card,#fff);border:1px solid var(--line,#E2DDDB);border-radius:14px;padding:12px;margin-bottom:10px',
    h2: 'margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--pri,#B84A1B);text-transform:uppercase',
    g: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px',
    lab: 'display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted,#55504B);min-width:0',
    inp: 'width:100%;box-sizing:border-box;border:1px solid var(--line,#E2DDDB);border-radius:8px;background:var(--inp,#fff);color:var(--fg,#000);font:16px Roboto,Arial,sans-serif;padding:9px 8px;outline:none',
    btn: 'display:block;width:100%;border:0;border-radius:14px;padding:14px;font:700 16px Roboto,Arial,sans-serif;background:#ED6631;color:#000;cursor:pointer',
    btn2: 'display:block;width:100%;border:1px solid var(--line,#E2DDDB);border-radius:12px;padding:12px;font:500 15px Roboto,Arial,sans-serif;background:var(--card,#fff);color:var(--fg,#000);cursor:pointer;margin-top:8px'
  };
  function campo(k, lbl, extra) { return '<label style="' + S.lab + (extra && extra.w ? ';grid-column:1/-1' : '') + '">' + lbl + '<input data-p="' + k + '" style="' + S.inp + '"' + (extra && extra.num ? ' inputmode="decimal"' : '') + (extra && extra.ph ? ' placeholder="' + extra.ph + '"' : '') + '></label>'; }
  function selTub(k, T, lbl) { var o = '<option value="">—</option>'; Object.keys(T).forEach(function (t) { o += '<option>' + t + '</option>'; }); return '<label style="' + S.lab + '">' + lbl + '<select data-p="' + k + '" style="' + S.inp + '">' + o + '<option>Otro</option></select></label>'; }

  /* Lista de proyectos */
  function selector(alElegir) {
    var act = activoId(), L = lista(), h = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><b style="font-size:19px">Proyectos</b><button type="button" id="prX" style="border:0;background:none;font-size:24px;color:var(--muted,#55504B);cursor:pointer">×</button></div>';
    h += '<div style="' + S.card + '"><div style="' + S.h2 + '">Nuevo proyecto (sondaje)</div><div style="display:flex;gap:8px"><input id="prNuevo" placeholder="Código, p. ej. SGH-3C-22" autocapitalize="characters" style="' + S.inp + ';flex:1"><button type="button" id="prCrear" style="' + S.btn + ';width:auto;padding:0 18px;font-size:15px">Crear</button></div></div>';
    if (!L.length) h += '<div style="text-align:center;color:var(--muted,#55504B);padding:16px;border:1px dashed var(--line,#E2DDDB);border-radius:14px">Aún no hay proyectos. Escribe el código del sondaje y toca «Crear».</div>';
    L.forEach(function (s) {
      var d = datos(s.id) || {}, on = s.id === act;
      h += '<div data-pid="' + s.id + '" style="display:flex;align-items:center;gap:12px;background:var(--card,#fff);border:' + (on ? '2px solid #ED6631' : '1px solid var(--line,#E2DDDB)') + ';border-radius:14px;padding:12px;margin-bottom:8px;cursor:pointer">' +
        '<span style="width:22px;height:22px;border-radius:999px;border:2px solid ' + (on ? '#ED6631' : 'var(--line,#C9C4BD)') + ';display:flex;align-items:center;justify-content:center;flex:none">' + (on ? '<span style="width:12px;height:12px;border-radius:999px;background:#ED6631"></span>' : '') + '</span>' +
        '<span style="flex:1;min-width:0"><b style="display:block;font-size:16px">' + esc(s.codigo) + '</b><span style="font-size:12.5px;color:var(--muted,#55504B)">' + esc([d.ubic, d.maq, d.ok ? '' : 'faltan datos'].filter(Boolean).join(' · ')) + '</span></span>' +
        '<button type="button" data-edit="' + s.id + '" style="border:0;background:none;color:var(--pri,#B84A1B);font:700 13px Roboto,Arial,sans-serif;cursor:pointer;padding:6px">Editar</button></div>';
    });
    if (act) h += '<button type="button" id="prQuitar" style="' + S.btn2 + '">Trabajar sin proyecto</button>';
    var f = hoja(h);
    f.querySelector('#prX').onclick = function () { f.remove(); };
    var crear = function () {
      var c = f.querySelector('#prNuevo').value.trim().toUpperCase(); if (!c) { f.querySelector('#prNuevo').focus(); return; }
      var L2 = get('sondajes', []), ex = L2.find(function (x) { return x.codigo === c; });
      if (ex) { if (confirm('Ya existe ' + c + '. ¿Abrirlo?')) { f.remove(); elegir(ex.id); if (alElegir) alElegir(); } return; }
      var id = uid(), prev = lista().length ? (datos(lista()[0].id) || {}) : {};
      put('sondaje_' + id, { codigo: c, ubic: '', maq: prev.maq || '', prof: '', incl: '90', azi: 'N.A.', norte: '', este: '', cota: '', tubD: prev.tubD || 'HQ', D: prev.tubD ? prev.D : '9.61', tubd: prev.tubd || '', d: prev.d || '',
        contr: prev.contr || '', resp: prev.resp || '', ing: prev.ing || '', proy: prev.proy || '60502158', task: prev.task || '', nproy: prev.nproy || 'Investigaciones Hidrogeológicas - Geotécnicas', ok: false });
      L2.push({ id: id, codigo: c, upd: Date.now() }); put('sondajes', L2);
      f.remove(); formulario(id, true, alElegir);
    };
    f.querySelector('#prCrear').onclick = crear;
    f.querySelector('#prNuevo').addEventListener('keydown', function (e) { if (e.key === 'Enter') crear(); });
    f.querySelectorAll('[data-pid]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var ed = e.target.closest('[data-edit]'); f.remove();
        if (ed) { formulario(ed.dataset.edit, false, alElegir); return; }
        var id = el.dataset.pid, d = datos(id);
        if (d && !d.ok) { formulario(id, true, alElegir); return; }   // nuevo: primero los datos generales
        elegir(id); if (alElegir) alElegir();
      });
    });
    var q = f.querySelector('#prQuitar'); if (q) q.onclick = function () { put('proyecto_activo', null); f.remove(); oyentes.forEach(function (fn) { fn(null); }); if (alElegir) alElegir(); };
  }

  /* Datos generales del proyecto (una sola vez) */
  function formulario(id, nuevo, alElegir, alGuardar) {
    var d = datos(id) || {};
    var h = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px"><b style="font-size:19px">' + (nuevo ? 'Datos del proyecto' : 'Editar proyecto') + '</b><button type="button" id="prX" style="border:0;background:none;font-size:24px;color:var(--muted,#55504B);cursor:pointer">×</button></div>' +
      '<p style="margin:0 0 10px;font-size:13px;color:var(--muted,#55504B)">Se llenan una sola vez. Los reportes y cálculos los toman de aquí; en cada uno igual puedes cambiarlos.</p>' +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Sondaje</div><div style="' + S.g + '">' + campo('codigo', 'Código del sondaje') + campo('ubic', 'Ubicación / zona', { ph: 'TAJO, Valle C…' }) + campo('maq', 'Máquina', { ph: 'DE710-11' }) + campo('prof', 'Prof. programada (m)', { num: 1 }) + campo('incl', 'Inclinación (°)', { num: 1 }) + campo('azi', 'Azimut') + '</div>' +
        '<div style="font-size:12px;color:var(--muted,#55504B);margin-top:6px">La profundidad programada no cambia hasta terminar el pozo. Si el avance la pasa, el reporte diario muestra la profundidad real.</div></div>' +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Tubería</div><div style="' + S.g + '">' + selTub('tubD', TUB_D, 'Perforación') + campo('D', 'D · diámetro del pozo (cm)', { num: 1 }) + selTub('tubd', TUB_d, 'Casing / donde se mide') + campo('d', 'd · diámetro interior (cm)', { num: 1 }) +
        campo('T', 'Largo de tubo (m)', { num: 1, ph: '3.00' }) + campo('bar', 'Largo del barril (m)', { num: 1 }) + campo('bro', 'Largo de broca aparte (m)', { num: 1, ph: 'si va aparte' }) + '</div>' +
        '<label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px"><input type="checkbox" data-p="reperf" style="width:20px;height:20px;accent-color:#ED6631"> Se atrapó la tubería y se reperforó</label>' +
        '<div id="prReperf" style="' + S.g + ';margin-top:8px">' + selTub('tubR', TUB_D, 'Reperforado con') + campo('DR', 'Diámetro de reperforación (cm)', { num: 1 }) +
        campo('profAtr', 'Tubería atrapada a (m)', { num: 1, ph: 'opcional' }) +
        '<label style="' + S.lab + '">¿Se liberó (sacó) la tubería?<select data-p="liberada" style="' + S.inp + '"><option value="">—</option><option>Sí</option><option>No</option></select></label>' +
        '<div style="grid-column:1/-1;font-size:12px;color:var(--muted,#55504B)">Desde que lo marcas, los cálculos usan el diámetro de reperforación.</div></div></div>' +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Personas</div><div style="' + S.g + '">' + campo('contr', 'Contratista', { ph: 'Explomin' }) + campo('resp', 'Responsable del contratista (habitual)') + campo('ing', 'Ingeniero de Stantec', { w: 1 }) + '</div>' +
        '<div style="' + S.h2 + ';margin-top:14px">Equipo en campo</div><div style="font-size:12px;color:var(--muted,#55504B);margin:-4px 0 6px">Supervisores de la contratista, perforistas y ayudantes. En los reportes y ensayos salen en una lista para solo elegirlos.</div><div id="prGente"></div>' +
        '<button type="button" id="prAddP" style="' + S.btn2 + ';margin-top:6px">+ Agregar persona</button></div>' +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Coordenadas · WGS84 18L</div><div style="' + S.g + '">' + campo('norte', 'Norte (m)', { num: 1 }) + campo('este', 'Este (m)', { num: 1 }) + campo('cota', 'Cota (m)', { num: 1, ph: '- si no hay dato' }) + '</div></div>' +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Proyecto Stantec</div><div style="' + S.g + '">' + campo('proy', 'N° de proyecto', { num: 1 }) + campo('task', 'Task', { num: 1 }) + campo('nproy', 'Nombre del proyecto', { w: 1 }) + '</div></div>' +
      '<button type="button" id="prGuardar" style="' + S.btn + '">' + (nuevo ? 'Guardar y usar este proyecto' : 'Guardar') + '</button>' +
      (nuevo ? '' : '<button type="button" id="prBorrar" style="' + S.btn2 + ';color:#B3261E">Eliminar proyecto</button>');
    var f = hoja(h);
    f.querySelectorAll('[data-p]').forEach(function (i) { var v = d[i.dataset.p]; if (i.type === 'checkbox') i.checked = !!v; else i.value = v == null ? '' : v; });
    var verRe = function () { var c = f.querySelector('[data-p="reperf"]'); f.querySelector('#prReperf').style.display = c.checked ? 'grid' : 'none'; };
    verRe(); f.querySelector('[data-p="reperf"]').addEventListener('change', verRe);
    // responsable: lista de los supervisores ya anotados
    (function () { var r = f.querySelector('[data-p="resp"]'), dl = document.createElement('datalist'); dl.id = 'prRespL'; f.appendChild(dl); r.setAttribute('list', 'prRespL'); r.setAttribute('autocomplete', 'off'); r.dataset.prSug = '0';
      var pinta = function () { dl.innerHTML = gente.filter(function (x) { return x.nom; }).sort(function (a, b) { return (b.rol === 'Supervisor') - (a.rol === 'Supervisor'); }).map(function (x) { return '<option value="' + esc(x.nom) + '" label="' + esc(x.rol + (x.emp ? ' · ' + x.emp : '')) + '"></option>'; }).join(''); };
      r.addEventListener('focus', pinta); })();
    var gente = (d.gente || []).map(function (x) { return { nom: x.nom || '', rol: x.rol || 'Perforista', emp: x.emp || '' }; });
    function pintarGente() {
      var c = f.querySelector('#prGente');
      c.innerHTML = gente.length ? gente.map(function (x, i) {
        return '<div data-gi="' + i + '" style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--line,#E2DDDB)">' +
          '<input data-g="nom" placeholder="Nombre y apellido" style="' + S.inp + ';grid-column:1/3" value="' + esc(x.nom) + '">' +
          '<button type="button" data-gx="' + i + '" style="border:1px solid var(--line,#E2DDDB);background:none;border-radius:8px;width:40px;font-size:18px;color:var(--fg,#000);cursor:pointer">×</button>' +
          '<select data-g="rol" style="' + S.inp + '">' + ROLES.map(function (r) { return '<option' + (r === x.rol ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select>' +
          '<input data-g="emp" placeholder="Empresa" style="' + S.inp + '" value="' + esc(x.emp) + '"></div>';
      }).join('') : '<div style="font-size:13px;color:var(--muted,#55504B);margin-bottom:4px">Todavía no hay personas.</div>';
    }
    pintarGente();
    f.addEventListener('input', function (e) { var r = e.target.closest('[data-gi]'); if (r && e.target.dataset.g) gente[+r.dataset.gi][e.target.dataset.g] = e.target.value; });
    f.addEventListener('click', function (e) {
      var x = e.target.closest('[data-gx]'); if (x) { gente.splice(+x.dataset.gx, 1); pintarGente(); return; }
      if (e.target.id === 'prAddP') { var ult = gente[gente.length - 1], emp = ult ? ult.emp : (f.querySelector('[data-p="contr"]').value.trim() || 'AKD');
        gente.push({ nom: '', rol: ult ? ult.rol : 'Perforista', emp: emp }); pintarGente(); var ins = f.querySelectorAll('[data-g="nom"]'); ins[ins.length - 1].focus(); }
    });
    f.addEventListener('change', function (e) {
      var k = e.target.dataset.p; if (k !== 'tubD' && k !== 'tubd' && k !== 'tubR') return;
      var T = k === 'tubd' ? TUB_d : TUB_D, v = T[e.target.value]; if (v != null) f.querySelector('[data-p="' + ({ tubD: 'D', tubd: 'd', tubR: 'DR' })[k] + '"]').value = v.toFixed(2);
    });
    f.querySelector('#prX').onclick = function () { f.remove(); };
    f.querySelector('#prGuardar').onclick = function () {
      f.querySelectorAll('[data-p]').forEach(function (i) { d[i.dataset.p] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
      if (!d.cota) d.cota = '-'; // el teclado numérico no tiene guion
      d.gente = gente.map(function (x) { return { nom: x.nom.trim(), rol: x.rol, emp: x.emp.trim() }; }).filter(function (x) { return x.nom; });
      d.codigo = (d.codigo || '').toUpperCase(); if (!d.codigo) { alert('Falta el código del sondaje.'); return; }
      d.ok = true; d.upd = Date.now(); put('sondaje_' + id, d); tocar(id, d.codigo); f.remove();
      if (alGuardar) { if (nuevo || activoId() === id) elegir(id); alGuardar(datos(id)); return; }
      if (nuevo || activoId() === id) { elegir(id); if (alElegir) alElegir(); else aplicar(true); } else selector(alElegir);
    };
    var b = f.querySelector('#prBorrar');
    if (b) b.onclick = function () {
      if (!confirm('¿Eliminar el proyecto ' + d.codigo + ' con sus ensayos de permeabilidad? No se puede deshacer.')) return;
      try { ls.removeItem('sondaje_' + id); ls.removeItem('perm_' + id); ls.removeItem('lug_' + id); } catch (e) {}
      put('sondajes', get('sondajes', []).filter(function (x) { return x.id !== id; }));
      if (activoId() === null || get('proyecto_activo', null) === id) put('proyecto_activo', null);
      f.remove(); selector(alElegir);
    };
  }

  /* ---------- botón «Proyecto» ---------- */
  function boton(oscuro) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'prBtn';
    b.setAttribute('style', 'flex:none;height:auto;margin:0;display:inline-flex;align-items:center;gap:6px;max-width:52vw;border:1px solid ' + (oscuro ? '#34302C' : 'var(--line,#E2DDDB)') + ';background:' + (oscuro ? '#1C1A18' : 'var(--card,#fff)') + ';color:' + (oscuro ? '#fff' : 'var(--fg,#000)') + ';border-radius:999px;padding:6px 10px 6px 8px;font:500 13px Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap;overflow:hidden');
    var pintar = function () { var a = activo(); b.innerHTML = '<svg width="16" height="16" style="width:16px;height:16px;flex:none;display:inline-block" viewBox="0 0 24 24" fill="none" stroke="#ED6631" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span style="overflow:hidden;text-overflow:ellipsis">' + (a ? '<span style="opacity:.7">Proyecto: </span><b>' + esc(a.codigo) + '</b>' : 'Proyectos') + '</span><span style="opacity:.7">▾</span>'; };
    pintar(); oyentes.push(pintar);
    return b;
  }

  /* ---------- en cada app: ofrecer usar los datos del proyecto ---------- */
  var pag = location.pathname.split('/').pop() || 'index.html';
  function Dvig(p) { var r = p.reperf && n(p.DR) !== null; return n(r ? p.DR : p.D); }            // diámetro con el que se perfora ahora (cm)
  function tubVig(p) { return p.reperf && n(p.DR) !== null ? (p.tubR || '') : (p.tubD || ''); }
  var incN = function (p) { var x = n(p.incl); return x === null ? null : -Math.abs(x); };
  var mm = function (p) { var x = Dvig(p); return x === null ? null : Math.round(x * 100) / 10; };
  var MAPAS = {
    'soplado.html': { codigo: 'codigo', inc: incN, dSel: function (p) { var x = mm(p), s = document.getElementById('dSel'); if (x === null || !s) return null; var o = Array.prototype.find.call(s.options, function (op) { return Math.abs(parseFloat(op.value) - x) < 0.6; }); return o ? o.value : 'x'; }, dHole: mm, T: 'T', bar: 'bar' },
    'sarta.html': { inc: incN, T: 'T', bar: 'bar', bro: 'bro' },
    'casagrande.html': { inc: incN, dHole: mm },
    'fotos.html': { hole: 'codigo' },
    'reporte.html': { hole: { k: 'codigo', vacio: 1 }, prog: 'prof', fProg: 'prof', fUbi: 'ubic', fMaq: 'maq' }
  };

  /* Los datos generales se ponen solos en cada app. Un campo se actualiza si está vacío o si aún tiene
     el último dato del proyecto que se puso aquí; si lo cambiaste a mano en ese cálculo o reporte, se respeta. */
  function valorDe(p, m) { var v = typeof m === 'function' ? m(p) : p[typeof m === 'object' ? m.k : m]; return v == null || String(v).trim() === '' ? null : String(v); }
  function igual(a, b) { a = String(a == null ? '' : a).trim(); b = String(b == null ? '' : b).trim(); return a === b || (n(a) !== null && n(b) !== null && Math.abs(n(a) - n(b)) < 1e-9); }
  function aplicar(aviso) {
    var mapa = MAPAS[pag], p = activo(); if (!mapa || !p || !p.ok) return 0;
    // si en la app está abierto otro sondaje, no se toca
    var cod = pag === 'casagrande.html' ? document.getElementById('codigo') : pag === 'reporte.html' ? document.getElementById('hole') : null;
    if (cod && cod.offsetParent !== null && cod.value.trim() && cod.value.trim().toUpperCase() !== String(p.codigo || '').toUpperCase()) return 0;
    if (pag === 'casagrande.html') { var pn = document.getElementById('pNew'); if (pn && !pn.value && pn.offsetParent !== null) pn.value = p.codigo; if (!cod || cod.offsetParent === null) return 0; }
    var clave = 'proy_apl_' + pag, ult = get(clave, {}), hechos = 0;
    if (ult._id !== p.id) ult = { _id: p.id };
    Object.keys(mapa).forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      var m = mapa[id], v = valorDe(p, m); if (v === null) return;
      var cur = el.value, antes = ult[id];
      var libre = String(cur).trim() === '' || (antes !== undefined && igual(cur, antes)) || (antes === undefined && !(typeof m === 'object' && m.vacio));
      if (libre && !igual(cur, v)) { el.value = v; ['input', 'change'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); }); hechos++; }
      if (libre || igual(cur, v)) ult[id] = v;
    });
    put(clave, ult);
    if (hechos || aviso) nota(p);
    return hechos;
  }
  function nota(p) {
    var v = document.getElementById('prOferta'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'prOferta';
    v.setAttribute('style', 'margin:10px auto 0;max-width:860px;width:calc(100% - 24px);box-sizing:border-box;background:var(--card,#fff);border:1px solid var(--line,#E2DDDB);border-left:6px solid #ED6631;border-radius:12px;padding:8px 12px;display:flex;align-items:center;gap:10px;font:13.5px Roboto,Arial,sans-serif;color:var(--fg,#000)');
    v.innerHTML = '<span style="flex:1">Con los datos del proyecto <b>' + esc(p.codigo) + '</b>. Puedes cambiarlos aquí solo para este cálculo o reporte.</span><button type="button" id="prEd" style="border:0;background:none;color:var(--pri,#B84A1B);font:700 13px Roboto,Arial,sans-serif;cursor:pointer">Editar proyecto</button><button type="button" id="prNo" style="border:0;background:none;font-size:18px;color:var(--muted,#55504B);cursor:pointer">×</button>';
    var bar = document.getElementById('pwaHome'); if (bar && bar.nextSibling) bar.parentNode.insertBefore(v, bar.nextSibling); else document.body.insertBefore(v, document.body.firstChild);
    v.querySelector('#prEd').onclick = function () { formulario(p.id, false, null, function () { aplicar(true); }); };
    v.querySelector('#prNo').onclick = function () { v.remove(); };
  }

  /* Traer como proyectos los sondajes que ya existen en las apps (piezómetros de Casagrande, Soplado).
     Cada código se trae una sola vez: si luego lo eliminas, no vuelve a aparecer. */
  function tubDe(Dcm) { var x = n(Dcm); if (x === null) return ''; for (var k in TUB_D) if (Math.abs(TUB_D[k] - x) < 0.3) return k; return 'Otro'; }
  function importar() {
    var L = get('sondajes', []), ya = get('proy_importados', {}), nuevos = 0, cand = [];
    get('casagrande_list', []).forEach(function (it) {
      var d = get('casagrande_p_' + it.id, {}) || {}, c = String(d.codigo || it.code || '').trim().toUpperCase();
      if (c) cand.push({ c: c, fondo: d.fondo, inc: d.inc, dHole: d.dHole, maq: d.tMaq, upd: it.upd });
    });
    var so = get('nivelAgua_v7', null);
    if (so && so.codigo && String(so.codigo).trim().toUpperCase() !== 'DDH-001') cand.push({ c: String(so.codigo).trim().toUpperCase(), fondo: so.fondo, inc: so.inc, dHole: so.dHole });
    var prev = L.length ? (datos(lista()[0].id) || {}) : {};
    cand.forEach(function (x) {
      if (ya[x.c]) return;
      var ex = L.find(function (s) { return String(s.codigo).toUpperCase() === x.c; });
      ya[x.c] = 1;
      if (ex) {   // ya existe: completar solo lo que falte
        var d0 = datos(ex.id) || {}, cambio = false;
                if (!d0.maq && x.maq) { d0.maq = x.maq; cambio = true; }
        if (cambio) put('sondaje_' + ex.id, d0);
        return;
      }
      var Dcm = n(x.dHole) !== null ? (Math.round(n(x.dHole) * 10) / 100).toFixed(2) : '', id = uid();
      put('sondaje_' + id, { codigo: x.c, ubic: '', maq: x.maq || '', prof: '', incl: n(x.inc) !== null ? String(Math.abs(n(x.inc))) : '90', azi: 'N.A.', norte: '', este: '', cota: '',
        tubD: tubDe(Dcm), D: Dcm, tubd: '', d: '', contr: prev.contr || '', resp: prev.resp || '', ing: prev.ing || '', proy: prev.proy || '60502158', task: prev.task || '', nproy: prev.nproy || 'Investigaciones Hidrogeológicas - Geotécnicas', ok: false, importado: true });
      L.push({ id: id, codigo: x.c, upd: x.upd || Date.now() }); nuevos++;
    });
    if (nuevos) put('sondajes', L);
    put('proy_importados', ya);
    return nuevos;
  }
  try { importar(); } catch (e) {}

  /* ---------- personas: sugerencias en los campos de nombres de todas las apps ---------- */
  var ROLES = ['Supervisor', 'Perforista', 'Ayudante', 'Ingeniero', 'Otro'];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // primero las del proyecto activo, luego las de los demás (sin repetir)
  function personas() {
    var out = [], vistos = {}, a = activoId(), ids = lista().map(function (x) { return x.id; });
    if (a) ids = [a].concat(ids.filter(function (x) { return x !== a; }));
    ids.forEach(function (id) { var d = datos(id); if (!d) return;
      (d.gente || []).forEach(function (x) { var k = (x.nom || '').toLowerCase(); if (k && !vistos[k]) { vistos[k] = 1; out.push(x); } });
      [['resp', 'Supervisor', d.contr], ['ing', 'Ingeniero', 'Stantec']].forEach(function (z) { var n = (d[z[0]] || '').trim(), k = n.toLowerCase(); if (n && !vistos[k]) { vistos[k] = 1; out.push({ nom: n, rol: z[1], emp: z[2] || '' }); } });
    });
    return out;
  }
  var TIPO = [[/perforista|operador/i, 'Perforista'], [/ayudante/i, 'Ayudante'], [/ingeniero/i, 'Ingeniero'], [/supervisor|saliente|entrante|elaborad/i, 'Supervisor'], [/responsable/i, 'Supervisor'], [/t[eé]cnico|personal/i, '']];
  function etiquetaDe(i) {
    var l = i.closest('label'); if (l) return l.textContent;
    var p = i.previousElementSibling; while (p && p.tagName !== 'LABEL') p = p.previousElementSibling; if (p) return p.textContent;
    var q = i.parentElement && i.parentElement.querySelector(':scope>label'); return (q && q.textContent) || i.getAttribute('aria-label') || i.placeholder || '';
  }
  // en el reporte diario y el cambio de guardia solo va personal de Stantec; en los ensayos, todos
  var SOLO_STANTEC = /^(reporte|relevo)\.html$/.test(pag);
  function listas() {
    var P = personas().filter(function (x) { return !SOLO_STANTEC || /stantec/i.test(x.emp || ''); }), grupos = { '': P };
    ROLES.forEach(function (r) { grupos[r] = P.filter(function (x) { return x.rol === r; }).concat(P.filter(function (x) { return x.rol !== r; })); });
    Object.keys(grupos).forEach(function (g) { var id = 'prG_' + (g || 'todos'), dl = document.getElementById(id);
      if (!dl) { dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); }
      dl.innerHTML = grupos[g].map(function (x) { return '<option value="' + esc(x.nom) + '" label="' + esc(x.rol + (x.emp ? ' · ' + x.emp : '')) + '"></option>'; }).join(''); });
    return P.length;
  }
  function sugerir() {
    if (!listas()) return;
    document.querySelectorAll('input:not([type]),input[type=text],input[type=search]').forEach(function (i) {
      if (i.list || i.dataset.g || i.dataset.prSug === '0') return;
      var t = etiquetaDe(i); if (!t || /firma|archivo|proyecto|sondaje|c[oó]digo|caja/i.test(t)) { i.dataset.prSug = '0'; return; }
      for (var k = 0; k < TIPO.length; k++) if (TIPO[k][0].test(t)) { i.setAttribute('list', 'prG_' + (TIPO[k][1] || 'todos')); i.setAttribute('autocomplete', 'off'); return; }
      i.dataset.prSug = '0';
    });
  }
  var sugT = null;
  function vigilarNombres() { sugerir(); new MutationObserver(function () { clearTimeout(sugT); sugT = setTimeout(sugerir, 200); }).observe(document.body, { childList: true, subtree: true }); }

  window.Proyectos = { lista: lista, datos: datos, activo: activo, activoId: activoId, elegir: elegir, selector: selector, formulario: formulario, boton: boton, alCambiar: function (f) { oyentes.push(f); }, aplicar: aplicar, Dvig: Dvig, tubVig: tubVig, ofrecer: aplicar, personas: personas, sugerir: sugerir, importar: importar, TUB_D: TUB_D, TUB_d: TUB_d };

  // En las apps: botón en la barra de arriba y oferta de datos
  function iniciar() {
    if (pag !== 'index.html' && pag !== '') {
      var bar = document.getElementById('pwaHome');
      if (!bar) { if ((iniciar.n = (iniciar.n || 0) + 1) < 20) setTimeout(iniciar, 150); return; }
      if (!document.getElementById('prBtn')) {
        var b = boton(true); b.onclick = function () { selector(function () { location.reload(); }); };
        var menu = bar.lastChild; var cont = document.createElement('div'); cont.setAttribute('style', 'display:flex;align-items:center;gap:8px;min-width:0');
        bar.insertBefore(cont, menu); cont.appendChild(b); cont.appendChild(menu);
      }
      setTimeout(function () {
        var a = activo();
        if (a && !a.ok) formulario(a.id, true, null, function () { if (MAPAS[pag]) aplicar(true); else location.reload(); });   // proyecto sin datos: pedirlos de frente
        else aplicar();
      }, 400);
      setTimeout(vigilarNombres, 300);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(iniciar, 0); }); else setTimeout(iniciar, 0);
})();
