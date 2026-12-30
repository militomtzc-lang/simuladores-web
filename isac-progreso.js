/* ISAC GAMES · progreso compartido: "jugado hoy" (hub) y racha global (Supabase, tabla isac_racha).
   hub.yml lo publica en la raíz del sitio. Cada juego lo carga en su <head> con
   <script src="../isac-progreso.js"></script> (lo inserta JuegosISAC/patch_progreso.py) y el hub con
   <script src="isac-progreso.js"></script>. Todo vive en el mismo origen, así que comparten localStorage.

   Cómo sabe que terminaste el reto de HOY sin tocar la lógica de cada juego: escucha cada vez que el juego
   guarda su partida en localStorage; si la clave es del día vigente (CDMX) y el juego ya terminó (gane o
   pierda), anota {juego: puntos} en isac_progreso_v1 y avisa una vez al día a isac_racha. El modo archivo
   (días pasados) no cuenta. Si algo falla, nunca rompe el juego (todo va en try/catch). */
(function () {
  if (window.ISAC_PROGRESO) return;
  var ROOT = '';
  try { ROOT = ((document.currentScript && document.currentScript.src) || '').replace(/isac-progreso\.js.*$/, ''); } catch (e) {}
  var SB_URL = 'https://jssdaxtpmonhilbyugsw.supabase.co';
  var SB_KEY = 'sb_publishable_jqW3J8NzJH7rEGRht4L49Q_V9oTDcRo';
  var KEY = 'isac_progreso_v1';
  var store = window.localStorage;
  var rawGet = Storage.prototype.getItem, rawSet = Storage.prototype.setItem;

  /* Arreglo (2026-11-26): Missing XI creaba ids "dev_xxxxxxxxx" y game_scores.device_id es uuid, así que esos
     scores fallaban (400). Antes de que cargue el juego, un id que no sea UUID se cambia por uno nuevo. */
  try {
    var viejo = rawGet.call(store, 'isac_device_id');
    if (viejo && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(viejo)) {
      store.removeItem('isac_device_id');
      deviceId();
    }
  } catch (e) {}

  function hoy() { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' }); }
  function leer() { try { return JSON.parse(rawGet.call(store, KEY) || '{}') || {}; } catch (e) { return {}; } }
  function escribir(p) {
    try {
      var dias = Object.keys(p).sort();
      while (dias.length > 60) delete p[dias.shift()];
      rawSet.call(store, KEY, JSON.stringify(p));
    } catch (e) { /* sin espacio o bloqueado: no pasa nada */ }
  }
  function deviceId() {
    var id = rawGet.call(store, 'isac_device_id');
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); });
      try { rawSet.call(store, 'isac_device_id', id); } catch (e) {}
    }
    return id;
  }
  function hoyDe(d) { try { return typeof puzzle !== 'undefined' && puzzle && puzzle.date === d; } catch (e) { return false; } }

  /* [prefijo de la clave del juego, id del juego, f(valor guardado, fecha) -> puntos si terminó, o null].
     Las que leen variables del juego (isGameOver, calcScore...) solo funcionan dentro del juego; el hub usa
     las que leen el valor guardado y, para lo demás, lo que ya quedó anotado en isac_progreso_v1. */
  var DET = [
    ['isac_weddle_v2_', 'franchise-guesser', function (v, d) { return hoyDe(d) && isGameOver() ? (isSolved() ? Math.max(100, (9 - guesses.length) * 100) : 0) : null; }],
    ['isac_prev_', 'isactrivia', function (v) { return v && v.answered && Object.keys(v.answered).length >= 12 ? Object.keys(v.answered).reduce(function (a, k) { return a + (v.answered[k].earned || 0); }, 0) : null; }],
    ['isac_strands_v1_', 'strands', function (v, d) { return hoyDe(d) && isSolved() ? calcFinalScore() : null; }],
    ['isac_connections_v1_', 'connections', function (v, d) { return hoyDe(d) && isGameOver() ? calcScore() : null; }],
    ['isac_missing_xi_v1_', 'missing-xi', function (v) { return v && v.finished ? (v.score || 0) : null; }],
    ['isac_krillion_v1_', 'krillion', function (v, d) { return hoyDe(d) && isDone() ? calcScore() : null; }],
    ['isac_adivina_v1_', 'adivina', function (v, d) { return v && v.done ? (v.won ? (hoyDe(d) ? dailyScore() : (v.score || 0)) : 0) : null; }],
    ['isac_grid_v1_', 'grid', function (v) { return v && v.done ? (v.score || 0) : null; }],
    ['isac_higher_lower_v1_', 'higher-lower', function (v) { return v && v.done ? (v.score || 0) : null; }],
    ['isac_score_guesser_v1_', 'score-guesser', function (v) { return v && v.done ? (v.score || 0) : null; }],
    ['isac_messi_v1_', 'messi', function (v) { return v && v.done ? (v.score || 0) : null; }]
  ];

  function detectar(key, raw) {
    for (var i = 0; i < DET.length; i++) {
      var pre = DET[i][0];
      if (key.indexOf(pre) !== 0) continue;
      var d = key.slice(pre.length);
      if (d !== hoy()) return null;
      var v = null;
      try { v = JSON.parse(raw); } catch (e) {}
      var pts = null;
      try { pts = DET[i][2](v, d); } catch (e) { pts = null; }
      if (pts === null || pts === undefined || isNaN(pts)) return null;
      return { juego: DET[i][1], fecha: d, pts: Math.round(+pts) };
    }
    return null;
  }

  function anotar(r) {
    var p = leer();
    var dia = p[r.fecha] || (p[r.fecha] = {});
    var antes = dia[r.juego];
    if (!antes || antes.pts !== r.pts) {
      dia[r.juego] = { pts: r.pts, t: Date.now() };
      escribir(p);
    }
    if (!antes) try { window.dispatchEvent(new CustomEvent('isac-fin', { detail: r })); } catch (e) {}   // lo oye isac-entrada.js
    avisarRacha(r.juego);
    try { trackJuego('fin', r.juego, r.fecha, r.pts); } catch (e) {}
  }

  var enviando = false;
  function avisarRacha(juego) {
    var d = hoy(), p = leer(), dia = p[d];
    if (!dia || dia._racha || enviando) return;
    if (!navigator.onLine && navigator.onLine !== undefined) return;
    enviando = true;
    var nick = (rawGet.call(store, 'isac_player_nickname') || '').slice(0, 40) || null;
    fetch(SB_URL + '/rest/v1/isac_racha', {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ device_id: deviceId(), fecha: d, nickname: nick, juego: juego || null })
    }).then(function (res) {
      if (res.ok || res.status === 409) { var q = leer(); (q[d] = q[d] || {})._racha = true; escribir(q); }
    }).catch(function () {}).then(function () { enviando = false; });
  }

  /* 1) escuchar los guardados del juego */
  Storage.prototype.setItem = function (k, val) {
    /* con cuenta, el apodo siempre es el de la cuenta (el servidor también lo fuerza) */
    if (this === store && k === 'isac_player_nickname') { var nc = nickCuenta(); if (nc) val = nc; }
    var out = rawSet.call(this, k, val);
    if (this === store && typeof k === 'string' && k.indexOf('isac_') === 0 && k !== KEY) {
      setTimeout(function () { try { trackGuardado(k); } catch (e) {} var r = detectar(k, String(val)); if (r) anotar(r); }, 0);
    }
    return out;
  };

  /* 2) al abrir: revisar partidas de hoy ya terminadas (por si se jugaron antes de este script) y reintentar
        el aviso de racha si quedó pendiente (sin internet, etc.) */
  function revisar() {
    var d = hoy();
    for (var i = 0; i < DET.length; i++) {
      var k = DET[i][0] + d, raw = rawGet.call(store, k);
      if (raw) { var r = detectar(k, raw); if (r) anotar(r); }
    }
    var dia = leer()[d];
    if (dia && !dia._racha && Object.keys(dia).some(function (j) { return j.charAt(0) !== '_'; })) avisarRacha();
  }
  if (document.readyState === 'complete') setTimeout(revisar, 1500);
  else window.addEventListener('load', function () { setTimeout(revisar, 1500); });

  /* 3) para el hub */
  function jugadoHoy() {
    var d = hoy(), dia = leer()[d] || {}, out = {};
    Object.keys(dia).forEach(function (j) { if (j.charAt(0) !== '_') out[j] = dia[j].pts; });
    for (var i = 0; i < DET.length; i++) {  // respaldo: partidas de hoy que el hub puede leer directo
      if (out[DET[i][1]] !== undefined) continue;
      var raw = rawGet.call(store, DET[i][0] + d);
      if (raw) { var r = detectar(DET[i][0] + d, raw); if (r) out[r.juego] = r.pts; }
    }
    return out;
  }
  function rachaLocal() {
    var p = leer(), n = 0, dt = new Date(hoy() + 'T12:00:00Z');
    var tiene = function (s) { var x = p[s]; return x && Object.keys(x).some(function (j) { return j.charAt(0) !== '_'; }); };
    var s = dt.toISOString().slice(0, 10);
    if (!tiene(s)) { dt.setUTCDate(dt.getUTCDate() - 1); s = dt.toISOString().slice(0, 10); }
    while (tiene(s)) { n++; dt.setUTCDate(dt.getUTCDate() - 1); s = dt.toISOString().slice(0, 10); }
    return n;
  }
  function ranking(limit) {
    return fetch(SB_URL + '/rest/v1/rpc/isac_racha_ranking', {
      method: 'POST', cache: 'no-store',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_device: rawGet.call(store, 'isac_device_id'), p_limit: limit || 10 })
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  /* 4) sticker del ISACBOT del deporte del reto (Missing XI, ISAC-Grid y Connections; Krillion lo trae su skin;
        Adivina no, porque el deporte sería una pista). Se actualiza si el jugador cambia de día en el archivo. */
  var STICKER = { nfl: 'americano1', mlb: 'beis', nba: 'basket', nhl: 'hockey', fut: 'fut1', 'fútbol': 'fut1', futbol: 'fut1' };
  function deporteDelReto() {
    try {
      if (typeof puzzle === 'undefined' || !puzzle) return null;
      var path = location.pathname;
      if (/missing-?xi/.test(path)) return String(puzzle.sport || '').toLowerCase();
      if (/grid/.test(path)) return puzzle.league || null;
      if (/higher-lower|score-guesser/.test(path)) return puzzle.sport || null;   // juegos nuevos (2026-12-03)
      if (/franchise/.test(path)) return (puzzle.mode && puzzle.mode !== 'multi') ? puzzle.mode : null;   // fase 3: deporte del día
      if (/connections/.test(path)) {
        var t = puzzle.theme || '';
        return /\bMLB\b/.test(t) ? 'mlb' : /\bNFL\b/.test(t) ? 'nfl' : /\bNBA\b/.test(t) ? 'nba' : /f[uú]tbol/i.test(t) ? 'fut' : null;
      }
    } catch (e) {}
    return null;
  }
  function stickerDeporte() {
    try {
      var h1 = document.querySelector('h1');
      if (!h1) return;
      var file = STICKER[deporteDelReto()], img = document.getElementById('isac-sport-sticker');
      if (!file) { if (img) img.remove(); return; }
      if (!img) {
        img = document.createElement('img');
        img.id = 'isac-sport-sticker'; img.alt = ''; img.hidden = true;
        img.style.cssText = 'height:52px;width:auto;vertical-align:middle;margin-left:10px;';
        img.onload = function () { img.hidden = false; };
        img.onerror = function () { img.hidden = true; };
        h1.appendChild(img);
      }
      var src = '../assets/ISACLOGOS/' + file + '.webp';
      if (img.getAttribute('src') !== src) img.src = src;
    } catch (e) {}
  }
  setInterval(stickerDeporte, 1500);

  /*isac-track:inicio*/
  /* Analítica anónima (tabla site_events de Supabase; solo INSERT para anon, lectura solo con clave vía
     isac_analitica). Se manda: id aleatorio del navegador (isac_device_id), apodo si ya lo diste en un ranking,
     página/juego, deporte, tipo (visita | inicio | fin), fecha del reto, puntos y si es celular. Nada de IP,
     correos ni datos personales. Respeta "Do Not Track"/GPC. Si Supabase falla, no pasa nada. */
  var TRACK_KEY = 'isac_track_v1';
  var JUEGOS = ['franchise-guesser', 'isactrivia', 'strands', 'connections', 'missing-xi', 'krillion', 'adivina', 'grid', 'higher-lower', 'score-guesser', 'messi'];
  function trackOff() {
    try { return navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true; } catch (e) { return true; }
  }
  function paginaActual() {
    var segs = location.pathname.split('/').filter(Boolean);
    for (var i = segs.length - 1; i >= 0; i--) if (JUEGOS.indexOf(segs[i]) >= 0) return segs[i];
    var f = segs.length ? segs[segs.length - 1] : '';
    if (f === 'rotacion.html') return 'rotacion';
    if (!f || f === 'index.html' || f === 'simuladores-web') return 'hub';
    return null;   // analitica.html, estado.html y otras: no se registran
  }
  function esMovil() {
    try { return !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || window.innerWidth < 768; } catch (e) { return null; }
  }
  function normDeporte(s) {
    s = String(s || '').toLowerCase();
    if (/^(f[uú]tbol|futbol|soccer|fut)$/.test(s)) return 'fut';
    return ['mlb', 'nfl', 'nba', 'nhl', 'fut', 'multi', 'f1', 'tenis'].indexOf(s) >= 0 ? s : null;
  }
  var statusPromesa = null;
  function deporteDe(juego, fecha) {
    if (juego === 'messi') return Promise.resolve('fut');   // siempre es de fútbol y no está en status.json
    var local = null;
    try { if (paginaActual() === juego) local = normDeporte(deporteDelReto()); } catch (e) {}
    if (local) return Promise.resolve(local);
    if (!statusPromesa) {
      statusPromesa = fetch(ROOT + 'estado/status.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    }
    return statusPromesa.then(function (st) {
      var g = st && (st.games || []).filter(function (x) { return x.id === juego; })[0];
      return g ? normDeporte((g.sports && g.sports[fecha]) || (st.today === fecha ? g.sport : null)) : null;
    }).catch(function () { return null; });
  }
  function enviar(ev) {
    if (trackOff()) return;
    try {
      ev.visitor_id = deviceId();
      ev.nickname = (rawGet.call(store, 'isac_player_nickname') || '').slice(0, 40) || null;
      ev.movil = esMovil();
      fetch(SB_URL + '/rest/v1/site_events', {
        method: 'POST', keepalive: true,
        headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(ev)
      }).catch(function () {});
    } catch (e) {}
  }
  function marcado(id) {
    try {
      var m = JSON.parse(rawGet.call(store, TRACK_KEY) || '{}') || {};
      if (m[id]) return true;
      m[id] = 1;
      var ks = Object.keys(m);
      while (ks.length > 400) delete m[ks.shift()];
      rawSet.call(store, TRACK_KEY, JSON.stringify(m));
    } catch (e) {}
    return false;
  }
  /* inicio y fin se mandan una sola vez por juego y fecha de reto */
  function trackJuego(tipo, juego, fecha, pts) {
    if (trackOff() || !juego || !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return;
    if (marcado(tipo.charAt(0) + '|' + juego + '|' + fecha)) return;
    deporteDe(juego, fecha).then(function (sport) {
      enviar({ page: juego, sport: sport, tipo: tipo, fecha_reto: fecha, pts: tipo === 'fin' ? pts : null });
    });
  }
  function trackGuardado(k) {
    for (var i = 0; i < DET.length; i++) {
      if (k.indexOf(DET[i][0]) === 0) { trackJuego('inicio', DET[i][1], k.slice(DET[i][0].length)); return; }
    }
  }
  (function visita() {
    try {
      var pg = paginaActual();
      if (!pg || trackOff()) return;
      var sk = 'isac_visita_' + pg;
      if (window.sessionStorage && sessionStorage.getItem(sk)) return;   // una visita por página y sesión
      try { sessionStorage.setItem(sk, '1'); } catch (e) {}
      enviar({ page: pg, sport: null, tipo: 'visita', fecha_reto: null, pts: null });
    } catch (e) {}
  })();
  /*isac-track:fin*/

  /*isac-movil:inicio*/
  /* Ajustes para celular (<= 600 px) comunes a los 8 juegos, sin tocar su HTML: botones y selector de archivo de
     al menos 44 px (tamaño mínimo cómodo para el dedo), letra de 16 px en selects/inputs (iPhone no hace zoom),
     tablero de ISACtrivia sin desbordarse, títulos gigantes reducidos y el input visible sobre el teclado. */
  (function movil() {
    try {
      if (document.getElementById('isac-movil-css')) return;
      var css = '@media (max-width: 600px) {' +
        'html, body { overflow-x: clip; }' +
        '.back-link, .isac-home { min-height: 44px; display: inline-flex !important; align-items: center; }' +
        'select { font-size: 16px !important; min-height: 44px; }' +
        'input[type=text], input[type=search], input:not([type]), textarea { font-size: 16px !important; }' +
        '.title-row, .game-header > div { min-width: 0; }' +
        'button.chip, .btn-sec, .btn-hint { min-height: 44px; }' +
        (paginaActual() === 'isactrivia' ?   // tablero de 3 categorías que se salía de la pantalla
          '.board-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: .5rem !important; }' +
          '.category-col { min-width: 0; gap: .5rem !important; }' +
          '.category-header { font-size: .68rem !important; padding: .6rem .3rem !important; letter-spacing: .02em !important; overflow-wrap: anywhere; }' +
          '.clue-cell { font-size: 1.6rem !important; padding: 1rem .3rem !important; }' : '') +
        '}';
      var st = document.createElement('style');
      st.id = 'isac-movil-css';
      st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
      var esJuego = JUEGOS.indexOf(paginaActual()) >= 0;
      function titulo() {
        if (!esJuego || window.innerWidth > 600) return;
        var h1 = document.querySelector('h1');
        if (h1 && !h1.dataset.isacMovil && parseFloat(getComputedStyle(h1).fontSize) > 38) {
          h1.dataset.isacMovil = '1';
          h1.style.fontSize = 'min(9vw, 2.4rem)';
          h1.style.overflowWrap = 'anywhere';
        }
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', titulo); else titulo();
      window.addEventListener('load', titulo);
      /* el teclado del celular tapa el input: lo centra en lo visible (Krillion ya acomoda su pantalla solo) */
      if (esJuego && paginaActual() !== 'krillion') {
        document.addEventListener('focusin', function (ev) {
          var t = ev.target;
          if (window.innerWidth > 600 || !t || !/^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
          setTimeout(function () { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }, 350);
        });
      }
    } catch (e) {}
  })();
  /*isac-movil:fin*/

  /*isac-cuenta:inicio*/
  /* Cuenta opcional con correo (Supabase Auth, enlace o código por correo, sin contraseña). La pantalla de
     entrar/registrarse y el perfil viven en perfil.html; aquí solo lo que necesitan TODAS las páginas:
     - la sesión (isac_sesion_v1 en localStorage) y su renovación (el token dura 1 h);
     - con sesión, los guardados de score/racha/analítica llevan el token (JWT = credencial firmada que dice
       quién eres) para que el servidor los ligue a tu cuenta; el servidor pone tu apodo de cuenta;
     - el secreto del dispositivo (prueba de que este navegador es dueño de su isac_device_id, que es público
       en los rankings) se registra una vez para que nadie más pueda ligar este dispositivo a su cuenta;
     - aviso en los juegos si tu apodo guardado es de una cuenta registrada y aquí no has entrado.
     El correo no se guarda aquí fuera de la sesión ni se manda a otro sitio que no sea Supabase. */
  var SES_KEY = 'isac_sesion_v1';
  function leerSesion() { try { return JSON.parse(rawGet.call(store, SES_KEY) || 'null'); } catch (e) { return null; } }
  function guardarSesion(s) {
    try {
      if (!s) { store.removeItem(SES_KEY); return; }
      rawSet.call(store, SES_KEY, JSON.stringify(s));
      if (s.nickname) rawSet.call(store, 'isac_player_nickname', s.nickname);
    } catch (e) {}
  }
  function nickCuenta() { var s = leerSesion(); return s && s.access_token && s.nickname ? s.nickname : null; }
  var renovando = null;
  /* sesión vigente (renueva si le falta menos de 1 min); null si no hay o ya no sirve */
  function sesion() {
    var s = leerSesion();
    if (!s || !s.access_token || !s.refresh_token) return Promise.resolve(null);
    if ((s.expires_at || 0) - 60 > Date.now() / 1000) return Promise.resolve(s);
    if (renovando) return renovando;
    renovando = fetchOriginal.call(window, SB_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', cache: 'no-store',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) {
        if (r.ok && j && j.access_token) {
          var n = leerSesion() || {};
          n.access_token = j.access_token; n.refresh_token = j.refresh_token;
          n.expires_at = j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600);
          guardarSesion(n);
          return n;
        }
        if (r.status >= 400 && r.status < 500) guardarSesion(null);   // sesión revocada o cuenta borrada
        return null;
      });
    }).catch(function () { return null; }).then(function (x) { renovando = null; return x; });
    return renovando;
  }
  function secretoDispositivo() {
    var s = rawGet.call(store, 'isac_device_secret');
    if (!s || s.length < 32) {
      var a = new Uint8Array(24);
      try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.random() * 256 | 0; }
      s = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      try { rawSet.call(store, 'isac_device_secret', s); } catch (e) {}
    }
    return s;
  }
  function rpc(nombre, body, conSesion) {
    var go = function (s) {
      var h = { apikey: SB_KEY, 'Content-Type': 'application/json' };
      if (s) h.Authorization = 'Bearer ' + s.access_token;
      return fetchOriginal.call(window, SB_URL + '/rest/v1/rpc/' + nombre, { method: 'POST', cache: 'no-store', headers: h, body: JSON.stringify(body || {}) })
        .then(function (r) {
          return r.json().catch(function () { return null; }).then(function (j) {
            if (!r.ok) { var e = new Error((j && (j.message || j.msg)) || ('HTTP ' + r.status)); e.status = r.status; e.code = j && j.code; e.detail = j && j.detail; throw e; }
            return j;
          });
        });
    };
    return conSesion ? sesion().then(go) : go(null);
  }
  /* con sesión, los POST a estas tablas llevan el JWT (si no hay sesión válida, salen como antes) */
  var TABLAS_CUENTA = /\/rest\/v1\/(game_scores|isac_racha|site_events)(\?|$)/;
  var fetchOriginal = window.fetch;
  if (fetchOriginal && fetchOriginal._isacOriginal) fetchOriginal = fetchOriginal._isacOriginal;
  if (fetchOriginal) {
    var envuelto = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : '';
        var metodo = String((init && init.method) || 'GET').toUpperCase();
        if (url && metodo === 'POST' && url.indexOf(SB_URL + '/rest/v1/') === 0 && TABLAS_CUENTA.test(url) && leerSesion()) {
          return sesion().then(function (s) {
            if (!s) return fetchOriginal.call(window, input, init);
            var h = {}, orig = (init && init.headers) || {};
            if (typeof Headers !== 'undefined' && orig instanceof Headers) orig.forEach(function (v, k) { h[k] = v; });
            else Object.keys(orig).forEach(function (k) { h[k] = orig[k]; });
            Object.keys(h).forEach(function (k) { if (k.toLowerCase() === 'authorization') delete h[k]; });
            h.Authorization = 'Bearer ' + s.access_token;
            var ini = {}; Object.keys(init || {}).forEach(function (k) { ini[k] = init[k]; });
            ini.headers = h;
            return fetchOriginal.call(window, input, ini);
          });
        }
      } catch (e) {}
      return fetchOriginal.apply(window, arguments);
    };
    envuelto._isacOriginal = fetchOriginal;
    window.fetch = envuelto;
  }
  /* registra el secreto de este dispositivo (una vez; si falla se reintenta en la siguiente visita) */
  (function initSecreto() {
    try {
      var id = deviceId();
      if (rawGet.call(store, 'isac_device_secret_ok') === id) return;
      setTimeout(function () {
        rpc('isac_dispositivo_init', { p_device: id, p_secreto: secretoDispositivo() }).then(function (ok) {
          if (ok === true) try { rawSet.call(store, 'isac_device_secret_ok', id); } catch (e) {}
        }).catch(function () {});
      }, 2500);
    } catch (e) {}
  })();
  /* al abrir: con sesión, el apodo de la cuenta; sin sesión, avisa en los juegos si el apodo guardado es de una cuenta */
  (function apodo() {
    try {
      var nc = nickCuenta();
      if (nc) { if (rawGet.call(store, 'isac_player_nickname') !== nc) rawSet.call(store, 'isac_player_nickname', nc); return; }
      var nick = (rawGet.call(store, 'isac_player_nickname') || '').trim();
      if (!nick || JUEGOS.indexOf(paginaActual()) < 0) return;
      var ck = 'isac_apodo_reservado:' + nick.toLowerCase(), memo = null;
      try { memo = sessionStorage.getItem(ck); } catch (e) {}
      var avisar = function () {
        var pinta = function () {
          if (document.getElementById('isac-aviso-apodo') || !document.body) return;
          var d = document.createElement('div');
          d.id = 'isac-aviso-apodo'; d.setAttribute('role', 'status');
          d.style.cssText = 'position:sticky;top:0;z-index:9999;background:#fff7ed;color:#7c2d12;border-bottom:2px solid #fdba74;' +
            'padding:8px 12px;font:600 14px/1.35 Sora,system-ui,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap;';
          var t = document.createElement('span'); t.style.cssText = 'flex:1;min-width:200px;';
          t.textContent = 'El apodo «' + nick + '» es de una cuenta registrada: para guardar tu score con él, entra con tu correo. Si no es tuyo, usa otro apodo.';
          var a = document.createElement('a'); a.href = ROOT + 'perfil.html'; a.textContent = 'Entrar';
          a.style.cssText = 'background:#00593f;color:#fff;border-radius:999px;padding:0 16px;min-height:44px;display:inline-flex;align-items:center;text-decoration:none;';
          var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Cerrar aviso');
          x.style.cssText = 'background:none;border:0;color:inherit;font-size:18px;min-width:44px;min-height:44px;cursor:pointer;';
          x.onclick = function () { d.remove(); };
          d.appendChild(t); d.appendChild(a); d.appendChild(x);
          document.body.insertBefore(d, document.body.firstChild);
        };
        if (document.body) pinta(); else document.addEventListener('DOMContentLoaded', pinta);
      };
      if (memo === '1') return avisar();
      if (memo === '0') return;
      rpc('isac_apodo_reservado', { p_nickname: nick }).then(function (res) {
        try { sessionStorage.setItem(ck, res ? '1' : '0'); } catch (e) {}
        if (res) avisar();
      }).catch(function () {});
    } catch (e) {}
  })();
  var cuenta = { sesion: sesion, leerSesion: leerSesion, guardarSesion: guardarSesion, rpc: rpc, deviceId: deviceId,
    secreto: secretoDispositivo, fetch: function (u, o) { return fetchOriginal.call(window, u, o); }, SB_URL: SB_URL, SB_KEY: SB_KEY, ROOT: ROOT };
  /*isac-cuenta:fin*/

  /*isac-practica:inicio*/
  /* PRÁCTICA EN EL ARCHIVO (v2026-12-05b). Un día pasado que ya jugaste muestra su resultado guardado; con
     «Jugar de nuevo (práctica)» se juega otra vez desde cero, en cualquier juego, en web y en el celular:
     - La partida guardada original NO se toca: mientras dura la práctica, las claves del juego de ESE día
       (isac_<juego>_..._AAAA-MM-DD) se leen y escriben como «practica|<clave>» (otra clave del mismo navegador).
     - Nunca suma: los POST a game_scores se contestan aquí sin enviarse, y el progreso/racha solo cuenta HOY.
     - Solo días pasados (nunca hoy). La marca vive en sessionStorage por página y fecha; al cambiar de día se apaga. */
  var PR_KEY = 'isac_practica_sesion', PR_PRE = 'practica|';
  function prLeer() { try { return JSON.parse(sessionStorage.getItem(PR_KEY) || 'null'); } catch (e) { return null; } }
  function prActiva(d) { var p = prLeer(); return p && p.path === location.pathname && (!d || p.date === d) && p.date !== hoy() ? p : null; }
  function prRedir(st, k) {
    if (st !== store || typeof k !== 'string' || k.indexOf('isac_') !== 0) return k;
    var m = k.match(/_(\d{4}-\d{2}-\d{2})$/);
    return m && prActiva(m[1]) ? PR_PRE + k : k;
  }
  (function () {
    var g = Storage.prototype.getItem, w = Storage.prototype.setItem, r = Storage.prototype.removeItem;
    Storage.prototype.getItem = function (k) { return g.call(this, prRedir(this, k)); };
    Storage.prototype.setItem = function (k, v) { return w.call(this, prRedir(this, k), v); };
    Storage.prototype.removeItem = function (k) { return r.call(this, prRedir(this, k)); };
    var f = window.fetch;
    if (f) window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var metodo = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (prActiva() && metodo === 'POST' && /\/rest\/v1\/game_scores/.test(url)) return Promise.resolve(new Response('[]', { status: 201, headers: { 'Content-Type': 'application/json' } }));
      } catch (e) {}
      return f.apply(window, arguments);
    };
  })();
  function prSelect() { return document.getElementById('date-select') || document.getElementById('dateSel'); }
  /* ¿se puede practicar? día pasado con partida guardada (o ya en práctica, para reiniciarla) */
  function prPuede() {
    var s = prSelect(), d = s && s.value;
    if (!d || d >= hoy()) return false;
    if (prActiva(d)) return true;
    for (var i = 0; i < store.length; i++) { var k = store.key(i); if (k && k.indexOf('isac_') === 0 && /_\d{4}-\d{2}-\d{2}$/.test(k) && k.slice(-10) === d && k.indexOf('isac_progreso') !== 0) return true; }
    return false;
  }
  function prEmpezar() {
    var s = prSelect(), d = s && s.value;
    if (!d || d >= hoy()) return;
    var borrar = [];
    for (var i = 0; i < store.length; i++) { var k = store.key(i); if (k && k.indexOf(PR_PRE) === 0 && k.slice(-10) === d) borrar.push(k); }
    borrar.forEach(function (k) { try { store.removeItem(k); } catch (e) {} });
    try { sessionStorage.setItem(PR_KEY, JSON.stringify({ path: location.pathname, date: d })); } catch (e) {}
    s.dispatchEvent(new Event('change', { bubbles: true }));
  }
  /* al cambiar a otro día se apaga la práctica (antes de que el juego cargue ese día) */
  document.addEventListener('change', function (e) {
    var s = prSelect(), p = prLeer();
    if (p && e.target === s && s.value !== p.date) try { sessionStorage.removeItem(PR_KEY); } catch (x) {}
  }, true);
  /* web (sin la capa del celular): botón junto al selector de fecha */
  function prBoton() {
    try {
      var s = prSelect(); if (!s || !document.body) return;
      var b = document.getElementById('isac-practica');
      var ver = prPuede() && !document.body.classList.contains('ia-on');
      if (!b) {
        if (!ver) return;
        b = document.createElement('button'); b.type = 'button'; b.id = 'isac-practica';
        b.style.cssText = 'margin:6px 0 0 8px;padding:7px 12px;border-radius:999px;border:1px solid #a7f3d0;background:#ecfdf5;color:#00593f;font:700 13px Sora,system-ui,sans-serif;cursor:pointer;min-height:36px;';
        b.onclick = prEmpezar;
        s.insertAdjacentElement('afterend', b);
      }
      var txt = prActiva(s.value) ? '↻ Reiniciar práctica (no suma)' : '↻ Jugar de nuevo (práctica, no suma)';
      if (b.textContent !== txt) b.textContent = txt;
      b.style.display = ver ? '' : 'none';
    } catch (e) {}
  }
  setInterval(prBoton, 1000);
  var practica = { puede: prPuede, empezar: prEmpezar, activa: function () { var s = prSelect(); return !!(s && prActiva(s.value)); } };
  /*isac-practica:fin*/

  /*isac-app:inicio*/
  /* App en el celular (plan aprobado 2026-12-02, etapas 0 y 1; detalle en JuegosISAC/HANDOFF_hub.md).
     - SELLO: VERSION se ve en el pie del hub y en el menú ⋯ de los juegos. Cada cambio de la capa la sube
       (vAAAA-MM-DD + letra) para que en el iPhone se sepa si ya llegó la versión nueva.
     - Zoom bloqueado en aparatos táctiles: maximum-scale=1 en el viewport, touch-action: manipulation (sin
       zoom por doble toque), se cancela gesturestart (pellizco en iPhone) y letra de 16 px en campos (iPhone
       hace zoom al enfocar un campo con letra menor). En escritorio no cambia nada.
     - Transición hub <-> juego con View Transitions (animación nativa del navegador; si no la soporta, igual que antes).
     - En pantallas de 600 px o menos carga isac-app.js (barra fija, dock, menú ⋯ y tarjeta de resultado) y el
       adaptador del juego en isac-app/<juego>.js. Con ?app=0 en la dirección se ve el juego sin la capa.
     - En el hub (≤ 600 px) carga isac-app-hub.js: la app con pestañas Hoy · Semana · Ranking · Perfil (etapa 2).
     Reglas, puntajes y partidas guardadas NO cambian: la capa solo reacomoda. */
  var VERSION = 'v2027-01-01f';
  var APP_JUEGOS = ['krillion', 'connections', 'grid', 'missing-xi', 'franchise-guesser', 'strands', 'isactrivia', 'adivina', 'higher-lower', 'score-guesser'];   // juegos con adaptador (etapa 1; grid desde v2026-12-02e; missing-xi y franchise-guesser desde v2026-12-02f; strands desde v2026-12-03a; isactrivia desde v2026-12-03b; adivina desde v2026-12-03d; higher-lower y score-guesser desde v2026-12-03e)
  function tactil() {
    try { return !!(window.matchMedia && matchMedia('(pointer: coarse)').matches); } catch (e) { return false; }
  }
  function cuandoListo(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function estilo(id, css) {
    if (document.getElementById(id)) return;
    var st = document.createElement('style'); st.id = id; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }
  (function zoom() {
    try {
      if (!tactil()) return;
      estilo('isac-zoom-css', 'html { touch-action: manipulation; }' +
        'input:not([type=checkbox]):not([type=radio]):not([type=range]), select, textarea { font-size: 16px !important; }');
      var ajusta = function () {
        var m = document.querySelector('meta[name=viewport]');
        if (!m) { m = document.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1'; (document.head || document.documentElement).appendChild(m); }
        if (!/maximum-scale/.test(m.content)) m.content = m.content + ', maximum-scale=1';
      };
      ajusta(); cuandoListo(ajusta);   // el meta de los juegos viene DESPUÉS de este script
      var no = function (e) { e.preventDefault(); };
      document.addEventListener('gesturestart', no, { passive: false });
      document.addEventListener('gesturechange', no, { passive: false });
      document.addEventListener('touchmove', function (e) { if (e.scale !== undefined && e.scale !== 1) e.preventDefault(); }, { passive: false });
    } catch (e) {}
  })();
  (function transicion() {
    try {
      estilo('isac-vt-css', '@media (max-width: 600px) { @view-transition { navigation: auto; }' +
        '::view-transition-old(root) { animation: 160ms ease-in both isac-vt-sale; }' +
        '::view-transition-new(root) { animation: 240ms ease-out both isac-vt-entra; } }' +
        '@keyframes isac-vt-sale { to { opacity: 0; } }' +
        '@keyframes isac-vt-entra { from { opacity: 0; transform: translateY(12px); } }' +
        '@media (prefers-reduced-motion: reduce) { ::view-transition-old(root), ::view-transition-new(root) { animation: none; } }');
    } catch (e) {}
  })();
  (function sello() {
    try {
      var pg = paginaActual();
      if (pg !== 'hub' && pg !== 'rotacion') return;
      cuandoListo(function () {
        var f = document.querySelector('footer');
        if (!f || document.getElementById('isac-sello')) return;
        var s = document.createElement('span');
        s.id = 'isac-sello'; s.textContent = 'ISAC GAMES ' + VERSION;
        s.style.cssText = 'font-size:.7rem;color:#64748b;letter-spacing:.04em;padding:6px 0;';
        f.appendChild(s);
        /* App instalada (PWA): su almacenamiento es aparte del de Safari, así que la sesión abierta allá no llega y,
           con CUENTAS_ACTIVAS = false, el botón de cuenta del hub quedaría oculto. Aquí se muestra siempre.
           En la app se entra con el código de 6 dígitos del correo (el enlace abre Safari y deja la sesión allá). */
        var b = document.getElementById('cuentaBtn');
        var pwa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
        if (b && b.hidden && pwa) b.hidden = false;
      });
    } catch (e) {}
  })();
  /* Estética de 8 bits (2026-12-27): se activa página por página en JUEGOS_8BITS. Con ?estilo=8bits en la dirección se ve
     antes de activarla y con ?estilo=normal se ve como era. Modo claro u oscuro: lo que elija la persona (isac_tema) o, si
     no ha elegido, el de su dispositivo; ?tema=claro|oscuro lo fuerza para probar. */
  var JUEGOS_8BITS = ['hub', 'rotacion', 'perfil', 'franchise-guesser', 'isactrivia', 'strands', 'connections', 'missing-xi', 'krillion', 'adivina', 'grid', 'higher-lower', 'score-guesser'];
  var CON_8BITS = JUEGOS.concat(['hub', 'rotacion', 'perfil']).filter(function (x) { return x !== 'messi'; });   // messi ya es así
  (function estilo8() {
    try {
      var pg = paginaActual() || (/perfil\.html$/.test(location.pathname) ? 'perfil' : null), root = document.documentElement;
      var q = /[?&]estilo=(8bits|normal)\b/.exec(location.search);
      if (CON_8BITS.indexOf(pg) < 0 || (q ? q[1] !== '8bits' : JUEGOS_8BITS.indexOf(pg) < 0)) return;
      var t = (/[?&]tema=(claro|oscuro)\b/.exec(location.search) || [])[1];
      try { t = t || localStorage.getItem('isac_tema'); } catch (e) {}
      if (t !== 'claro' && t !== 'oscuro') t = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'oscuro';
      root.dataset.tema = t;
      root.dataset.pagina = pg;
      root.classList.add('isac8', 'isac8-cargando');   // no se ve la página a medio vestir (máximo 2.5 s)
      setTimeout(function () { root.classList.remove('isac8-cargando'); }, 2500);
      estilo('isac8-pre', 'html.isac8-cargando body { visibility: hidden; }');
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = ROOT + 'isac-8bits.css?v=' + VERSION; document.head.appendChild(l);
      ['isac-figuras.js', 'isac-8bits.js'].forEach(function (f) {
        var s = document.createElement('script'); s.src = ROOT + f + '?v=' + VERSION; s.async = false; document.head.appendChild(s);
      });
    } catch (e) {}
  })();
  (function cargarApp() {
    try {
      var pg = paginaActual();
      /* v2026-12-03c (etapa 2): el hub también tiene su capa de celular, isac-app-hub.js (portada, Semana, Ranking, Perfil) */
      if ((APP_JUEGOS.indexOf(pg) < 0 && pg !== 'hub') || /[?&]app=0\b/.test(location.search)) return;
      var root = document.documentElement;
      /* mientras carga la capa no se ve el juego "de escritorio" un instante (máximo 2.5 s, por si la capa falla) */
      if ((screen.width || 999) <= 600 || window.innerWidth <= 600) {
        estilo('isac-app-pre', '@media (max-width: 600px) { html.isac-app-cargando body { visibility: hidden; } }');
        root.classList.add('isac-app-cargando');
        setTimeout(function () { root.classList.remove('isac-app-cargando'); }, 2500);
      }
      cuandoListo(function () {
        if (!(window.matchMedia && matchMedia('(max-width: 600px)').matches)) { root.classList.remove('isac-app-cargando'); return; }
        var s = document.createElement('script');
        s.src = ROOT + (pg === 'hub' ? 'isac-app-hub.js' : 'isac-app.js') + '?v=' + VERSION;
        s.onerror = function () { root.classList.remove('isac-app-cargando'); };
        document.head.appendChild(s);
      });
    } catch (e) {}
  })();
  /* v2026-12-04b: la app instalada en iPhone muchas veces no recarga el hub al volver a abrirla (solo lo «despierta»).
     Al volver al hub se revisa el sello publicado y, si cambió, se recarga para mostrar los juegos nuevos.
     Solo en el hub (nunca a media partida) y como mucho una revisión por minuto. */
  (function selloAlVolver() {
    try {
      if (paginaActual() !== 'hub' || !window.fetch) return;
      var ultima = Date.now();
      function revisarSello() {
        if (document.visibilityState === 'hidden' || Date.now() - ultima < 60000) return;
        ultima = Date.now();
        fetch(ROOT + 'isac-progreso.js?sello=' + ultima, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; })
          .then(function (t) {
            var m = /var VERSION = '([^']+)'/.exec(t || '');
            if (m && m[1] !== VERSION) location.reload();
          }).catch(function () {});
      }
      document.addEventListener('visibilitychange', revisarSello);
      window.addEventListener('pageshow', function (e) { if (e.persisted) { ultima = 0; revisarSello(); } });
    } catch (e) {}
  })();
  /*isac-app:fin*/

  /* 2026-12-30: en los juegos, el popup «Cómo se juega» (isac-ayuda.js) y la invitación a registrarse al terminar
     el reto de hoy (isac-entrada.js, la misma pantalla del hub). */
  if (JUEGOS.indexOf(paginaActual()) >= 0) cuandoListo(function () {
    ['isac-ayuda.js', 'isac-entrada.js'].forEach(function (f) {
      var s = document.createElement('script'); s.src = ROOT + f + '?v=' + VERSION; s.async = false; document.head.appendChild(s);
    });
  });

  window.ISAC_PROGRESO = { hoy: hoy, jugadoHoy: jugadoHoy, rachaLocal: rachaLocal, ranking: ranking, revisar: revisar, cuenta: cuenta,
    version: VERSION, practica: practica, deporteDelReto: deporteDelReto, deporteDe: deporteDe, paginaActual: paginaActual };
})();
