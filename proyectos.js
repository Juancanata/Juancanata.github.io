/* Apps de campo · Proyectos (un proyecto = un sondaje o una calicata; cada tipo tiene su app y su lista).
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
  /* Un proyecto es un sondaje o una calicata. 'proyecto_activo' guarda siempre un sondaje, así las apps de perforación no cambian;
     la calicata elegida va aparte ('calicata_activa'). 'proyecto_tipo' dice en qué app se está: en calicatas solo se ven calicatas y en sondajes, sondajes. */
  function esCal(d) { return !!d && d.tipo === 'calicata'; }
  function veCal() { return /^(|index\.html|calicatas\.html|manuales\.html)$/.test(pag); }
  function enCal() { return pag === 'calicatas.html' || (veCal() && get('proyecto_tipo', '') === 'calicata'); }
  function deTipo(cal) { return lista().filter(function (x) { return esCal(datos(x.id)) === cal; }); }
  /* cada app fija su tipo al abrirse: así «inicio» vuelve siempre a la app donde estabas */
  function fijaTipo() { var t = pag === 'calicatas.html' ? 'calicata' : veCal() ? '' : 'sondaje'; if (t && get('proyecto_tipo', '') !== t) put('proyecto_tipo', t); }
  /* pasar de sondajes a calicatas o al revés: abre la otra app con su último proyecto; si no tiene, muestra su lista */
  function pasar(t) {
    put('proyecto_tipo', t); var cal = t === 'calicata', id = get(cal ? 'calicata_activa' : 'proyecto_activo', null), d = id && datos(id);
    if (!cal && (!d || esCal(d))) try { sessionStorage.setItem('ver_proyectos', '1'); } catch (e) {}
    location.href = cal ? 'calicatas.html' : './';
  }
  function activoId() {
    if (enCal()) { var c = get('calicata_activa', null); return c && esCal(datos(c)) ? c : null; }
    var id = get('proyecto_activo', null), d = id ? datos(id) : null; return d && !esCal(d) ? id : null;
  }
  function activo() { var id = activoId(); if (!id) return null; var d = datos(id); d.id = id; return d; }
  function tocar(id, cod) { var L = get('sondajes', []), k = L.findIndex(function (x) { return x.id === id; }); if (k >= 0) { L[k].upd = Date.now(); if (cod) L[k].codigo = cod; put('sondajes', L); } }
  /* cambia un dato suelto del proyecto (p. ej. el método de excavación desde la app de calicatas) */
  function poner(id, o) { var d = datos(id); if (!d) return; Object.assign(d, o); d.upd = Date.now(); put('sondaje_' + id, d); tocar(id); }
  var oyentes = [];
  function elegir(id) { var cal = esCal(datos(id)); put('proyecto_tipo', cal ? 'calicata' : 'sondaje'); put(cal ? 'calicata_activa' : 'proyecto_activo', id); tocar(id); oyentes.forEach(function (f) { try { f(activo()); } catch (e) {} }); }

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
    h2: 'margin:0 0 8px;font-size:16px;font-weight:700;color:var(--fg,#000)',
    g: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px',
    lab: 'display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--muted,#55504B);min-width:0',
    inp: 'width:100%;box-sizing:border-box;border:1px solid var(--line,#E2DDDB);border-radius:10px;background:var(--inp,#fff);color:var(--fg,#000);font:16px Roboto,Arial,sans-serif;padding:9px 10px;min-height:48px;outline:none',
    btn: 'display:block;width:100%;border:0;border-radius:14px;padding:14px;font:700 16px Roboto,Arial,sans-serif;background:#ED6631;color:#000;cursor:pointer',
    btn2: 'display:block;width:100%;border:1px solid var(--line,#E2DDDB);border-radius:12px;padding:12px;font:500 15px Roboto,Arial,sans-serif;background:var(--card,#fff);color:var(--fg,#000);cursor:pointer;margin-top:8px'
  };
  function campo(k, lbl, extra) { return '<label style="' + S.lab + (extra && extra.w ? ';grid-column:1/-1' : '') + '">' + lbl + '<input data-p="' + k + '" style="' + S.inp + '"' + (extra && extra.num ? ' inputmode="decimal"' : '') + (extra && extra.ph ? ' placeholder="' + extra.ph + '"' : '') + '></label>'; }
  function selTub(k, T, lbl) { var o = '<option value="">—</option>'; Object.keys(T).forEach(function (t) { o += '<option>' + t + '</option>'; }); return '<label style="' + S.lab + '">' + lbl + '<select data-p="' + k + '" style="' + S.inp + '">' + o + '<option>Otro</option></select></label>'; }

  /* Lista de proyectos */
  function selector(alElegir) {
    var act = activoId(), cal = enCal(), L = deTipo(cal), tipo = cal ? 'calicata' : 'sondaje', h = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><b style="font-size:19px">Proyectos</b><button type="button" id="prX" aria-label="Cerrar" style="border:0;background:none;font-size:24px;min-width:44px;min-height:44px;margin-right:-10px;color:var(--muted,#55504B);cursor:pointer">×</button></div>';
    h += '<div role="group" aria-label="Tipo de proyecto" style="' + S.g + ';margin-bottom:14px">' + ['sondaje', 'calicata'].map(function (t) { var on = t === tipo; return '<button type="button" data-tipo="' + t + '" aria-pressed="' + on + '" style="' + S.btn2 + ';margin-top:0;min-height:50px;font-weight:700' + (on ? ';background:#ED6631;border-color:#ED6631;color:#000' : '') + '">' + (t === 'sondaje' ? 'Sondajes' : 'Calicatas') + '</button>'; }).join('') + '</div>';
    h += '<div style="' + S.card + '"><div style="' + S.h2 + '">' + (cal ? 'Nueva calicata' : 'Nuevo sondaje') + '</div><div style="display:flex;gap:8px"><input id="prNuevo" placeholder="Código, p. ej. ' + (cal ? 'CA-01' : 'SGH-3C-22') + '" autocapitalize="characters" style="' + S.inp + ';flex:1"><button type="button" id="prCrear" style="' + S.btn + ';width:auto;padding:0 18px;font-size:15px">Crear</button></div></div>';
    if (!L.length) h += '<div style="text-align:center;color:var(--muted,#55504B);padding:16px;border:1px dashed var(--line,#E2DDDB);border-radius:14px">Aún no hay ' + (cal ? 'calicatas' : 'sondajes') + '. Escribe el código y toca «Crear».</div>';
    L.forEach(function (s) {
      var d = datos(s.id) || {}, on = s.id === act;
      h += '<div data-pid="' + s.id + '" style="display:flex;align-items:center;gap:12px;background:var(--card,#fff);border:' + (on ? '2px solid #ED6631' : '1px solid var(--line,#E2DDDB)') + ';border-radius:14px;padding:12px;margin-bottom:8px;cursor:pointer">' +
        '<span style="width:22px;height:22px;border-radius:999px;border:2px solid ' + (on ? '#ED6631' : 'var(--line,#C9C4BD)') + ';display:flex;align-items:center;justify-content:center;flex:none">' + (on ? '<span style="width:12px;height:12px;border-radius:999px;background:#ED6631"></span>' : '') + '</span>' +
        '<span style="flex:1;min-width:0"><b style="display:block;font-size:16px">' + esc(s.codigo) + '</b><span style="font-size:12.5px;color:var(--muted,#55504B)">' + esc([d.mina, d.ubic, d.maq, d.ok ? '' : 'faltan datos'].filter(Boolean).join(' · ')) + '</span></span>' +
        '<button type="button" data-edit="' + s.id + '" style="border:0;background:none;color:var(--pri,#B84A1B);font:700 13px Roboto,Arial,sans-serif;cursor:pointer;padding:6px 10px;min-height:44px">Editar</button></div>';
    });
    if (act && !cal) h += '<button type="button" id="prQuitar" style="' + S.btn2 + '">Trabajar sin proyecto</button>';
    var f = hoja(h);
    f.querySelector('#prX').onclick = function () { f.remove(); };
    f.querySelectorAll('[data-tipo]').forEach(function (b) { b.onclick = function () { if (b.dataset.tipo === tipo) return; f.remove(); pasar(b.dataset.tipo); }; });
    var crear = function () { crearProyecto(f.querySelector('#prNuevo'), alElegir, function () { f.remove(); }, tipo); };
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
    var q = f.querySelector('#prQuitar'); if (q) q.onclick = function () { put('proyecto_activo', null); put('proyecto_tipo', 'sondaje'); f.remove(); oyentes.forEach(function (fn) { fn(null); }); if (alElegir) alElegir(); };
  }

  /* Crea el sondaje con el código escrito en el campo y pide sus datos generales */
  function crearProyecto(inp, alElegir, cerrar, tipo) {
      var c = inp.value.trim().toUpperCase(); if (!c) { inp.focus(); return; }
      var L2 = get('sondajes', []), ex = L2.find(function (x) { return x.codigo === c; });
      if (ex && esCal(datos(ex.id)) !== (tipo === 'calicata')) { alert(c + ' ya es ' + (tipo === 'calicata' ? 'un sondaje' : 'una calicata') + '. Usa otro código.'); return; }
      if (ex) { if (confirm('Ya existe ' + c + '. ¿Abrirlo?')) { cerrar(); elegir(ex.id); if (alElegir) alElegir(); } return; }
      var cal = tipo === 'calicata', otros = lista().map(function (x) { return datos(x.id) || {}; }), prev = otros.filter(function (d) { return esCal(d) === cal; })[0] || otros[0] || {};
      var id = uid();
      if (cal) put('sondaje_' + id, { tipo: 'calicata', codigo: c, mina: prev.mina || '', cli: prev.cli || '', ubic: '', prof: '', largo: '', ancho: '', cara: '', metodo: 'Mecánica', maq: esCal(prev) ? prev.maq || '' : '', contr: esCal(prev) ? prev.contr || '' : '', oper: '', ayud: '', ini: '', fin: '', norte: '', este: '', cota: '', ing: prev.ing || '', proy: prev.proy || '60502158', task: prev.task || '', nproy: prev.nproy || 'Investigaciones Hidrogeológicas - Geotécnicas', ok: false });
      else
      put('sondaje_' + id, { codigo: c, mina: prev.mina || '', ubic: '', maq: prev.maq || '', prof: '', incl: '90', azi: 'N.A.', norte: '', este: '', cota: '', tubD: prev.tubD || 'HQ', D: prev.tubD ? prev.D : '9.61', tubd: prev.tubd || '', d: prev.d || '',
        contr: prev.contr || '', resp: prev.resp || '', ing: prev.ing || '', proy: prev.proy || '60502158', task: prev.task || '', nproy: prev.nproy || 'Investigaciones Hidrogeológicas - Geotécnicas', ok: false });
      L2.push({ id: id, codigo: c, upd: Date.now() }); put('sondajes', L2);
      cerrar(); formulario(id, true, alElegir);
  }

  /* Pantalla vacía de una app: elegir o crear el sondaje (o la calicata) ahí mismo */
  function vacio(el, texto, alElegir, cal) {
    cal = !!cal;
    if (typeof el === 'string') el = document.getElementById(el); if (!el) return;
    alElegir = alElegir || function () { location.reload(); };
    var L = deTipo(cal);
    el.innerHTML = '<h2>' + (cal ? (L.length ? '¿En qué calicata vas a trabajar?' : 'Crea tu primera calicata') : L.length ? '¿En qué sondaje vas a trabajar?' : 'Crea tu primer sondaje') + '</h2>' + (texto ? '<p style="margin:-4px 0 12px;font-size:14px;line-height:1.4;color:var(--muted)">' + texto + '</p>' : '') +
      L.map(function (s) { var d = datos(s.id) || {};
        return '<button type="button" data-vid="' + s.id + '" style="display:flex;align-items:center;gap:12px;width:100%;min-height:60px;text-align:left;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--fg);padding:10px 14px;margin-bottom:8px;cursor:pointer"><span style="flex:1;min-width:0"><b style="display:block;font-size:16px">' + esc(s.codigo) + '</b><span style="font-size:13px;color:var(--muted)">' + esc([d.mina, d.ubic, d.maq, d.ok ? '' : 'faltan datos'].filter(Boolean).join(' · ')) + '</span></span><span aria-hidden="true" style="color:var(--muted);font-size:22px">›</span></button>'; }).join('') +
      '<label style="display:block;font-size:13px;color:var(--muted);margin:' + (L.length ? '14px' : '4px') + ' 0 4px">' + (cal ? 'Nueva calicata' : 'Nuevo sondaje') + '</label><div style="display:flex;gap:8px"><input class="vacN" placeholder="Código, p. ej. ' + (cal ? 'CA-01' : 'SGH-3C-22') + '" autocapitalize="characters" data-pr-sug="0" style="flex:1;min-width:0;border:1px solid var(--line);padding:9px 12px"><button type="button" class="btn pri vacC" style="width:auto;flex:none">Crear</button></div>';
    var inp = el.querySelector('.vacN'), crear = function () { var antes = lista().length; crearProyecto(inp, alElegir, function () {}, cal ? 'calicata' : 'sondaje'); if (lista().length !== antes) vacio(el, texto, alElegir, cal); };
    el.querySelector('.vacC').onclick = crear; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') crear(); });
    el.querySelectorAll('[data-vid]').forEach(function (b) { b.onclick = function () { var id = b.dataset.vid, d = datos(id); if (d && !d.ok) { formulario(id, true, alElegir); return; } elegir(id); alElegir(); }; });
  }

  /* Datos generales del proyecto (una sola vez) */
  function selec(k, lbl, ops) { return '<label style="' + S.lab + '">' + lbl + '<select data-p="' + k + '" style="' + S.inp + '">' + ops.map(function (o) { return '<option value="' + o + '">' + (o || '—') + '</option>'; }).join('') + '</select></label>'; }
  function fechaP(k, lbl) { return campo(k, lbl).replace('<input ', '<input type="date" '); }
  function tarjetasCal() {
    var t = function (tit, c) { return '<div style="' + S.card + '"><div style="' + S.h2 + '">' + tit + '</div><div style="' + S.g + '">' + c + '</div></div>'; };
    return t('Calicata', campo('codigo', 'Código de la calicata') + campo('mina', 'Unidad minera', { ph: 'Mina o proyecto' }) + campo('cli', 'Cliente', { w: 1, ph: 'Como sale en los formatos' }) + campo('ubic', 'Ubicación / zona', { w: 1 }) + campo('prof', 'Prof. programada (m)', { num: 1 }) + selec('cara', 'Cara de logueo', ['', 'Norte', 'Sur', 'Este', 'Oeste']) + campo('largo', 'Largo (m)', { num: 1 }) + campo('ancho', 'Ancho (m)', { num: 1 }) + fechaP('ini', 'Fecha de inicio') + fechaP('fin', 'Fecha de término')) +
      t('Excavación', selec('metodo', 'Método', ['Mecánica', 'Manual']) + campo('maq', 'Equipo', { ph: 'Retroexcavadora' }) + campo('contr', 'Contratista', { w: 1 }) + campo('oper', 'Operador') + campo('ayud', 'Ayudantes', { ph: 'Nombres o cantidad' }) + campo('ing', 'Ingeniero de Stantec', { w: 1 }));
  }
  function formulario(id, nuevo, alElegir, alGuardar) {
    var d = datos(id) || {}, cal = esCal(d);
    var h = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px"><b style="font-size:19px">' + (nuevo ? 'Datos del proyecto' : 'Editar proyecto') + '</b><button type="button" id="prX" style="border:0;background:none;font-size:24px;color:var(--muted,#55504B);cursor:pointer">×</button></div>' +
      '<p style="margin:0 0 10px;font-size:13px;color:var(--muted,#55504B)">Se llenan una sola vez. Los reportes y cálculos los toman de aquí; en cada uno igual puedes cambiarlos.</p>' +
      (cal ? tarjetasCal() : '<div style="' + S.card + '"><div style="' + S.h2 + '">Sondaje</div><div style="' + S.g + '">' + campo('codigo', 'Código del sondaje') + campo('mina', 'Unidad minera', { ph: 'Mina o proyecto' }) + campo('ubic', 'Ubicación / zona', { ph: 'TAJO, Valle C…' }) + campo('maq', 'Máquina', { ph: 'DE710-11' }) + campo('prof', 'Prof. programada (m)', { num: 1 }) + campo('incl', 'Inclinación (°)', { num: 1 }) + campo('azi', 'Azimut') + '</div>' +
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
        '<button type="button" id="prAddP" style="' + S.btn2 + ';margin-top:6px">+ Agregar persona</button></div>') +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Coordenadas · WGS84 18L</div><div style="' + S.g + '">' + campo('norte', 'Norte (m)', { num: 1 }) + campo('este', 'Este (m)', { num: 1 }) + campo('cota', 'Cota (m)', { num: 1, ph: '- si no hay dato' }) + '</div></div>' +
      '<div style="' + S.card + '"><div style="' + S.h2 + '">Proyecto Stantec</div><div style="' + S.g + '">' + campo('proy', 'N° de proyecto', { num: 1 }) + campo('task', 'Task', { num: 1 }) + campo('nproy', 'Nombre del proyecto', { w: 1 }) + '</div></div>' +
      '<button type="button" id="prGuardar" style="' + S.btn + '">' + (nuevo ? 'Guardar y usar este proyecto' : 'Guardar') + '</button>' +
      (nuevo ? '' : '<button type="button" id="prBorrar" style="' + S.btn2 + ';color:#B3261E">Eliminar proyecto</button>');
    var f = hoja(h);
    f.querySelectorAll('[data-p]').forEach(function (i) { var v = d[i.dataset.p]; if (i.type === 'checkbox') i.checked = !!v; else i.value = v == null ? '' : v; });
    if (!cal) {
    var verRe = function () { var c = f.querySelector('[data-p="reperf"]'); f.querySelector('#prReperf').style.display = c.checked ? 'grid' : 'none'; };
    verRe(); f.querySelector('[data-p="reperf"]').addEventListener('change', verRe);
    }
    (function () { var r = f.querySelector('[data-p="mina"]'), dl = document.createElement('datalist'); dl.id = 'prMinasL'; dl.innerHTML = minas().map(function (m) { return '<option value="' + esc(m) + '"></option>'; }).join(''); f.appendChild(dl); r.setAttribute('list', 'prMinasL'); r.setAttribute('autocomplete', 'off'); r.dataset.prSug = '0'; })();
    // responsable: lista de los supervisores ya anotados
    if (!cal) (function () { var r = f.querySelector('[data-p="resp"]'), dl = document.createElement('datalist'); dl.id = 'prRespL'; f.appendChild(dl); r.setAttribute('list', 'prRespL'); r.setAttribute('autocomplete', 'off'); r.dataset.prSug = '0';
      var pinta = function () { dl.innerHTML = gente.filter(function (x) { return x.nom; }).sort(function (a, b) { return (b.rol === 'Supervisor') - (a.rol === 'Supervisor'); }).map(function (x) { return '<option value="' + esc(x.nom) + '" label="' + esc(x.rol + (x.emp ? ' · ' + x.emp : '')) + '"></option>'; }).join(''); };
      r.addEventListener('focus', pinta); })();
    var gente = (d.gente || []).map(function (x) { return { nom: x.nom || '', rol: x.rol || 'Perforista', emp: x.emp || '' }; });
    function pintarGente() {
      var c = f.querySelector('#prGente'); if (!c) return;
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
    // calicata a mano: cambian los nombres de las casillas
    if (cal) { var mt = f.querySelector('[data-p="metodo"]'), vm = function () { var m = mt.value === 'Manual', q = function (k, t) { var i = f.querySelector('[data-p="' + k + '"]'); i.previousSibling.nodeValue = t; return i; }, e = q('maq', m ? 'Herramientas' : 'Equipo'); e.placeholder = m ? 'Pico, pala y barreta' : 'Retroexcavadora'; if (m && /retro|excavadora/i.test(e.value)) e.value = ''; q('oper', m ? 'Responsable' : 'Operador'); q('ayud', m ? 'Excavadores y ayudantes' : 'Ayudantes'); }; mt.addEventListener('change', vm); vm(); }
    f.querySelector('#prX').onclick = function () { f.remove(); };
    f.querySelector('#prGuardar').onclick = function () {
      f.querySelectorAll('[data-p]').forEach(function (i) { d[i.dataset.p] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
      if (!d.cota) d.cota = '-'; // el teclado numérico no tiene guion
      if (!cal) d.gente = gente.map(function (x) { return { nom: x.nom.trim(), rol: x.rol, emp: x.emp.trim() }; }).filter(function (x) { return x.nom; });
      d.codigo = (d.codigo || '').toUpperCase(); if (!d.codigo) { alert('Falta el código ' + (cal ? 'de la calicata.' : 'del sondaje.')); return; }
      d.ok = true; d.upd = Date.now(); put('sondaje_' + id, d); tocar(id, d.codigo); f.remove();
      if (alGuardar) { if (nuevo || activoId() === id) elegir(id); alGuardar(datos(id)); return; }
      if (nuevo || activoId() === id) { elegir(id); if (alElegir) alElegir(); else aplicar(true); } else selector(alElegir);
    };
    var b = f.querySelector('#prBorrar');
    if (b) b.onclick = function () {
      if (!confirm('¿Eliminar el proyecto ' + d.codigo + ' con sus ensayos' + (cal ? '' : ' de permeabilidad') + '? No se puede deshacer.')) return;
      try { ls.removeItem('sondaje_' + id); ls.removeItem('perm_' + id); ls.removeItem('lug_' + id); ls.removeItem('vw_' + id); ls.removeItem('tub_' + id); ls.removeItem('mues_' + id); ls.removeItem('suel_' + id); ls.removeItem('dt_' + id); ls.removeItem('sarta_eq_' + id); ls.removeItem('sopl_' + id); ls.removeItem('estado_prox_' + id); ls.removeItem('cal_' + id); } catch (e) {}
      put('sondajes', get('sondajes', []).filter(function (x) { return x.id !== id; }));
      if (get('calicata_activa', null) === id) { put('calicata_activa', null); if (cal && alElegir) alElegir(); }
      if (!get('proyecto_activo', null) || get('proyecto_activo', null) === id) put('proyecto_activo', null);
      f.remove(); selector(alElegir);
    };
  }

  /* ---------- nombre de los archivos: se define en el primero y los siguientes lo copian ----------
     Se guarda por unidad minera (o por sondaje si no tiene) y por clave (PT, CHT, FHT, CAJA, REPORTE, RELEVO, NIVEL, TANDAS),
     como un patrón: {orden:3}. {cod} {tipo}-{num:2} {desde:2.} m - {hasta:2.} m
     Opciones (o) de cada app: { clave, ext, titulo, lbl, c, actual, necesita }
       c = datos de este archivo: { cod, tipo, num, pre, desde, hasta, fecha, turno:'D'|'N', estado:'D'|'N' }  (pre solo si lleva N° de orden) */
  function plano(t) { return String(t || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function minas() { var v = {}, out = []; lista().forEach(function (s) { var m = ((datos(s.id) || {}).mina || '').trim(), k = plano(m); if (k && !v[k]) { v[k] = 1; out.push(m); } }); return out; }
  // el proyecto del código que lleva el archivo; si no existe, el elegido arriba
  function idDe(o) { if (o.id) return o.id; var c = String(o.c.cod || '').trim().toUpperCase(), act = activoId(), L = deTipo(false).filter(function (x) { return String(x.codigo || '').toUpperCase() === c; }); return (c && L.length) ? (L.some(function (x) { return x.id === act; }) ? act : L[0].id) : (act || 'gen'); }
  function claveDe(id) { var m = plano((datos(id) || {}).mina); return m ? 'm:' + m : 's:' + id; }
  function buscar(k) { var x = get('nombres_archivo', []).find(function (y) { return y.id === k; }); return x ? x.pat : null; }
  function modelo(id, clave) { return buscar(claveDe(id) + '|' + clave) || buscar('s:' + id + '|' + clave); }
  function guardarModelo(id, clave, pat, titulo) {
    var k = claveDe(id) + '|' + clave, M = get('nombres_archivo', []).filter(function (x) { return x.id !== k; });
    M.push({ id: k, pat: pat, tit: titulo, upd: Date.now() }); put('nombres_archivo', M);
  }
  function limpio(t, ext) { t = String(t || ''); if (ext && t.toLowerCase().slice(-ext.length) === ext) t = t.slice(0, -ext.length); return t.replace(/[\\\/:*?"<>|{}\u0000-\u001f]/g, '-').replace(/^[.\s]+/, '').trim(); }
  function guion(t) { return String(t || '').trim().replace(/[^\w.-]+/g, '-'); }
  function decs(v) { var t = String(Math.round(v * 100) / 100).split('.')[1]; return t ? t.length : 0; }
  var PARES = { turno: ['TD/TN', 'Día/Noche', 'Dia/Noche', 'DÍA/NOCHE', 'DIA/NOCHE', 'día/noche', 'dia/noche', 'D/N'], estado: ['Mojado/Seco', 'MOJADO/SECO', 'mojado/seco', 'Mojada/Seca', 'mojada/seca'] };
  var ent = function (x) { var v = parseInt(x, 10); return isNaN(v) ? 1 : v; };
  function armarNombre(pat, c) {
    var f = String(c.fecha || '').split('-');
    if (pat.indexOf('{mina}') >= 0) pat = pat.replace(/\{mina\}/g, function () { return limpio(c.mina); }).replace(/\s{2,}/g, ' ').trim();
    return pat.replace(/\{(\w+)(?::([^}]*))?\}/g, function (t, k, o) {
      if (k === 'cod') return (o === '-' ? guion(c.cod) : limpio(c.cod)) || 'SONDAJE';
      if (k === 'tipo') return c.tipo;
      if (k === 'num' || k === 'orden') return String(ent(k === 'orden' ? (c.pre || c.num) : c.num)).padStart(+o || 1, '0');
      if (k === 'desde' || k === 'hasta') { var v = n(c[k]), q = /^(\d)([.,])(\d*)$/.exec(o) || [0, 2, '.', '']; if (v === null) v = 0; return v.toFixed(Math.max(+q[1], decs(v))).replace('.', q[2]).padStart(+q[3] || 0, '0'); }
      if (PARES[k]) return o.split('/')[c[k] === 'N' ? 1 : 0];
      if (k === 'dia') return f[2] || ''; if (k === 'mes') return f[1] || ''; if (k === 'anio') return f[0] || ''; if (k === 'anio2') return (f[0] || '').slice(2);
      return t;
    });
  }
  // reconoce en el nombre escrito qué es cada dato
  function aprender(txt, c, ext, lbl) {
    var s = limpio(txt, ext), T = [], av = [], hay = {}, pre = null, re = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var pon = function (tok) { T.push(tok); hay[tok.slice(1).split(/[:}]/)[0]] = 1; return String.fromCharCode(0xE000 + T.length - 1); };
    var A = 'A-Za-zÁÉÍÓÚÑáéíóúñ';
    [[limpio(c.cod), '{cod}'], [guion(c.cod), '{cod:-}']].forEach(function (q) { if (q[0] && !hay.cod) s = s.replace(new RegExp('(^|[^' + A + '0-9])' + re(q[0]) + '(?![' + A + '0-9])', 'gi'), function (t, a) { return a + pon(q[1]); }); });
    var f = String(c.fecha || '').split('-');
    if (f.length === 3) [[f[2], f[1], f[0], 'dia', 'mes', 'anio'], [f[0], f[1], f[2], 'anio', 'mes', 'dia'], [f[2], f[1], f[0].slice(2), 'dia', 'mes', 'anio2']].some(function (q) {
      var r = new RegExp('(^|\\D)' + q[0] + '([-._ ]?)' + q[1] + '(?:\\2)' + q[2] + '(?!\\d)'), ok = r.test(s);
      if (ok) s = s.replace(r, function (t, a, sep) { return a + pon('{' + q[3] + '}') + sep + pon('{' + q[4] + '}') + sep + pon('{' + q[5] + '}'); }); return ok; });
    if (c.tipo) s = s.replace(new RegExp('(^|[^' + A + '])(' + re(c.tipo) + ')([\\s._-]*(?:N[°ºo]?[\\s._-]*)?)(\\d+)(?!\\d|[.,]\\d)', 'i'), function (t, a, tp, sep, num) {
      if (+num !== ent(c.num)) av.push('Escribiste ' + tp + sep + num + ', pero este es ' + c.tipo + ' ' + String(ent(c.num)).padStart(num.length, '0') + '. Se usará el de aquí.');
      return a + (tp === c.tipo ? pon('{tipo}') : tp) + sep + pon('{num:' + num.length + '}'); });
    if (c.pre !== undefined) s = s.replace(/^(\d{1,4})(?!\d|[.,]\d)/, function (t, num) { pre = String(+num); return pon('{orden:' + num.length + '}'); });
    Object.keys(PARES).forEach(function (k) { if (!c[k]) return; PARES[k].some(function (fo) { var w = fo.split('/')[c[k] === 'N' ? 1 : 0], r = new RegExp('(^|[^' + A + '0-9])' + w + '(?![' + A + '0-9])'); if (!r.test(s)) return false; s = s.replace(r, function (t, a) { return a + pon('{' + k + ':' + fo + '}'); }); return true; }); });
    var de = n(c.desde), ha = n(c.hasta), tramo = de !== null && ha !== null, ancho = 0;
    s = s.replace(new RegExp('(^|[^' + A + '0-9.,])(\\d+(?:[.,]\\d+)?)', 'g'), function (t, a, num) {
      var v = n(num), q = num.split(/[.,]/), o = (q[1] || '').length + (num.indexOf(',') >= 0 ? ',' : '.');
      if (!hay.num && c.num != null && !q[1] && v === ent(c.num)) return a + pon('{num:' + num.length + '}');
      if (de !== null && !hay.desde && Math.abs(v - de) < 0.006) { if (/^0\d/.test(num)) ancho = num.length; return a + pon('{desde:' + o + '}'); }
      if (ha !== null && !hay.hasta && Math.abs(v - ha) < 0.006) { if (/^0\d/.test(num)) ancho = num.length; return a + pon('{hasta:' + o + '}'); }
      av.push(q[1] && tramo ? '«' + num + '» no coincide con el tramo (' + de.toFixed(2) + ' a ' + ha.toFixed(2) + ' m). Corrígelo o quedará igual en todos los nombres.' : '«' + num + '» no es un dato de este archivo: quedará igual en todos los nombres.'); return t; });
    if (ancho) T = T.map(function (t) { return t.replace(/^(\{(?:desde|hasta):\d[.,])\}$/, '$1' + ancho + '}'); });
    var fal = []; if (c.cod && !hay.cod) fal.push('el código'); if (c.num != null && !hay.num) fal.push('el N° de ' + (lbl || 'ensayo')); if (tramo && (!hay.desde || !hay.hasta)) fal.push('el tramo'); if (c.turno && !hay.turno) fal.push('el turno');
    if (fal.length) av.push('No encuentro ' + fal.join(' ni ') + ' en el nombre.');
    if (hay.desde && hay.hasta) hay.tramo = 1; if (hay.dia && hay.mes) hay.fecha = 1;
    return { pat: s.replace(/[-]/g, function (ch) { return T[ch.charCodeAt(0) - 0xE000]; }), pre: pre, avisos: av, hay: hay };
  }
  function ejemplo(c, pre) { // datos de un archivo siguiente, solo para mostrar cómo quedaría
    var x = Object.assign({}, c), de = n(c.desde), ha = n(c.hasta); if (c.sig) { x.cod = c.sig; if (c.num != null) x.num = ent(c.num) + 1; return x; } if (c.num != null) x.num = ent(c.num) + 1; if (pre) x.pre = +pre + 1; else if (c.pre !== undefined) x.pre = null;
    if (de !== null && ha !== null) { x.desde = ha; x.hasta = Math.round((2 * ha - de) * 100) / 100; }
    else if (c.fecha) { var f = c.fecha.split('-'), d = new Date(+f[0], +f[1] - 1, +f[2] + 1), z = function (v) { return String(v).padStart(2, '0'); }; x.fecha = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
    return x;
  }
  // nombre con su extensión: el del modelo guardado o, si aún no hay, el de siempre
  function nombreDe(o) { var p = modelo(idDe(o), o.clave); return p ? armarNombre(p, o.c) + o.ext : o.actual; }
  function tieneNombre(o) { return !!modelo(idDe(o), o.clave); }
  // hoja para definir el nombre. listo(pre) si se guarda; si se cierra, cancelar()
  function definirNombre(o, listo, cancelar) {
    var id = idDe(o), d = datos(id), ini = nombreDe(o);
    if (!tieneNombre(o) && /^(PT|CHT|FHT)$/.test(o.clave)) { var otro = ['PT', 'CHT', 'FHT'].map(function (t) { return modelo(id, t); }).filter(Boolean)[0]; if (otro) ini = armarNombre(otro, o.c); }
    var f = hoja('<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px"><b style="font-size:19px">Nombre del archivo</b><button type="button" id="prX" aria-label="Cerrar" style="border:0;background:none;font-size:24px;color:var(--muted,#55504B);cursor:pointer">×</button></div>' +
      '<p style="margin:0 0 10px;font-size:13.5px;line-height:1.4;color:var(--muted,#55504B)">Escríbelo como quieres guardarlo. Los siguientes (' + esc(o.titulo) + ') de la misma unidad minera saldrán igual, con sus propios datos.' + (o.ejemplo ? ' <b style="color:var(--fg,#000);font-weight:500">Los números son de ejemplo: cambia solo las palabras y el orden.</b>' : '') + '</p>' +
      '<div style="' + S.card + '">' + (d ? '<label style="' + S.lab + ';margin-bottom:10px">Unidad minera<input id="nmMina" list="nmMinas" autocomplete="off" data-pr-sug="0" placeholder="Opcional" style="' + S.inp + '"></label><datalist id="nmMinas">' + minas().map(function (m) { return '<option value="' + esc(m) + '"></option>'; }).join('') + '</datalist>' : '') +
      '<label style="' + S.lab + '">Nombre de este archivo<textarea id="nmTxt" rows="2" autocapitalize="off" autocorrect="off" spellcheck="false" style="' + S.inp + ';min-height:0;resize:none;line-height:1.35"></textarea></label>' +
      '<div style="font-size:12.5px;line-height:1.4;color:var(--muted,#55504B);margin-top:10px">El siguiente se llamaría (ejemplo):<div id="nmSig" style="color:var(--fg,#000);font-weight:500;word-break:break-word;margin-top:2px"></div></div><div id="nmAv" style="font-size:12.5px;line-height:1.4;color:var(--warn,#7A4300)"></div></div>' +
      '<button type="button" id="nmOk" style="' + S.btn + '">' + (o.descargar ? 'Guardar y descargar' : 'Guardar') + '</button>');
    var tx = f.querySelector('#nmTxt'), mi = f.querySelector('#nmMina'), R = null, tocado = false, sinExt = function (t) { return t.toLowerCase().slice(-o.ext.length) === o.ext ? t.slice(0, -o.ext.length) : t; };
    tx.value = sinExt(ini); if (mi) mi.value = d.mina || '';
    function ver() { R = aprender(tx.value, o.c, o.ext, o.lbl); f.querySelector('#nmSig').textContent = limpio(tx.value) ? armarNombre(R.pat, ejemplo(o.c, R.pre)) + o.ext : '—';
      f.querySelector('#nmAv').innerHTML = R.avisos.map(function (a) { return '<div style="margin-top:6px">' + esc(a) + '</div>'; }).join(''); }
    ver(); tx.addEventListener('input', function () { tocado = true; ver(); });
    // si la unidad minera elegida ya tiene su modelo, se propone ese
    if (mi) mi.addEventListener('change', function () { var x = buscar('m:' + plano(mi.value) + '|' + o.clave); if (x && !tocado) { tx.value = armarNombre(x, o.c); ver(); } });
    var fin = function () { f.remove(); if (cancelar) cancelar(); };
    f.querySelector('#prX').onclick = fin; f.addEventListener('click', function (e) { if (e.target === f) fin(); });
    f.querySelector('#nmOk').onclick = function () {
      if (!limpio(tx.value, o.ext)) { alert('Escribe el nombre del archivo.'); return; }
      var fa = (o.necesita || []).filter(function (g) { return !g.some(function (k) { return R.hay[k]; }); }), L = { cod: 'el código', num: 'el N° de ' + (o.lbl || 'ensayo'), tramo: 'el tramo (desde y hasta)', fecha: 'la fecha', turno: 'el turno' };
      if (fa.length) { alert('Al nombre le falta ' + fa.map(function (g) { return g.filter(function (k) { return L[k]; }).map(function (k) { return L[k]; }).join(' o '); }).join(' y ') + '. Si no, varios archivos se llamarían igual.'); return; }
      if (mi) { var m = mi.value.trim(); if (m !== (d.mina || '')) { var x = datos(id) || {}; x.mina = m; x.upd = Date.now(); put('sondaje_' + id, x); tocar(id); } }
      guardarModelo(id, o.clave, R.pat, o.titulo); f.remove(); listo(R.pre);
    };
  }
  // para descargar: devuelve el nombre; la primera vez pregunta cómo guardarlo (null = se canceló)
  function nombrar(o) { return new Promise(function (si) { if (tieneNombre(o)) { si(nombreDe(o)); return; } o.descargar = true; definirNombre(o, function () { si(nombreDe(o)); }, function () { si(null); }); }); }
  // línea «Nombre: … Cambiar» para las pantallas
  function lineaNombre(el, o, alCambiar) { el.innerHTML = '<div style="display:flex;align-items:center;gap:10px;font-size:13px;line-height:1.35;color:var(--muted,#55504B);margin-top:10px"><span style="flex:1;min-width:0;word-break:break-word">' + (o ? 'Se guarda como: <b style="color:var(--fg,#000);font-weight:500">' + esc(o.ver || nombreDe(o)) + '</b>' : '') + '</span>' + (o ? '<button type="button" style="flex:none;border:0;background:none;padding:6px 0;color:var(--pri,#B84A1B);font:700 13px Roboto,Arial,sans-serif;cursor:pointer">Cambiar</button>' : '') + '</div>';
    if (o) el.querySelector('button').onclick = function () { definirNombre(o, function () { lineaNombre(el, o, alCambiar); if (alCambiar) alCambiar(); }); }; }
  /* Todos los archivos que descarga la app, con el nombre que traen si no se cambia (el mismo que usa cada app).
     k = datos que lleva cada uno; son los que reconoce al escribir un nombre nuevo */
  var FORMATOS = [
    { k: 'PT', n: 'Ensayo Lugeon', ext: '.xlsx', tit: 'ensayos Lugeon', pat: '{orden:2}.-PT-{num:2}_{cod:-}_{desde:2.}_m_-_{hasta:2.}_m_V3', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'CHT', n: 'Lefranc de carga constante', ext: '.xlsx', tit: 'ensayos CHT', pat: '{num:2}.-CHT-{num:2}_{desde:2.}_m_-{hasta:2.}_m_{cod:-}_V3', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'FHT', n: 'Lefranc de carga variable', ext: '.xlsx', tit: 'ensayos FHT', pat: '{num:2}.-FHT-{num:2}_{desde:2.}_m_-{hasta:2.}_m_{cod:-}_V3', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'CAJA', n: 'Fotos de cajas', ext: '.jpg', tit: 'fotos de cajas', lbl: 'caja', pat: 'Caja {num:2}_({desde:2.5} m - {hasta:2.5} m)_{cod}', c: 'cod tipo num desde hasta estado', nec: [['num', 'tramo']] },
    { k: 'REPORTE', n: 'Reporte diario', ext: '.docx', tit: 'reportes diarios', lbl: 'reporte', pat: '{num:1}_STN_{cod}_{dia}-{mes}-{anio}_{turno:TD/TN}', c: 'cod num fecha turno', nec: [['num', 'fecha'], ['turno']] },
    { k: 'RELEVO', n: 'Cambio de guardia', ext: '.xlsx', tit: 'cambios de guardia', pat: 'Formato_Cambio_Turno_STANTEC_{cod:-}_{dia}-{mes}-{anio2}_{turno:D/N}', c: 'cod fecha turno', nec: [['fecha'], ['turno']] },
    { k: 'LOGUEO_ROCA', n: 'Logueo de roca', ext: '.xlsx', tit: 'logueos de roca', pat: 'Logueo_Geomecánico_{cod}_{dia}-{mes}-{anio2}_T{turno:D/N}', c: 'cod fecha turno', nec: [['fecha'], ['turno']] },
    { k: 'LOGUEO_SUELO', n: 'Registro en suelo', ext: '.xlsx', tit: 'registros en suelo', pat: '{cod}_Registro_en_Suelo', c: 'cod', nec: [] },
    { k: 'NIVEL', n: 'Lecturas del soplado', ext: '.csv', tit: 'lecturas de recuperación del soplado', pat: '{cod}_recuperacion_soplado', c: 'cod fecha', nec: [] },
    { k: 'TANDAS', n: 'Tandas de Casagrande', ext: '.csv', tit: 'tandas de Casagrande', pat: '{cod}_tandas', c: 'cod fecha', nec: [] },
    { k: 'MUESTREO', n: 'Plan de muestreo', ext: '.xlsx', tit: 'planes de muestreo', pat: '{cod} Plan de muestreo', c: 'cod fecha', nec: [['cod']] },
    { k: 'TUBERIA', n: 'Cálculo de tubería', ext: '.xlsx', tit: 'cálculos de tubería', pat: '{cod} Cálculo de tubería para instalación de piezómetro', c: 'cod fecha', nec: [['cod']] },
    { k: 'SPT', n: 'SPT', ext: '.xlsx', tit: 'ensayos SPT', pat: '{orden:2}.-SPT-{num:2}_{desde:2.}_m_-_{hasta:2.}_m_{cod:-}', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'LPT', n: 'LPT', ext: '.xlsx', tit: 'ensayos LPT', pat: '{orden:2}.-LPT-{num:2}_{desde:2.}_m_-_{hasta:2.}_m_{cod:-}', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'SHELBY', n: 'Tubo Shelby', ext: '.xlsx', tit: 'ensayos Shelby', pat: '{orden:2}.-SHELBY-{num:2}_{desde:2.}_m_-_{hasta:2.}_m_{cod:-}', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'DT', n: 'Descarga', ext: '.xlsx', tit: 'ensayos de descarga', pat: '{orden:2}.-DT-{num:2}_{desde:2.}_m_-_{hasta:2.}_m_{cod:-}', c: 'cod tipo num pre desde hasta fecha', nec: [['num', 'orden', 'tramo']] },
    { k: 'CAL_REG', cal: 1, n: 'Hoja de registro', ext: '.xlsx', tit: 'registros de calicata', pat: '{num:2}. {cod} Hoja logueo RevC {mina}', c: 'cod num fecha', nec: [['cod']] },
    { k: 'CAL_CONO', cal: 1, n: 'Cono de arena', ext: '.xlsx', tit: 'ensayos de cono de arena', pat: '{num:2}. {cod} Cono de arena {mina}', c: 'cod num fecha desde', nec: [['cod']] },
    { k: 'CAL_AGUA', cal: 1, n: 'Reemplazo por agua', ext: '.xlsx', tit: 'ensayos de reemplazo por agua', pat: '{num:2}. {cod} Reemplazo por agua {mina}', c: 'cod num fecha desde', nec: [['cod']] },
    { k: 'CAL_INF', cal: 1, n: 'Infiltración', ext: '.xlsx', tit: 'ensayos de infiltración', pat: '{num:2}. {cod} Ensayo de Infiltración Rev.C {mina}', c: 'cod num fecha desde', nec: [['cod']] },
    { k: 'CAL_VEL', cal: 1, n: 'Veleta', ext: '.xlsx', tit: 'ensayos de veleta', pat: '{num:2}. {cod} Ensayo de veleta RevC {mina}', c: 'cod num fecha desde', nec: [['cod']] },
    { k: 'CAL_MUE', cal: 1, n: 'Lista de muestras', ext: '.xlsx', tit: 'listas de muestras', pat: '{cod} Lista de muestras {mina}', c: 'cod fecha', nec: [['cod']] }];
  function siguiente(cod) { return String(cod || '').replace(/(\d+)(?!.*\d)/, function (t) { return String(+t + 1).padStart(t.length, '0'); }); }
  // opciones de nombre de un formato de la lista, para el proyecto id. x = datos del archivo
  function formato(clave, x, id) {
    var F = FORMATOS.find(function (f) { return f.k === clave; }), c = {}, d = datos(id) || {}; F.c.split(' ').forEach(function (k) { c[k] = x[k]; }); c.mina = d.mina || ''; if (F.cal) c.sig = siguiente(c.cod);
    return { id: id, clave: clave, ext: F.ext, titulo: F.tit, lbl: F.lbl, necesita: F.nec, actual: armarNombre(F.pat, c) + F.ext, c: c };
  }
  // menú ☰ → Nombres de archivos: todos los de la app en la que estás, con el nombre que tendrán y «Cambiar»
  function verNombres(sel) {
    var cal = enCal(), L = deTipo(cal), act = activoId(), G = [], hoy = new Date(), z = function (v) { return String(v).padStart(2, '0'); }, y = 0, viejo = document.querySelector('#prHoja>div'); if (viejo && viejo.dataset.nm) y = viejo.scrollTop;
    L.forEach(function (s) { var k = claveDe(s.id), g = G.find(function (q) { return q.k === k; }); if (!g) G.push({ k: k, id: s.id, n: (datos(s.id) || {}).mina || s.codigo }); else if (s.id === act) g.id = s.id; });
    var g = G.find(function (q) { return q.k === sel; }) || G.find(function (q) { return act && q.k === claveDe(act); }) || G[0] || null, id = g ? g.id : null, d = id ? datos(id) || {} : {}, FF = FORMATOS.filter(function (f) { return !!f.cal === cal; }), cod = d.codigo || (cal ? 'CA-01' : 'SONDAJE');
    var O = FF.map(function (f) { return formato(f.k, { cod: f.k === 'RELEVO' ? d.ubic || 'Área' : cod, tipo: f.k === 'CAJA' ? 'Caja' : f.k, num: 1, pre: 1, desde: cal ? 1.5 : 10, hasta: 13, fecha: hoy.getFullYear() + '-' + z(hoy.getMonth() + 1) + '-' + z(hoy.getDate()), turno: 'D', estado: 'D' }, id || 'gen'); });
    var otros = get('nombres_archivo', []).filter(function (x) { var q = x.id.split('|'); return FF.some(function (f) { return f.k === q[1]; }) && !G.some(function (e) { return e.k === q[0]; }) && !(id && q[0] === 's:' + id); });
    var link = 'border:0;background:none;color:var(--pri,#B84A1B);font:700 14px Roboto,Arial,sans-serif;cursor:pointer;min-height:44px;padding:0 6px';
    var f = hoja('<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px"><b style="font-size:19px">Nombres de archivos</b><button type="button" id="prX" aria-label="Cerrar" style="border:0;background:none;font-size:24px;min-width:44px;min-height:44px;margin-right:-10px;color:var(--muted,#55504B);cursor:pointer">×</button></div><p style="margin:0 0 12px;font-size:14px;line-height:1.4;color:var(--muted,#55504B)">Así se descarga cada archivo de ' + (cal ? 'calicatas' : 'sondajes') + ', con datos de ejemplo. Si cambias uno, los siguientes de la misma unidad minera salen igual.</p>' +
      (G.length > 1 ? '<div role="group" aria-label="Unidad minera" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">' + G.map(function (q) { var on = q === g; return '<button type="button" data-nmg="' + esc(q.k) + '" aria-pressed="' + on + '" style="min-height:44px;padding:0 16px;border-radius:22px;border:1px solid ' + (on ? '#ED6631' : 'var(--line,#E2DDDB)') + ';background:' + (on ? '#ED6631' : 'var(--card,#fff)') + ';color:' + (on ? '#000' : 'var(--fg,#000)') + ';font:700 14px Roboto,Arial,sans-serif;cursor:pointer">' + esc(q.n) + '</button>'; }).join('') + '</div>' : '') +
      (id ? '' : '<p style="margin:0 0 12px;font-size:14px;color:var(--warn,#7A4300)">Crea ' + (cal ? 'una calicata' : 'un sondaje') + ' para poder cambiarlos.</p>') +
      '<div style="' + S.card + ';padding:0 12px">' + O.map(function (o, i) { var mio = id && tieneNombre(o); return '<div style="padding:10px 0;display:flex;align-items:center;gap:10px' + (i ? ';border-top:1px solid var(--line,#E2DDDB)' : '') + '"><div style="flex:1;min-width:0"><div style="font-size:13px;color:var(--muted,#55504B)">' + FF[i].n + (mio ? ' · cambiado por ti' : '') + '</div><div style="font-size:15px;font-weight:500;line-height:1.35;word-break:break-word;margin-top:2px">' + esc(nombreDe(o)) + '</div>' + (mio ? '<button type="button" data-nmx="' + i + '" style="' + link + ';margin-left:-6px">Volver al original</button>' : '') + '</div>' + (id ? '<button type="button" data-nmc="' + i + '" aria-label="Cambiar el nombre de ' + FF[i].n + '" style="' + link + ';flex:none">Cambiar</button>' : '') + '</div>'; }).join('') + '</div>' +
      (otros.length ? '<div style="' + S.h2 + ';margin:16px 0 8px">Guardados sin proyecto</div>' + otros.map(function (x) { var q = x.id.split('|'), m = O[FF.findIndex(function (e) { return e.k === q[1]; })]; return '<div style="' + S.card + ';display:flex;align-items:center;gap:10px"><span style="flex:1;min-width:0"><span style="font-size:13px;color:var(--muted,#55504B)">' + esc((q[0][0] === 'm' ? q[0].slice(2) + ' · ' : '') + (x.tit || q[1])) + '</span><b style="display:block;font-size:14px;font-weight:500;word-break:break-word">' + esc(armarNombre(x.pat, m.c)) + '</b></span><button type="button" data-nmo="' + esc(x.id) + '" style="' + link + '">Borrar</button></div>'; }).join('') : '')), caja = f.firstChild;
    caja.dataset.nm = '1'; caja.scrollTop = y;
    var quita = function (k) { put('nombres_archivo', get('nombres_archivo', []).filter(function (x) { return x.id !== k; })); verNombres(g && g.k); };
    f.querySelector('#prX').onclick = function () { f.remove(); };
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var o = O[b.dataset.nmc || b.dataset.nmx];
      if (b.dataset.nmg) verNombres(b.dataset.nmg);
      else if (b.dataset.nmc) { o.ejemplo = true; var otra = function () { verNombres(claveDe(id)); }; definirNombre(o, otra, otra); }
      else if (b.dataset.nmx) { if (confirm('¿Volver al nombre original?')) { put('nombres_archivo', get('nombres_archivo', []).filter(function (x) { return x.id !== 's:' + id + '|' + o.clave; })); quita(claveDe(id) + '|' + o.clave); } }
      else if (b.dataset.nmo && confirm('¿Borrar este nombre?')) quita(b.dataset.nmo);
    });
  }

  /* ---------- botón «Proyecto» ---------- */
  function boton(oscuro) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'prBtn';
    b.setAttribute('style', 'flex:none;height:auto;margin:0;display:inline-flex;align-items:center;gap:6px;max-width:52vw;border:1px solid ' + (oscuro ? '#34302C' : 'var(--line,#E2DDDB)') + ';background:' + (oscuro ? '#1C1A18' : 'var(--card,#fff)') + ';color:' + (oscuro ? '#fff' : 'var(--fg,#000)') + ';border-radius:999px;min-height:44px;padding:6px 12px 6px 10px;font:500 14px Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap;overflow:hidden');
    var pintar = function () { var a = activo(); b.innerHTML = '<svg width="16" height="16" style="width:16px;height:16px;flex:none;display:inline-block" viewBox="0 0 24 24" fill="none" stroke="#ED6631" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span style="overflow:hidden;text-overflow:ellipsis">' + (a ? '<b>' + esc(a.codigo) + '</b>' : 'Proyectos') + '</span><span style="opacity:.7">▾</span>'; };
    pintar(); oyentes.push(pintar);
    return b;
  }

  /* ---------- en cada app: ofrecer usar los datos del proyecto ---------- */
  var pag = location.pathname.split('/').pop() || 'index.html';
  fijaTipo(); window.addEventListener('pageshow', function (e) { if (!e.persisted) return; fijaTipo(); if (pag === 'index.html' && enCal()) location.replace('calicatas.html'); });
  function Dvig(p) { var r = p.reperf && n(p.DR) !== null; return n(r ? p.DR : p.D); }            // diámetro con el que se perfora ahora (cm)
  function tubVig(p) { return p.reperf && n(p.DR) !== null ? (p.tubR || '') : (p.tubD || ''); }
  var incN = function (p) { var x = n(p.incl); return x === null ? null : -Math.abs(x); };
  var mm = function (p) { var x = Dvig(p); return x === null ? null : Math.round(x * 100) / 10; };
  var MAPAS = {
    'soplado.html': { codigo: 'codigo', inc: incN, dSel: function (p) { var x = mm(p), s = document.getElementById('dSel'); if (x === null || !s) return null; var o = Array.prototype.find.call(s.options, function (op) { return Math.abs(parseFloat(op.value) - x) < 0.6; }); return o ? o.value : 'x'; }, dHole: mm, T: 'T', bar: 'bar' },
    'sarta.html': { inc: incN, T: { k: 'T', vacio: 1 }, bar: { k: 'bar', vacio: 1 }, bro: { k: 'bro', vacio: 1 } },   // el equipo se guarda por sondaje en la app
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
    var fo = document.getElementById('form'), ve = cod && (cod.offsetParent !== null || (pag === 'reporte.html' && fo && !fo.classList.contains('hide'))); // la casilla puede estar en una sección cerrada
    if (cod && ve && cod.value.trim() && cod.value.trim().toUpperCase() !== String(p.codigo || '').toUpperCase()) return 0;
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
    v.setAttribute('style', 'margin:10px auto 0;max-width:860px;width:calc(100% - 24px);box-sizing:border-box;background:var(--card,#fff);border:1px solid var(--line,#E2DDDB);border-left:6px solid #ED6631;border-radius:12px;padding:0 6px 0 12px;display:flex;align-items:center;gap:6px;font:14px Roboto,Arial,sans-serif;color:var(--fg,#000)');
    v.innerHTML = '<span style="flex:1;min-width:0">Con los datos de <b>' + esc(p.codigo) + '</b></span><button type="button" id="prEd" style="min-height:44px;min-width:36px;border:0;background:none;color:var(--pri,#B84A1B);font:700 13px Roboto,Arial,sans-serif;cursor:pointer">Editar proyecto</button><button type="button" id="prNo" style="min-height:44px;min-width:36px;border:0;background:none;font-size:18px;color:var(--muted,#55504B);cursor:pointer">×</button>';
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

  window.Proyectos = { vacio: vacio, lista: lista, datos: datos, activo: activo, activoId: activoId, elegir: elegir, poner: poner, selector: selector, formulario: formulario, boton: boton, alCambiar: function (f) { oyentes.push(f); }, aplicar: aplicar, Dvig: Dvig, tubVig: tubVig, ofrecer: aplicar, nombreDe: nombreDe, tieneNombre: tieneNombre, definirNombre: definirNombre, nombrar: nombrar, lineaNombre: lineaNombre, verNombres: function () { verNombres(); }, formato: formato, pasar: pasar, FORMATOS: FORMATOS, aprenderNombre: aprender, armarNombre: armarNombre, personas: personas, sugerir: sugerir, importar: importar, TUB_D: TUB_D, TUB_d: TUB_d };

  // En las apps: botón en la barra de arriba y oferta de datos
  function iniciar() {
    if (pag === 'index.html') try { if (sessionStorage.getItem('ver_proyectos')) { sessionStorage.removeItem('ver_proyectos'); if (!activoId()) setTimeout(function () { selector(); }, 350); } } catch (e) {} // vino de calicatas y no hay un sondaje elegido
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
