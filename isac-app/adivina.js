/* ISAC GAMES · adaptador de ISACBOT Adivina para la capa de celular (hub/isac-app.js; v2026-12-03d).
   Diseño elegido por Emilio (2026-12-03): «Bot + pistas + dock».
   - Jugador del día (con ranking), todo en una pantalla: arriba el ISACBOT con su última respuesta; en medio
     «Lo que sabes» (etiquetas ✓ / ✗ por categoría y los nombres que ya fallaste); abajo el dock con las categorías
     (se recorren de lado), las preguntas de esa categoría (3 renglones que también se recorren de lado) y
     «🔍 Adivinar quién es», que abre el buscador con el teclado ISAC y las sugerencias HACIA ARRIBA del campo.
   - Se ocultan las preguntas que ya no aplican por pura lógica de lo que ya preguntaste (otro deporte y sus
     equipos, posiciones, ligas y títulos; países de otro continente; décadas y fechas ya descartadas). Nunca usa
     al jugador secreto: solo las respuestas que ya viste. Las reglas y el puntaje no cambian (40 por pregunta,
     100 por fallo, 3 fallos pierdes). Las preguntas se hacen con dailyAsk y las respuestas con dailyGuess del juego.
   - Modo libre («El ISACBOT adivina», sin ranking) desde ⋯: el juego pinta su pantalla y la capa la acomoda en
     una pantalla (pregunta grande, las 5 respuestas al alcance del pulgar, tus últimas respuestas debajo).
   - Resultado en una pantalla con pestaña «Preguntas». Sin botón Jugar: el reloj empieza con la primera pregunta. */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var esc = APP.esc;
  var css = `
  body.ia-adivina { background: #f6f8f7; }
  body.ia-adivina .tabs, body.ia-adivina .wrapper > p.note { display: none !important; }
  body.ia-adivina:not(.ia-libre) #stage { display: none !important; }
  body.ia-adivina #toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 8px);
    width: max-content; max-width: calc(100% - 24px); min-height: 0; margin: 0; pointer-events: none; }
  body.ia-adivina.ia-adv-dia #toast-bar { display: none !important; }   /* la respuesta ya sale en el globo del ISACBOT */
  body.ia-adivina .toast-msg { font-size: 13px; line-height: 1.3; box-shadow: 0 6px 18px rgba(15, 23, 42, .2); }
  /* ---- jugador del día ---- */
  #ia-adv { display: none; }
  body.ia-adivina:not(.ia-libre) #ia-adv.on { display: flex; position: fixed; left: 0; right: 0; z-index: 5; max-width: 600px; margin: 0 auto; box-sizing: border-box;
    top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px)); height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-tec, 0px));
    flex-direction: column; gap: 8px; padding: 8px 10px 8px; font-family: 'Sora', system-ui, sans-serif; color: #0f172a; }
  body.ia-adivina:not(.ia-tec-on) #ia-adv.on { padding-bottom: calc(8px + env(safe-area-inset-bottom)); }
  #ia-adv .bot { flex: none; display: flex; align-items: center; gap: 8px; }
  #ia-adv .bot img { flex: none; width: 46px; height: 46px; object-fit: contain; }
  #ia-adv .globo { flex: 1; min-width: 0; background: #ecfdf5; border: 1.5px solid #a7f3d0; border-radius: 14px 14px 14px 4px; padding: 7px 11px;
    font-size: var(--adv-g, 14px); font-weight: 700; line-height: 1.3; }
  #ia-adv .globo .r { display: inline-block; font-weight: 800; white-space: nowrap; }
  #ia-adv .globo .si { color: #047857; } #ia-adv .globo .no { color: #b91c1c; }
  #ia-adv .globo small { display: block; font-size: .82em; font-weight: 600; color: #475569; margin-top: 1px; }
  #ia-adv .saber { flex: 1 1 0; min-height: 0; overflow: hidden; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 8px 10px;
    font-size: var(--adv-s, 13px); }
  #ia-adv .saber h3 { margin: 0 0 5px; font-size: 11px; letter-spacing: .08em; color: #00593f; }
  #ia-adv .saber .vacio { color: #64748b; font-size: 1em; line-height: 1.45; margin: 0; }
  #ia-adv .fila { display: flex; gap: 6px; align-items: baseline; margin: 0 0 4px; }
  #ia-adv .fila > b { flex: none; width: 5.6em; font-size: .78em; color: #64748b; font-weight: 700; letter-spacing: .02em; }
  #ia-adv .fila > span { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; gap: 4px; }
  #ia-adv .tag { display: inline-block; padding: 2px 8px; border-radius: 999px; font-weight: 700; line-height: 1.35; }
  #ia-adv .tag.si { background: #dcfce7; color: #166534; }
  #ia-adv .tag.no { background: #f1f5f9; color: #64748b; }
  #ia-adv .tag.fallo { background: #fee2e2; color: #991b1b; }
  #ia-adv .dock { flex: none; display: flex; flex-direction: column; gap: 6px; }
  #ia-adv .cats, #ia-adv .qs { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
  #ia-adv .cats::-webkit-scrollbar, #ia-adv .qs::-webkit-scrollbar { display: none; }
  #ia-adv .cats { display: flex; flex-direction: row; gap: 6px; margin: 0; }   /* el juego ya usa .cats (columna) */
  #ia-adv .cat { flex: none; min-height: 34px; padding: 0 12px; border-radius: 999px; border: 1.5px solid #a7f3d0; background: #ecfdf5; color: #00593f;
    font: 700 13px 'Sora', system-ui, sans-serif; white-space: nowrap; cursor: pointer; }
  #ia-adv .cat.on { background: #00593f; border-color: #00593f; color: #fff; }
  #ia-adv .cat i { font-style: normal; font-weight: 600; opacity: .75; margin-left: 3px; }
  #ia-adv .qs { display: grid; grid-auto-flow: column; grid-template-rows: repeat(3, 40px); grid-auto-columns: max-content; gap: 6px; padding-bottom: 1px; }
  #ia-adv .qs.pocas { grid-auto-flow: row; grid-template-rows: none; grid-auto-rows: 40px; grid-template-columns: 1fr; height: calc(3 * 40px + 2 * 6px); align-content: start; }
  #ia-adv .q { max-width: 236px; min-height: 40px; padding: 0 12px; border-radius: 12px; border: 1.5px solid #cbd5e1; background: #fff; color: #0f172a;
    font: 600 var(--adv-qf, 13px)/1.15 'Sora', system-ui, sans-serif; text-align: left; cursor: pointer; }
  #ia-adv .qs.pocas .q { max-width: none; }
  #ia-adv .q:active { background: #ecfdf5; border-color: #00593f; }
  #ia-adv .q:disabled { opacity: .45; }
  #ia-adv .lleno { height: calc(3 * 40px + 2 * 6px); display: flex; align-items: center; justify-content: center; text-align: center; font-size: 14px; font-weight: 700;
    color: #9a3412; background: #fff7ed; border-radius: 12px; padding: 0 12px; }
  #ia-adv .adivinar { min-height: 48px; border: 0; border-radius: 999px; background: #00593f; color: #fff; font: 800 16px 'Sora', system-ui, sans-serif; cursor: pointer; }
  /* buscador (al tocar Adivinar) */
  #ia-adv .buscar { display: none; }
  #ia-adv.busca .dock { display: none; }
  #ia-adv.busca .buscar { flex: none; display: flex; flex-direction: column; gap: 6px; }
  #ia-adv .buscar .lin { display: flex; gap: 6px; align-items: center; }
  #ia-adv .buscar input { flex: 1; min-width: 0; height: 48px; box-sizing: border-box; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 0 12px;
    font: 600 16px 'Sora', system-ui, sans-serif; color: #0f172a; background: #fff; }
  #ia-adv .buscar .x { flex: none; width: 44px; height: 48px; border: 0; border-radius: 12px; background: #e2e8f0; color: #334155; font: 800 18px 'Sora', sans-serif; }
  #ia-adv .buscar .ok { flex: none; height: 48px; padding: 0 16px; border: 0; border-radius: 12px; background: #00593f; color: #fff; font: 800 15px 'Sora', sans-serif; }
  #ia-adv .buscar .nota { margin: 0; font-size: 12px; line-height: 1.35; color: #64748b; text-align: center; }
  /* sugerencias (las usan el buscador y los campos del modo libre) */
  #ia-adv-sug { position: fixed; z-index: 66; left: 10px; right: 10px; max-width: 580px; margin: 0 auto; display: none; flex-direction: column; gap: 4px;
    background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 4px; box-shadow: 0 -6px 20px rgba(15, 23, 42, .14); font-family: 'Sora', system-ui, sans-serif; }
  #ia-adv-sug.on { display: flex; }
  #ia-adv-sug button { min-height: 44px; border: 0; border-radius: 10px; background: #f8fafc; text-align: left; padding: 4px 12px; font: 700 15px 'Sora', sans-serif; color: #0f172a; }
  #ia-adv-sug button small { display: block; font-size: 11.5px; font-weight: 600; color: #64748b; }
  #ia-adv-sug button:first-child { background: #ecfdf5; }
  /* ---- modo libre ---- */
  #ia-adv-libre { display: none; }
  body.ia-adivina.ia-libre #ia-adv-libre { display: flex; position: fixed; z-index: 6; left: 0; right: 0; max-width: 600px; margin: 0 auto; box-sizing: border-box;
    top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px)); height: 40px; align-items: center; justify-content: space-between; gap: 8px; padding: 0 10px;
    font: 700 12.5px 'Sora', system-ui, sans-serif; color: #00593f; }
  #ia-adv-libre span, #ia-adv-libre button { white-space: nowrap; }
  #ia-adv-libre button { min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1.5px solid #00593f; background: #fff; color: #00593f; font: 700 12.5px 'Sora', sans-serif; }
  body.ia-adivina.ia-libre #stage { position: fixed; z-index: 5; left: 0; right: 0; max-width: 600px; margin: 0 auto; box-sizing: border-box;
    top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 40px); height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - 40px - var(--ia-tec, 0px));
    display: flex; flex-direction: column; gap: 8px; padding: 0 10px 10px; overflow: hidden; }
  body.ia-adivina.ia-libre:not(.ia-tec-on) #stage { padding-bottom: calc(10px + env(safe-area-inset-bottom)); }
  body.ia-adivina.ia-libre #stage.scroll { overflow-y: auto; overscroll-behavior: contain; }
  body.ia-libre #stage .card { flex: none; margin: 0; padding: 10px 12px; border-radius: 14px; animation: none; }
  body.ia-libre #stage .card.ia-log { flex: 1 1 0; min-height: 0; overflow: hidden; }
  body.ia-libre #stage .card h2 { font-size: 1.05rem; margin: 0 0 4px; }
  body.ia-libre #stage .card p { font-size: .84rem; line-height: 1.4; margin: 3px 0; }
  body.ia-libre #stage .bubble { font-size: var(--adv-q, 1.15rem); margin: 6px 0 10px; padding: 10px 12px; }
  body.ia-libre #stage .answers { grid-template-columns: 1fr 1fr; gap: 8px; }
  body.ia-libre #stage .ans { min-height: 50px; font-size: .95rem; }
  body.ia-libre #stage .ans-ns { grid-column: span 2; min-height: 44px; }
  body.ia-libre #stage .meter { margin: 4px 0 8px; }
  body.ia-libre #stage .note { margin: 6px 0 0; }
  body.ia-libre #stage .row { flex-wrap: wrap; }
  body.ia-libre #stage .row .text-input { min-width: 0; flex: 1 1 100%; height: 48px; box-sizing: border-box; }
  body.ia-libre #stage .row .btn-primary, body.ia-libre #stage .row .btn-sec { flex: 1 1 0; min-height: 46px; padding: 0 10px; }
  body.ia-libre #stage .btn-sec { min-height: 44px; }
  body.ia-libre #stage .player-card { margin: 6px 0; padding: 10px 12px; }
  body.ia-libre #stage .player-card .big { font-size: 1.7rem; }
  body.ia-libre #stage .log { max-height: none; overflow: hidden; margin-top: 4px; gap: 4px; }
  body.ia-libre #stage .log li { padding: 5px 9px; font-size: .8rem; }
  body.ia-libre #stage.apretado .card p { font-size: .78rem; }
  body.ia-libre #stage.apretado .bubble { padding: 8px 10px; margin: 4px 0 8px; }
  body.ia-libre #stage.apretado .ans { min-height: 44px; }
  /* resultado */
  body.ia-adivina #summary-card .player-card { margin: 0; padding: 8px 12px; }
  body.ia-adivina #summary-card .player-card .big { font-size: 1.6rem; }
  body.ia-adivina #summary-card .player-card .note { font-size: .78rem; line-height: 1.35; }
  body.ia-adivina #summary-card .ia-adv-lista { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 3px; font-size: .82rem; }
  body.ia-adivina #summary-card .ia-adv-lista li { display: flex; justify-content: space-between; gap: 8px; border: 1px solid #e2e8f0; border-radius: 9px; padding: 4px 9px; }
  body.ia-adivina #summary-card .ia-adv-lista b { white-space: nowrap; }
  `;

  /* ---------- deducción: qué preguntas ya no aplican (solo con las respuestas que el jugador ya vio) ---------- */
  var DEP_CORTO = { fut: 'Fútbol', nfl: 'NFL', nba: 'NBA', mlb: 'MLB', f1: 'F1', tenis: 'Tenis' };
  var SPORTS = Object.keys(V.sports || {});
  var PAISES = Object.keys(V.countries || {});
  var LAST = 2025;   // el juego usa 2025 como "sigue en activo" (lastYear)
  /* deportes en los que una pregunta puede ser Sí (posiciones, títulos, ligas y equipos son de un deporte; el Real
     Madrid tiene fútbol y básquetbol). Se saca del vocabulario y del banco completo, nunca del jugador secreto. */
  var deportesDe = {};
  (function () {
    var porClave = { team: {}, title: {}, league: {} };
    PLAYERS.forEach(function (p) {
      (p.teams || []).forEach(function (t) { (porClave.team[t] = porClave.team[t] || {})[p.sport] = 1; });
      (p.titles || []).forEach(function (t) { (porClave.title[t] = porClave.title[t] || {})[p.sport] = 1; });
      (p.leagues || []).forEach(function (t) { (porClave.league[t] = porClave.league[t] || {})[p.sport] = 1; });
    });
    QUESTIONS.forEach(function (q) {
      var m = /^(sport|pos|team|title|league)_(.+)$/.exec(q.id);
      if (!m) return;
      if (m[1] === 'sport') deportesDe[q.id] = [m[2]];
      else if (m[1] === 'pos') deportesDe[q.id] = [(V.positions[m[2]] || [])[0]].filter(Boolean);
      else deportesDe[q.id] = Object.keys(porClave[m[1]][m[2]] || {});
    });
  })();
  function enPais(q, c) {   // ¿la pregunta de origen es Sí para alguien de este país?
    var id = q.id;
    if (id === 'latam') return (V.latam || []).indexOf(c) >= 0;
    if (id === 'uk') return (V.uk || []).indexOf(c) >= 0;
    if (id.indexOf('cont_') === 0) return (V.countries[c] || [])[1] === id.slice(5);
    if (id.indexOf('country_') === 0) return c === id.slice(8);
    return null;
  }
  /* respuestas: [[idPregunta, true|false], ...] -> { idPregunta: true|false } con las que ya quedan decididas */
  function deducir(resp) {
    var S = SPORTS.slice(), C = PAISES.slice(), dLo = 0, dHi = LAST, lLo = 0, lHi = LAST, decNo = [];
    var min = function (a, b) { return a < b ? a : b; }, max = function (a, b) { return a > b ? a : b; };
    resp.forEach(function (r) {
      var q = Q_BY_ID[r[0]], a = r[1], id = r[0], m;
      if (!q) return;
      if (deportesDe[id]) {
        if (id.indexOf('sport_') === 0) S = S.filter(function (s) { return (s === id.slice(6)) === a; });
        else if (a) S = S.filter(function (s) { return deportesDe[id].indexOf(s) >= 0; });
        return;
      }
      if (enPais(q, C[0] || PAISES[0]) !== null) { C = C.filter(function (c) { return enPais(q, c) === a; }); return; }
      if ((m = /^dec_(\d+)$/.exec(id))) { var d = +m[1]; if (a) { dHi = min(dHi, d + 9); lLo = max(lLo, d); } else decNo.push(d); return; }
      if (id === 'debut_1990') { if (a) dHi = min(dHi, 1989); else dLo = max(dLo, 1990); return; }
      if (id === 'debut_2000') { if (a) dHi = min(dHi, 1999); else dLo = max(dLo, 2000); return; }
      if (id === 'debut_2015') { if (a) dLo = max(dLo, 2015); else dHi = min(dHi, 2014); return; }
      if (id === 'ret_2000') { if (a) lHi = min(lHi, 1999); else lLo = max(lLo, 2000); return; }
      if (id === 'ret_2020') { if (a) lHi = min(lHi, 2019); else lLo = max(lLo, 2020); return; }
    });
    for (var i = 0; i < 6; i++) {   // debut <= último año, y las décadas en las que NO estuvo
      lLo = max(lLo, dLo); dHi = min(dHi, lHi);
      decNo.forEach(function (d) {
        if (dHi <= d + 9) lHi = min(lHi, d - 1);   // ya había debutado: se retiró antes
        if (lLo >= d) dLo = max(dLo, d + 10);      // seguía en activo: debutó después
      });
    }
    var out = {};
    QUESTIONS.forEach(function (q) {
      var id = q.id, m, v = null;
      if (deportesDe[id]) {
        var cab = deportesDe[id].filter(function (s) { return S.indexOf(s) >= 0; });
        if (!cab.length) v = false;
        else if (id.indexOf('sport_') === 0 && S.length === 1) v = true;
      } else if (enPais(q, PAISES[0]) !== null) {
        var t = C.filter(function (c) { return enPais(q, c); }).length;
        if (C.length && t === C.length) v = true; else if (C.length && t === 0) v = false;
      } else if ((m = /^dec_(\d+)$/.exec(id))) {
        var d = +m[1];
        if (dLo > d + 9 || lHi < d) v = false; else if (dHi <= d + 9 && lLo >= d) v = true;
      } else if (id === 'debut_1990') { if (dHi < 1990) v = true; else if (dLo >= 1990) v = false; }
      else if (id === 'debut_2000') { if (dHi < 2000) v = true; else if (dLo >= 2000) v = false; }
      else if (id === 'debut_2015') { if (dLo >= 2015) v = true; else if (dHi < 2015) v = false; }
      else if (id === 'ret_2000') { if (lHi < 2000) v = true; else if (lLo >= 2000) v = false; }
      else if (id === 'ret_2020') { if (lHi < 2020) v = true; else if (lLo >= 2020) v = false; }
      if (v !== null) out[id] = v;
    });
    return out;
  }

  /* etiqueta corta para «Lo que sabes» */
  function corta(q) {
    var id = q.id, m;
    if ((m = /^sport_(.+)$/.exec(id))) return DEP_CORTO[m[1]] || V.sports[m[1]];
    if (id === 'female') return 'Mujer';
    if (id === 'latam') return 'Latinoamericano';
    if (id === 'uk') return 'Reino Unido';
    if ((m = /^cont_(.+)$/.exec(id))) return m[1] === 'nca' ? 'Norte/Centroamérica o Caribe' : V.continents[m[1]];
    if ((m = /^country_(.+)$/.exec(id))) return V.countries[m[1]][0];
    if ((m = /^dec_(\d+)$/.exec(id))) return 'Década de ' + m[1];
    if ((m = /^debut_(\d+)$/.exec(id))) return m[1] === '2015' ? 'Debut en 2015 o después' : 'Debut antes de ' + m[1];
    if ((m = /^ret_(\d+)$/.exec(id))) return 'Retiro antes de ' + m[1];
    var t = q.text.replace(/^¿|\?$/g, '')
      .replace(/^(Juega o jugó|Juega \(o jugó\) en|Es \(o fue\)|Ha jugado en( el| la| los| las)?|Ha corrido para|Ganó( un| una| el| la)?|Fue|Es)\s+/i, '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  var CAT_CORTA = { 'Equipos de fútbol': 'Equipos', 'Equipos de la NFL': 'Equipos', 'Equipos de la NBA': 'Equipos', 'Equipos de MLB': 'Equipos',
    'Escuderías de F1': 'Escuderías', 'Ligas de fútbol': 'Ligas' };

  /* ---------- estado de la capa ---------- */
  var evento = null, box, globo, saber, catsEl, qsEl, dockEl, buscar, inpG, sug, libreTop, catSel = null, ultima = null, app = null;
  function listoJuego() { return typeof ds !== 'undefined' && !!ds && typeof puzzle !== 'undefined' && !!puzzle; }
  function enLibre() { return typeof mode !== 'undefined' && mode === 'free'; }
  var fmt = function (s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function respuestas() { return ds.asked.map(function (id) { return [id, Q_BY_ID[id].test(secret)]; }); }

  function construir() {
    box = document.createElement('div'); box.id = 'ia-adv';
    box.innerHTML =
      '<div class="bot"><img alt="" hidden><div class="globo" aria-live="polite"></div></div>' +
      '<div class="saber"></div>' +
      '<div class="dock"><div class="cats" role="tablist" aria-label="Categorías"></div><div class="qs"></div>' +
      '<button type="button" class="adivinar">🔍 Adivinar quién es</button></div>' +
      '<div class="buscar"><div class="lin"><input type="text" id="ia-adv-guess" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="60" placeholder="¿Quién es? Escribe su nombre">' +
      '<button type="button" class="x" aria-label="Cerrar buscador">✕</button></div>' +
      '<button type="button" class="ok adivinar2">Adivinar</button><p class="nota"></p></div>';
    document.body.appendChild(box);
    globo = box.querySelector('.globo'); saber = box.querySelector('.saber'); catsEl = box.querySelector('.cats'); qsEl = box.querySelector('.qs');
    dockEl = box.querySelector('.dock'); buscar = box.querySelector('.buscar'); inpG = box.querySelector('#ia-adv-guess');
    sug = document.createElement('div'); sug.id = 'ia-adv-sug'; sug.setAttribute('role', 'listbox'); document.body.appendChild(sug);
    libreTop = document.createElement('div'); libreTop.id = 'ia-adv-libre';
    libreTop.innerHTML = '<span>🤖 Modo libre · sin ranking</span><button type="button">🧠 Jugador del día</button>';
    libreTop.querySelector('button').onclick = function () { setMode('daily'); };
    document.body.appendChild(libreTop);

    catsEl.addEventListener('click', function (e) { var b = e.target.closest('.cat'); if (b) { catSel = b.dataset.c; pintarDock(); } });
    qsEl.addEventListener('click', function (e) { var b = e.target.closest('.q'); if (b && !b.disabled) preguntar(b.dataset.q); });
    box.querySelector('.adivinar').onclick = abrirBuscador;
    box.querySelector('.x').onclick = cerrarBuscador;
    box.querySelector('.adivinar2').onclick = function () { enviar(); };
    inpG.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
    document.addEventListener('input', function (e) { if (e.target === campoActual()) sugerir(); }, true);
    sug.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    sug.addEventListener('click', function (e) {
      var b = e.target.closest('button'), c = campoActual();
      if (!b || !c) return;
      c.value = b.dataset.n; c.dispatchEvent(new Event('input', { bubbles: true }));
      if (c === inpG) enviar(b.dataset.n); else ocultarSug();
    });
  }

  /* ---------- jugador del día ---------- */
  function preguntar(qid) {
    if (!listoJuego() || ds.done) return;
    ultima = qid; evento = null;
    dailyAsk(qid);   // del juego: cobra, guarda y vuelve a pintar (la capa se repinta al envolver renderDaily)
  }
  function pintarGlobo() {
    var img = box.querySelector('.bot img'), src = document.getElementById('isacbot-img');
    if (src && src.getAttribute('src') && !src.hidden) { if (img.src !== src.src) img.src = src.src; img.hidden = false; }
    var html;
    if (evento) {
      html = esc(evento) + '<small>Te ' + (MAX_MISS - ds.misses.length === 1 ? 'queda 1 intento' : 'quedan ' + (MAX_MISS - ds.misses.length) + ' intentos') + ' · ' + (MAX_Q - ds.asked.length) + ' preguntas.</small>';
      if (globo.dataset.k !== html) { globo.innerHTML = html; globo.dataset.k = html; }
      return;
    }
    var q = ultima && Q_BY_ID[ultima] && ds.asked.indexOf(ultima) >= 0 ? Q_BY_ID[ultima] : (ds.asked.length ? Q_BY_ID[ds.asked[ds.asked.length - 1]] : null);
    if (q) {
      var si = q.test(secret);
      html = esc(q.text) + ' <span class="r ' + (si ? 'si">Sí ✅' : 'no">No ❌') + '</span>' +
        '<small>' + (ds.asked.length >= MAX_Q ? 'Ya usaste tus ' + MAX_Q + ' preguntas: toca adivinar.' : 'Te quedan ' + (MAX_Q - ds.asked.length) + ' preguntas · cada una cuesta ' + Q_COST + ' pts.') + '</small>';
    } else {
      html = 'Ya pensé en una figura del deporte. ¡Pregúntame!<small>Cada pregunta cuesta ' + Q_COST + ' pts y cada fallo ' + MISS_COST + '; con ' + MAX_MISS + ' fallos pierdes.</small>';
    }
    if (globo.dataset.k !== html) { globo.innerHTML = html; globo.dataset.k = html; }
  }
  function pintarSaber() {
    var resp = respuestas(), porCat = {}, orden = [];
    resp.forEach(function (r) {
      var q = Q_BY_ID[r[0]], c = CAT_CORTA[q.cat] || q.cat;
      if (!porCat[c]) { porCat[c] = []; orden.push(c); }
      porCat[c].push('<span class="tag ' + (r[1] ? 'si">✓ ' : 'no">✗ ') + esc(corta(q)) + '</span>');
    });
    var filas = CATS.map(function (c) { return CAT_CORTA[c] || c; }).filter(function (c, i, a) { return a.indexOf(c) === i && porCat[c]; })
      .map(function (c) { return '<div class="fila"><b>' + esc(c) + '</b><span>' + porCat[c].join('') + '</span></div>'; });
    if (ds.misses.length) filas.push('<div class="fila"><b>No es</b><span>' + ds.misses.map(function (id) { return '<span class="tag fallo">✗ ' + esc(BY_ID[id].name) + '</span>'; }).join('') + '</span></div>');
    var html = '<h3>LO QUE SABES</h3>' + (filas.length ? filas.join('') :
      '<p class="vacio">Aquí se van juntando las respuestas del ISACBOT. Elige una categoría abajo y toca una pregunta. Las que ya no aplican (por ejemplo, equipos de otro deporte) se ocultan solas.</p>');
    if (saber.dataset.k !== html) { saber.innerHTML = html; saber.dataset.k = html; }
    ajustarSaber();
  }
  /* si no cabe, baja la letra (13 a 9 px); nunca se corta */
  function ajustarSaber() {
    if (!saber.clientHeight) return;
    for (var f = 13; f >= 9; f -= 0.5) {
      box.style.setProperty('--adv-s', f + 'px');
      if (saber.scrollHeight <= saber.clientHeight + 1) break;
    }
  }
  function disponibles() {
    var hechas = {}, ded = deducir(respuestas());
    ds.asked.forEach(function (id) { hechas[id] = 1; });
    return QUESTIONS.filter(function (q) { return !hechas[q.id] && !(q.id in ded); });
  }
  function pintarDock() {
    var lleno = ds.asked.length >= MAX_Q, disp = disponibles(), porCat = {};
    disp.forEach(function (q) { (porCat[q.cat] = porCat[q.cat] || []).push(q); });
    var cats = CATS.filter(function (c) { return porCat[c]; });
    if (!catSel || !porCat[catSel]) catSel = cats[0] || null;
    var htmlC = cats.map(function (c) {
      return '<button type="button" class="cat' + (c === catSel ? ' on' : '') + '" role="tab" aria-selected="' + (c === catSel) + '" data-c="' + esc(c) + '">' + esc(c) + '<i>' + porCat[c].length + '</i></button>';
    }).join('');
    if (catsEl.dataset.k !== htmlC) {
      catsEl.innerHTML = htmlC; catsEl.dataset.k = htmlC;
      var on = catsEl.querySelector('.cat.on');
      if (on) { var l = on.offsetLeft - 10; if (l < catsEl.scrollLeft || on.offsetLeft + on.offsetWidth > catsEl.scrollLeft + catsEl.clientWidth) catsEl.scrollLeft = Math.max(0, l); }
    }
    var lista = catSel ? porCat[catSel] : [], htmlQ;
    if (lleno) htmlQ = '<div class="lleno">Ya usaste tus ' + MAX_Q + ' preguntas. Toca «Adivinar quién es».</div>';
    else htmlQ = lista.map(function (q) { return '<button type="button" class="q" data-q="' + q.id + '">' + esc(q.text) + '</button>'; }).join('');
    if (qsEl.dataset.k !== htmlQ) {
      qsEl.innerHTML = htmlQ; qsEl.dataset.k = htmlQ; qsEl.scrollLeft = 0;
      qsEl.classList.toggle('pocas', !lleno && lista.length <= 3);
      if (lleno) qsEl.classList.remove('pocas');
      ajustarQs();
    }
  }
  function ajustarQs() {
    if (!qsEl.clientHeight) return;
    for (var f = 13; f >= 10; f -= 0.5) {
      box.style.setProperty('--adv-qf', f + 'px');
      if (Array.prototype.every.call(qsEl.querySelectorAll('.q'), function (b) { return b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1; })) break;
    }
  }
  function pintar() {
    if (!box) return;
    var ver = !enLibre() && listoJuego() && !!secret && !ds.done;
    box.classList.toggle('on', ver);
    document.body.classList.toggle('ia-adv-dia', ver);
    document.body.classList.toggle('ia-libre', enLibre());
    if (!ver) { if (box.classList.contains('busca')) cerrarBuscador(); return; }
    pintarGlobo(); pintarDock(); pintarSaber();
  }

  /* ---------- buscador para adivinar ---------- */
  function abrirBuscador() {
    if (!listoJuego() || ds.done) return;
    box.classList.add('busca');
    inpG.value = '';
    var n = box.querySelector('.buscar .nota');
    n.textContent = 'Fallar cuesta ' + MISS_COST + ' pts · te quedan ' + (MAX_MISS - ds.misses.length) + ' ' + (MAX_MISS - ds.misses.length === 1 ? 'intento' : 'intentos') + '.';
    ocultarSug();
    if (modoIphone()) { try { inpG.focus(); } catch (e) {} } else inpG.focus();   // en modo ISAC la capa ignora el foco
    APP.medir(); setTimeout(ajustarSaber, 30);
  }
  function cerrarBuscador() { box.classList.remove('busca'); ocultarSug(); try { inpG.blur(); } catch (e) {} setTimeout(ajustarSaber, 30); }
  function modoIphone() { try { return localStorage.getItem('isac_teclado') === 'iphone'; } catch (e) { return false; } }
  function coincidencias(txt, excluir) {
    var n = norm(txt);
    if (!n) return [];
    var out = [];
    PLAYERS.forEach(function (p) {
      if (excluir && excluir.indexOf(p.id) >= 0) return;
      var nombres = [p.name].concat(p.aliases || []), mejor = 9;
      nombres.forEach(function (x) {
        var nx = norm(x), palabras = String(x).split(/[\s\-.']+/).map(norm);
        if (nx === n) mejor = Math.min(mejor, 0);
        else if (nx.indexOf(n) === 0) mejor = Math.min(mejor, 1);
        else if (palabras.some(function (w) { return w && w.indexOf(n) === 0; })) mejor = Math.min(mejor, 2);
        else if (n.length >= 3 && nx.indexOf(n) >= 0) mejor = Math.min(mejor, 3);
      });
      if (mejor < 9) out.push([mejor, p]);
    });
    out.sort(function (a, b) { return a[0] - b[0] || a[1].name.localeCompare(b[1].name, 'es'); });
    return out.slice(0, 4).map(function (x) { return x[1]; });
  }
  function campoActual() {
    if (box && box.classList.contains('on') && box.classList.contains('busca')) return inpG;
    if (enLibre()) {
      var s = document.getElementById('seal-input'), r = document.getElementById('reveal-input'), br = document.getElementById('btn-reveal');
      if (s) return s;
      if (r && !(br && br.disabled)) return r;
    }
    return null;
  }
  function sugerir() {
    var c = campoActual();
    if (!c) { ocultarSug(); return; }
    var lista = coincidencias(c.value, c === inpG && listoJuego() ? ds.misses : null);
    if (!lista.length) { ocultarSug(); return; }
    /* la primera sugerencia queda junto al campo (Enviar la elige) */
    sug.innerHTML = lista.slice().reverse().map(function (p) {
      return '<button type="button" role="option" data-n="' + esc(p.name) + '">' + esc(p.name) + '<small>' + esc((V.sports[p.sport] || '') + ' · ' + (V.countries[p.country] || [''])[0]) + '</small></button>';
    }).join('');
    sug.classList.add('on');
    sug.style.flexDirection = 'column';
    var r = c.getBoundingClientRect();
    sug.style.top = Math.max(4, r.top - sug.offsetHeight - 6) + 'px';
  }
  function ocultarSug() { if (sug) { sug.classList.remove('on'); sug.innerHTML = ''; } }
  function enviar(nombre) {
    if (!listoJuego() || ds.done) return;
    var raw = (nombre || inpG.value).trim();
    if (!raw) return;
    var p = findPlayer(raw);
    if (!p) { var l = coincidencias(raw, ds.misses); if (l.length) p = l[0]; }
    var gi = document.getElementById('guess-input');
    if (!gi) return;
    gi.value = p ? p.name : raw;   // el juego valida el nombre, cobra y guarda como siempre
    ocultarSug();
    var antes = ds.misses.length, tb = document.getElementById('toast-bar');
    dailyGuess();
    var msg = tb ? tb.textContent.trim() : '';
    if (ds.misses.length !== antes) { evento = 'No es ' + BY_ID[ds.misses[ds.misses.length - 1]].name + ' ❌'; }
    if (ds.done || ds.misses.length !== antes) { cerrarBuscador(); pintar(); }
    else { inpG.value = ''; if (msg) box.querySelector('.buscar .nota').textContent = msg; }
  }

  /* ---------- modo libre: acomodar la pantalla que pinta el juego ---------- */
  function acomodarLibre() {
    var st = document.getElementById('stage');
    if (!st || !enLibre()) return;
    ['seal-input', 'reveal-input'].forEach(function (id) { var x = document.getElementById(id); if (x) { x.removeAttribute('list'); x.setAttribute('autocomplete', 'off'); } });
    var cards = st.querySelectorAll(':scope > .card');
    Array.prototype.forEach.call(cards, function (c) { if (c.querySelector('.log') && !c.querySelector('.bubble, .answers, #reveal-input')) c.classList.add('ia-log'); });
    ajustarLibre();
  }
  function ajustarLibre() {
    var st = document.getElementById('stage');
    if (!st || !enLibre() || !st.clientHeight) return;
    st.classList.remove('apretado', 'scroll');
    document.documentElement.style.setProperty('--adv-q', '1.15rem');
    var log = st.querySelector('.card.ia-log .log'), lc0 = st.querySelector('.card.ia-log');
    if (lc0) lc0.style.display = '';
    if (log) Array.prototype.forEach.call(log.children, function (li) { li.style.display = ''; });
    if (st.scrollHeight > st.clientHeight + 1) st.classList.add('apretado');
    if (st.scrollHeight > st.clientHeight + 1) document.documentElement.style.setProperty('--adv-q', '1rem');
    /* tus respuestas: se ven las más recientes que caben completas (la lista completa sigue en ⋯ › Historial) */
    var lc = st.querySelector('.card.ia-log');
    if (lc && log) {
      var items = log.children;
      for (var i = items.length - 1; i >= 0 && lc.scrollHeight > lc.clientHeight + 1; i--) items[i].style.display = 'none';
      if (lc.scrollHeight > lc.clientHeight + 1 || (items.length && items[0].style.display === 'none')) lc.style.display = 'none';   // no cabe ni una: se quita la tarjeta entera
    }
    if (st.scrollHeight > st.clientHeight + 1) st.classList.add('scroll');   // último recurso (pantallas muy bajas)
  }

  /* ---------- resultado y menú ---------- */
  function listaPreguntas() {
    var ul = document.createElement('ul'); ul.className = 'ia-adv-lista';
    ul.innerHTML = ds.asked.map(function (id) { var si = Q_BY_ID[id].test(secret); return '<li><span>' + esc(Q_BY_ID[id].text) + '</span><b>' + (si ? 'Sí ✅' : 'No ❌') + '</b></li>'; }).join('') +
      ds.misses.map(function (id) { return '<li><span>Intentaste: ' + esc(BY_ID[id].name) + '</span><b>No ❌</b></li>'; }).join('') +
      (ds.won ? '<li><span>Adivinaste: ' + esc(secret.name) + '</span><b>¡Sí! 🎯</b></li>' : '');
    if (!ds.asked.length && !ds.misses.length && !ds.won) ul.innerHTML = '<li><span>Sin preguntas.</span></li>';
    return ul;
  }
  function historial() {
    if (enLibre()) {
      if (!fs || !fs.asked || !fs.asked.length) return '<p style="margin:0">Todavía no hay respuestas.</p>';
      return '<ol style="padding-left:1.2rem;margin:0">' + fs.asked.map(function (x) { return '<li>' + esc(Q_BY_ID[x[0]].text) + ' <b>' + esc(ANS_LABEL[x[1]]) + '</b></li>'; }).join('') + '</ol>';
    }
    if (!listoJuego() || (!ds.asked.length && !ds.misses.length)) return '<p style="margin:0">Todavía no preguntas nada.</p>';
    return '<ol style="padding-left:1.2rem;margin:0">' + ds.asked.map(function (id) { var si = Q_BY_ID[id].test(secret); return '<li>' + esc(Q_BY_ID[id].text) + ' <b>' + (si ? 'Sí ✅' : 'No ❌') + '</b></li>'; }).join('') + '</ol>' +
      (ds.misses.length ? '<p style="margin:6px 0 0">No es: ' + ds.misses.map(function (id) { return esc(BY_ID[id].name); }).join(', ') + '.</p>' : '');
  }

  window.ISAC_ADV = { deducir: deducir, corta: corta, coincidencias: coincidencias };   // expuesto para pruebas

  APP.registrar({
    juego: 'adivina', nombre: 'ISACBOT Adivina', gameId: 'adivina',
    anclas: ['.wrapper', '#stage', '#summary-card', '#date-select', '#toast-bar', '#tab-free', '#isacbot-img', '#player-list'],
    funciones: ['renderDaily', 'renderDailySummary', 'renderFree', 'dailyAsk', 'dailyGuess', 'setMode', 'findPlayer', 'norm', 'shareResult', 'goToday'],
    css: css,
    dock: function () { return null; },
    deporte: function () { return 'Multideporte'; },   // el deporte del día sería pista
    fecha: function () { return listoJuego() ? puzzle.date : null; },
    esArchivo: function () { return listoJuego() && !enLibre() && puzzle.date !== todayStr; },
    terminado: function () { return listoJuego() && ds.done; },
    info: function () { return ''; },
    contador: function () {
      if (enLibre()) return fs && fs.phase !== 'seal' ? [fs.asked.length, 'PREGUNTAS'] : null;
      if (!listoJuego()) return null;
      if (ds.done) return [dailyScore(), ds.won ? 'PTS · ' + ds.asked.length + ' preg.' : 'PERDISTE'];
      return [liveScore(), ds.asked.length + '/' + MAX_Q + ' · ' + '❤'.repeat(Math.max(0, MAX_MISS - ds.misses.length)) + '♡'.repeat(Math.min(MAX_MISS, ds.misses.length)) + ' · ' + fmt(ds.elapsed)];
    },
    menu: function () {
      return enLibre()
        ? [{ k: 'diario', icono: '🧠', texto: 'Volver al jugador del día', accion: function () { setMode('daily'); } },
           { k: 'hist', icono: '📜', texto: 'Tus respuestas', panel: historial }]
        : [{ k: 'libre', icono: '🤖', texto: 'Que el ISACBOT adivine (modo libre)', accion: function () { setMode('free'); } },
           { k: 'hist', icono: '📜', texto: 'Historial de preguntas', panel: historial }];
    },
    ayuda: function () {
      var nota = document.querySelector('.wrapper > p.note');
      return '<p style="margin:0 0 6px"><b>Jugador del día:</b> el ISACBOT piensa en una figura del deporte (fútbol, NFL, NBA, MLB, F1 o tenis) y tú le haces preguntas de Sí o No.</p><ul>' +
        '<li>Empiezas con 1000 puntos. Cada pregunta cuesta ' + Q_COST + ' (máximo ' + MAX_Q + ' preguntas). Cada nombre equivocado cuesta ' + MISS_COST + '; con ' + MAX_MISS + ' fallos pierdes. Mínimo 100 puntos si aciertas.</li>' +
        '<li>Elige una categoría abajo y toca una pregunta. La respuesta sale arriba y se guarda en «Lo que sabes».</li>' +
        '<li>Las preguntas que ya no aplican por lógica se ocultan (si es futbolista, no salen los equipos de la NBA; si no es de Europa, no salen países europeos). No cambia el puntaje.</li>' +
        '<li>Cuando creas saberlo, toca «🔍 Adivinar quién es» y escribe su nombre.</li>' +
        '<li>El reloj empieza con tu primera pregunta. En el ranking, a igual puntaje gana el menor tiempo.</li></ul>' +
        '<p style="margin:6px 0"><b>Modo libre</b> (⋯ › Que el ISACBOT adivine): tú piensas en alguien y él pregunta. No suma al ranking.</p>' +
        (nota ? '<p style="margin:6px 0 0;font-size:13px;color:#64748b">' + esc(nota.textContent) + '</p>' : '');
    },
    instalar: function (a) {
      app = a;
      construir();
      var _rd = renderDaily, _rs = renderDailySummary, _rf = renderFree, _sm = setMode;
      renderDaily = function () {
        _rd.apply(this, arguments);
        try { pintar(); app.refrescar(); } catch (e) { console.warn('[isac-app] adivina', e); }
      };
      renderDailySummary = function () {
        _rs.apply(this, arguments);
        try { if (listoJuego() && ds.done && !enLibre()) app.resultado({ tituloDet: 'Preguntas', extraDet: listaPreguntas(), ranking: '.board-header' }); pintar(); } catch (e) { console.warn('[isac-app] adivina', e); }
      };
      renderFree = function () {
        _rf.apply(this, arguments);
        try { pintar(); acomodarLibre(); app.refrescar(); } catch (e) { console.warn('[isac-app] adivina', e); }
      };
      setMode = function (m) {
        if (box) cerrarBuscador();
        _sm.apply(this, arguments);
        try { pintar(); app.refrescar(); window.scrollTo(0, 0); } catch (e) {}
      };
      window.setMode = setMode;
      /* teclado ISAC: en el buscador del jugador del día y en los campos del modo libre (sellar / revelar) */
      APP.teclado({ input: campoActual, activo: function () { return !!campoActual(); } });
      var r = 0, otra = function () { clearTimeout(r); r = setTimeout(function () { if (box.classList.contains('on')) ajustarSaber(); ajustarLibre(); if (sug.classList.contains('on')) sugerir(); }, 40); };
      if (window.ResizeObserver) { new ResizeObserver(otra).observe(box); new ResizeObserver(otra).observe(document.getElementById('stage')); }
      window.addEventListener('resize', otra);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      setInterval(function () { if (box.classList.contains('on')) pintarGlobo(); }, 600);   // la carita del ISACBOT cambia con el juego
      if (listoJuego()) { if (ds.done) renderDailySummary(); pintar(); }
    }
  });
})();
