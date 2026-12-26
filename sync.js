/* Apps de campo · sincronización con Firebase (mismos datos en el celular, otro celular y la computadora).
   Cada dato guardado en el teléfono (localStorage) se copia en Firestore: usuarios/{uid}/datos/{clave}.
   Gana el cambio más reciente. Sin señal se trabaja normal y se sube cuando vuelve la señal. */
(function () {
  'use strict';
  var CONFIG = {
    apiKey: 'AIzaSyCjz38bA5FBMbSQfZkyhUnumYCADEmvFGo',
    authDomain: 'apps-campo.firebaseapp.com',
    projectId: 'apps-campo',
    storageBucket: 'apps-campo.firebasestorage.app',
    messagingSenderId: '805477773715',
    appId: '1:805477773715:web:c7b639c194b5ff38673866'
  };
  // Lo que es solo de este equipo y no se sube
  var NO = /^(tema|anim|turno_mano|hoy_marcas|soplado_paso|soplado_nuevo|sarta_paso|casa_paso|crono_.*|sin_dibujo_.*|inicioTab|ultimoCalculo|ultimasApps|guia_cal|guia_des|ultimoReporte|perm_nav|perm_migrado|lug_nav|vw_nav|tub_nav|proyecto_activo|proyecto_tipo|calicata_activa|proy_ofrecido_.*|proy_apl_.*|sync_.*|firebase.*|pwa.*)$/;
  var MAX = 900000; // Firestore acepta hasta ~1 MB por documento
  var ls = window.localStorage;
  function get(k, d) { try { var v = JSON.parse(ls.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { ls.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length; }
  function claves() { var o = []; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && !NO.test(k)) o.push(k); } return o; }
  function idDoc(k) { return encodeURIComponent(k).replace(/\./g, '%2E'); }

  var fb = null, app, auth, db, usuario = null, listo = null, ocupado = false;
  var estado = { ult: get('sync_ult', 0), err: '' };

  function cargarLib() {
    if (listo) return listo;
    listo = new Promise(function (ok, mal) {
      if (window.FB) return ok();
      var s = document.createElement('script'); s.src = 'lib/firebase.js'; s.onload = function () { ok(); }; s.onerror = function () { listo = null; mal(new Error('No se pudo cargar Firebase')); };
      document.head.appendChild(s);
    }).then(function () {
      fb = window.FB;
      if (!app) {
        app = fb.initializeApp(CONFIG);
        auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence] });
        db = fb.getFirestore(app);
      }
      return new Promise(function (ok) { var un = fb.onAuthStateChanged(auth, function (u) { usuario = u; un(); ok(u); }); });
    });
    return listo;
  }

  /* 1. Ver qué cambió en este equipo desde la última vez */
  function marcarCambios() {
    var meta = get('sync_meta', {}), ahora = Date.now(), hay = false;
    claves().forEach(function (k) {
      var v = ls.getItem(k), h = hash(v), m = meta[k];
      if (!m || m.h !== h || m.del) { meta[k] = { t: ahora, h: h, sube: true, nuevo: !m }; hay = true; }
    });
    Object.keys(meta).forEach(function (k) { if (!meta[k].del && ls.getItem(k) === null) { meta[k] = { t: ahora, del: true, sube: true }; hay = true; } });
    put('sync_meta', meta);
    return hay;
  }
  // Primera vez en un equipo: las listas con id (sondajes, ensayos, piezómetros) se juntan en vez de pisarse
  function juntar(local, remoto) {
    try {
      var a = JSON.parse(local), b = JSON.parse(remoto);
      if (!Array.isArray(a) || !Array.isArray(b) || !a.concat(b).every(function (x) { return x && typeof x === 'object' && 'id' in x; })) return null;
      var m = {}; b.concat(a).forEach(function (x) { var y = m[x.id]; if (!y || (x.upd || 0) >= (y.upd || 0)) m[x.id] = x; });
      return JSON.stringify(Object.keys(m).map(function (k) { return m[k]; }));
    } catch (e) { return null; }
  }

  /* 2. Bajar lo nuevo de la nube y subir lo nuevo de aquí */
  async function sincronizar(opt) {
    opt = opt || {}; var prog = opt.prog || function () {};
    if (ocupado) return { bajados: 0, subidos: 0 };
    if (!navigator.onLine) { estado.err = 'Sin señal'; return { bajados: 0, subidos: 0, sinSenal: true }; }
    ocupado = true;
    try {
      await cargarLib();
      if (!usuario) throw new Error('Inicia sesión para sincronizar');
      marcarCambios();
      var meta = get('sync_meta', {}), bajados = 0, subidos = 0, col = fb.collection(db, 'usuarios', usuario.uid, 'datos'), remoto = {};
      prog(5);
      if (!opt.soloSubir) {
        var snap = await fb.getDocs(col); prog(40);
        snap.forEach(function (d) { var x = d.data(); if (x && x.k) remoto[x.k] = x; });
        Object.keys(remoto).forEach(function (k) {
          if (NO.test(k)) return;
          var r = remoto[k], m = meta[k];
          if (m && m.nuevo && !r.del && !m.del) {           // los dos tienen datos y aquí nunca se sincronizó
            var j = juntar(ls.getItem(k), r.v);
            if (j !== null) { if (j !== ls.getItem(k)) { ls.setItem(k, j); bajados++; } meta[k] = { t: Date.now(), h: hash(j), sube: true }; return; }
            if (ls.getItem(k) !== r.v) { try { ls.setItem(k, r.v); bajados++; } catch (e) {} }   // si no se pueden juntar, manda la nube
            meta[k] = { t: r.t, h: hash(r.v) }; return;
          }
          if (!m || r.t > m.t) {
            if (r.del) { if (ls.getItem(k) !== null) { ls.removeItem(k); bajados++; } meta[k] = { t: r.t, del: true }; }
            else { if (ls.getItem(k) !== r.v) { try { ls.setItem(k, r.v); bajados++; } catch (e) { estado.err = 'Memoria del teléfono llena'; } } meta[k] = { t: r.t, h: hash(r.v) }; }
          } else if (m && r.t === m.t) { m.sube = false; }
        });
      }
      var subir = Object.keys(meta).filter(function (k) { var m = meta[k], r = remoto[k]; return m.sube && (opt.soloSubir || !r || m.t > r.t); });
      var grandes = [];
      for (var i = 0; i < subir.length; i++) {
        var k = subir[i], m = meta[k], data;
        if (m.del) data = { k: k, del: true, t: m.t };
        else { var v = ls.getItem(k); if (v === null) continue; if (v.length > MAX) { grandes.push(k); continue; } data = { k: k, v: v, t: m.t }; }
        await fb.setDoc(fb.doc(col, idDoc(k)), data);
        m.sube = false; delete m.nuevo; subidos++;
        prog(40 + Math.round((i + 1) / subir.length * 58));
      }
      prog(100);
      Object.keys(meta).forEach(function (k) { if (!subir.includes(k)) { meta[k].sube = false; delete meta[k].nuevo; } });
      put('sync_meta', meta);
      if (subidos) await avisarOtros();
      estado.ult = Date.now(); put('sync_ult', estado.ult);
      estado.err = grandes.length ? 'No se subió por ser muy grande: ' + grandes.join(', ') : '';
      return { bajados: bajados, subidos: subidos };
    } catch (e) {
      estado.err = /network|offline|unavailable|failed to fetch/i.test(String(e && (e.code || e.message))) ? 'Sin señal' : (e.message || String(e));
      throw e;
    } finally { ocupado = false; }
  }

  /* ---------- pantalla ---------- */
  function hace(t) { if (!t) return 'nunca'; var s = Math.round((Date.now() - t) / 1000); if (s < 60) return 'recién'; if (s < 3600) return 'hace ' + Math.round(s / 60) + ' min'; if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h'; return new Date(t).toLocaleDateString('es-PE'); }
  function aviso(txt, ms) {
    var v = document.getElementById('syncAviso'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'syncAviso';
    v.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 84px);z-index:10001;max-width:520px;margin:0 auto;background:#1C1A18;color:#F2EFEC;border-left:4px solid #ED6631;border-radius:10px;padding:12px 14px;font:14px Roboto,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3)');
    v.textContent = txt; document.body.appendChild(v); setTimeout(function () { v.remove(); }, ms || 4000);
  }
  function avisoPct(txt, p) {
    var v = document.getElementById('syncAviso');
    if (!v || !v.querySelector('#syncPct')) { aviso(txt, 60000); v = document.getElementById('syncAviso'); v.innerHTML = '<span id="syncTx"></span> <b id="syncPct"></b><div style="height:6px;background:#3a3633;border-radius:99px;overflow:hidden;margin-top:8px"><div id="syncBar" style="height:100%;width:0;background:#ED6631;transition:width .2s"></div></div>'; }
    v.querySelector('#syncTx').textContent = txt; v.querySelector('#syncPct').textContent = p + '%'; v.querySelector('#syncBar').style.width = p + '%';
  }
  function hoja(html) {
    var f = document.createElement('div'); f.id = 'syncHoja';
    f.setAttribute('style', 'position:fixed;inset:0;z-index:10002;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center');
    f.innerHTML = '<div style="background:var(--card,#fff);color:var(--fg,#000);width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:18px 16px calc(env(safe-area-inset-bottom) + 18px);font:15px Roboto,Arial,sans-serif;box-sizing:border-box">' + html + '</div>';
    f.addEventListener('click', function (e) { if (e.target === f) f.remove(); });
    document.body.appendChild(f); return f;
  }
  var CAMPO = 'display:block;width:100%;box-sizing:border-box;margin:6px 0 12px;padding:12px;border:1px solid var(--line,#E2DDDB);border-radius:10px;background:var(--inp,#fff);color:var(--fg,#000);font:16px Roboto,Arial,sans-serif';
  var BTN = 'display:block;width:100%;border:0;border-radius:12px;padding:14px;font:700 16px Roboto,Arial,sans-serif;background:#ED6631;color:#000;margin-top:4px';
  var BTN2 = 'display:block;width:100%;border:1px solid var(--line,#E2DDDB);border-radius:12px;padding:12px;font:500 15px Roboto,Arial,sans-serif;background:transparent;color:var(--fg,#000);margin-top:8px';
  function pantallaEntrar() {
    var f = hoja('<b style="font-size:18px">Sincronizar entre equipos</b><p style="margin:6px 0 12px;color:var(--muted,#55504B);font-size:13.5px">Entra con el usuario que creaste en Firebase. Lo haces una vez en cada equipo.</p>' +
      '<label style="font-size:12px;color:var(--muted,#55504B)">Correo<input id="syEmail" type="email" autocomplete="username" style="' + CAMPO + '"></label>' +
      '<label style="font-size:12px;color:var(--muted,#55504B)">Contraseña<input id="syPass" type="password" autocomplete="current-password" style="' + CAMPO + '"></label>' +
      '<div id="syErr" style="color:#B3261E;font-size:13.5px;min-height:18px;margin-bottom:6px"></div>' +
      '<button type="button" id="syEntrar" style="' + BTN + '">Entrar y sincronizar</button><button type="button" id="syOlvide" style="' + BTN2 + '">Olvidé mi contraseña</button>');
    var err = f.querySelector('#syErr'), b = f.querySelector('#syEntrar');
    b.onclick = async function () {
      var em = f.querySelector('#syEmail').value.trim(), pw = f.querySelector('#syPass').value;
      if (!em || !pw) { err.textContent = 'Escribe tu correo y contraseña.'; return; }
      b.disabled = true; b.textContent = 'Entrando…'; err.textContent = '';
      try {
        await cargarLib(); var r = await fb.signInWithEmailAndPassword(auth, em, pw); usuario = r.user;
        put('sync_on', true); put('sync_email', em);
        b.textContent = 'Sincronizando…';
        var A = window.campoAnim; if (A) A.abrir('Sincronizando…', 'Primera sincronización de esta cuenta.');
        try { var res = await sincronizar({ prog: function (p) { b.textContent = 'Sincronizando… ' + p + '%'; if (A) A.pct(p); } }); }
        catch (e2) { if (A) await A.cerrar(0); throw e2; }
        if (A) await A.cerrar();
        f.remove();
        aviso('Listo: ' + res.bajados + ' datos bajados, ' + res.subidos + ' subidos.');
        if (res.bajados) setTimeout(function () { location.reload(); }, 900);
      } catch (e) {
        var c = String(e && (e.code || e.message));
        err.textContent = /invalid-credential|wrong-password|user-not-found|invalid-email/.test(c) ? 'Correo o contraseña incorrectos.' : /too-many/.test(c) ? 'Muchos intentos. Espera unos minutos.' : /network|offline/.test(c) ? 'Sin señal. Intenta cuando tengas internet.' : 'No se pudo entrar: ' + c;
        b.disabled = false; b.textContent = 'Entrar y sincronizar';
      }
    };
    f.querySelector('#syOlvide').onclick = async function () {
      var em = f.querySelector('#syEmail').value.trim(); if (!em) { err.textContent = 'Escribe tu correo arriba.'; return; }
      try { await cargarLib(); await fb.sendPasswordResetEmail(auth, em); err.style.color = '#2E7D32'; err.textContent = 'Te llegó un correo para cambiar la contraseña.'; } catch (e) { err.textContent = 'No se pudo enviar: ' + (e.code || e.message); }
    };
  }
  async function sincAhora() {
    var A = window.campoAnim, extra = typeof window.campoSyncExtra === 'function';
    if (A) A.abrir('Sincronizando…', 'Subiendo y bajando datos entre tus equipos.'); else avisoPct('Sincronizando…', 0);
    try {
      var r = await sincronizar({ prog: function (p) { if (A) A.pct(extra ? Math.round(p * 0.8) : p); else avisoPct('Sincronizando…', p); } });
      if (r.sinSenal) { if (A) await A.cerrar(0); aviso('Sin señal. Se sincroniza cuando vuelva.', 5000); return; }
      // la página puede tener datos grandes aparte (p. ej. reporte diario con su Word y fotos)
      var x = null;
      if (extra) { if (A) { A.texto('Sincronizando…', 'Revisando reportes y fotos…'); A.pct(90); } else avisoPct('Revisando reportes y fotos…', 100); try { x = await window.campoSyncExtra(); } catch (e) { x = { err: e.message || String(e) }; } }
      var b = r.bajados + (x && x.bajados || 0), s = r.subidos + (x && x.subidos || 0), er = [estado.err, x && x.err].filter(Boolean).join(' ');
      if (A) await A.cerrar();
      aviso('Listo: ' + b + ' bajados, ' + s + ' subidos.' + (er ? ' ' + er : ''), er ? 8000 : 5000);
      if (r.bajados && !window.campoSyncNoRecargar) setTimeout(function () { location.reload(); }, 900);
    }
    catch (e) { if (A) await A.cerrar(0); aviso('No se pudo sincronizar: ' + estado.err, 6000); }
  }
  function cuenta() {
    var em = get('sync_email', '');
    var f = hoja('<b style="font-size:18px">Sincronización</b><p style="margin:6px 0 4px;font-size:14px">Cuenta: <b>' + em.replace(/</g, '&lt;') + '</b></p><p style="margin:0 0 12px;color:var(--muted,#55504B);font-size:13.5px">Última sincronización: ' + hace(estado.ult) + (estado.err ? '<br>' + estado.err.replace(/</g, '&lt;') : '') + '</p>' +
      '<button type="button" id="syYa" style="' + BTN + '">Sincronizar ahora</button><button type="button" id="sySalir" style="' + BTN2 + '">Cerrar sesión en este equipo</button>');
    f.querySelector('#syYa').onclick = function () { f.remove(); sincAhora(); };
    f.querySelector('#sySalir').onclick = async function () {
      if (!confirm('¿Cerrar sesión? Tus datos se quedan en este equipo y en la nube, pero dejan de sincronizarse aquí.')) return;
      try { await cargarLib(); await fb.signOut(auth); } catch (e) {}
      put('sync_on', false); usuario = null; f.remove(); aviso('Sesión cerrada en este equipo.');
    };
  }
  // Opción en ☰ → Más
  var MENU = window.pwaMenu || (window.pwaMenu = []);
  MENU.splice(1, 0, { ic: 'nube', t: function () { return get('sync_on', false) ? 'Sincronizado' : 'Sincronizar entre equipos'; }, s: function () { return get('sync_on', false) ? hace(estado.ult) : ''; }, f: function () { get('sync_on', false) ? cuenta() : pantallaEntrar(); } });

  /* Aviso a los otros equipos: un documento chico con la hora del último cambio */
  function miEquipo() { var e = get('sync_eq', ''); if (!e) { e = Math.random().toString(36).slice(2, 10); put('sync_eq', e); } return e; }
  async function avisarOtros() { try { await cargarLib(); if (!usuario) return; var t = Date.now(); await fb.setDoc(fb.doc(db, 'usuarios', usuario.uid, 'estado', 'ultimo'), { t: t, eq: miEquipo() }); put('sync_visto', t); } catch (e) {} }
  var mirando = false;
  async function vigilar() {
    if (mirando || ocupado || !get('sync_on', false) || !navigator.onLine || document.visibilityState === 'hidden') return;
    mirando = true;
    try {
      await cargarLib(); if (!usuario) return;
      var x = null, snap = await fb.getDocs(fb.collection(db, 'usuarios', usuario.uid, 'estado'));
      snap.forEach(function (d) { if (d.id === 'ultimo') x = d.data(); });
      if (!x || !x.t || x.t <= get('sync_visto', 0)) return;
      put('sync_visto', x.t);
      if (x.eq === miEquipo()) return;
      var r = await sincronizar();
      window.dispatchEvent(new CustomEvent('campo-sync', { detail: r }));
      if (r.bajados && !window.campoSyncNoRecargar) recargar();
    } catch (e) {} finally { mirando = false; }
  }
  function editando() { var a = document.activeElement; return !!(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)); }
  function recargar() {
    if (!editando()) { aviso('Llegaron cambios de otro equipo. Actualizando…', 2000); setTimeout(function () { location.reload(); }, 900); return; }
    var v = document.getElementById('syncAviso'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'syncAviso';
    v.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 84px);z-index:10001;max-width:520px;margin:0 auto;background:#1C1A18;color:#F2EFEC;border-left:4px solid #ED6631;border-radius:10px;padding:10px 12px;font:14px Roboto,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center');
    v.innerHTML = '<span style="flex:1">Llegaron cambios de otro equipo.</span><button type="button" style="border:0;border-radius:8px;padding:8px 12px;font:700 14px Roboto,Arial,sans-serif;background:#ED6631;color:#000">Ver cambios</button>';
    v.querySelector('button').onclick = function () { location.reload(); };
    document.body.appendChild(v);
  }

  // acceso directo a Firestore para datos grandes (p. ej. avances del reporte diario con su Word y fotos)
  async function nube() { if (!get('sync_on', false) || !navigator.onLine) return null; await cargarLib(); return usuario ? { fb: fb, db: db, uid: usuario.uid } : null; }
  window.campoSync = { sincronizar: sincronizar, marcarCambios: marcarCambios, nube: nube, avisarOtros: avisarOtros, vigilar: vigilar, _juntar: juntar };

  /* ---------- automático ---------- */
  if (!get('sync_on', false)) return;
  // al abrir: bajar y subir; si llegó algo nuevo, recargar una vez para mostrarlo
  setTimeout(function () {
    sincronizar().then(function (r) {
      window.dispatchEvent(new CustomEvent('campo-sync', { detail: r }));
      if (r.bajados && !window.campoSyncNoRecargar && !sessionStorage.getItem('syncRecargo')) { sessionStorage.setItem('syncRecargo', '1'); aviso('Llegaron datos de otro equipo. Actualizando…', 2000); setTimeout(function () { location.reload(); }, 800); }
      else sessionStorage.removeItem('syncRecargo');
    }).catch(function () {});
  }, 600);
  // mientras trabajas: subir lo que cambió (sin tocar el botón)
  setInterval(function () { if (marcarCambios()) sincronizar({ soloSubir: true }).catch(function () {}); }, 10000);
  // y revisar si otro equipo cambió algo
  setInterval(vigilar, 15000); setTimeout(vigilar, 5000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { if (marcarCambios()) sincronizar({ soloSubir: true }).catch(function () {}); }
    else setTimeout(vigilar, 500);
  });
  window.addEventListener('online', function () { if (marcarCambios()) sincronizar({ soloSubir: true }).catch(function () {}); });
})();
