/* ISAC GAMES · adaptador de Franchise Guesser para la capa de celular (hub/isac-app.js; v2026-12-02f).
   Pantalla: barra (intentos y tiempo) / franja con el tamaño del reto / tabla de los 8 intentos, que usa todo el alto
   que queda (cada intento tiene su renglón reservado desde el inicio, así nada se mueve) / buscador abajo / teclado ISAC.
   Cada intento = nombre chico arriba + sus cuadritos de color con el valor corto (⚽, Liga MX, MEX, 1916 ↓, 16 ↑,
   820 km ↗): el texto largo («Más reciente», el país completo) queda en el aviso del cuadrito y la leyenda va en
   ⋯ › Cómo jugar. Si un valor no cabe, se achica la letra de ESE cuadrito (nunca se corta).
   Las sugerencias salen HACIA ARRIBA del campo; «Enviar» elige la primera (igual que tocarla).
   Al terminar, la tarjeta de resultado sale en una pantalla y tus intentos van en la pestaña «Intentos».
   Solo envuelve renderAll (mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var DOCK = 66;   // alto fijo del buscador con el teclado ISAC
  var css = `
  body.ia-franchise-guesser .legend, body.ia-franchise-guesser #btn-today, body.ia-franchise-guesser .isac-top-nav,
  body.ia-franchise-guesser #summary-card .isac-st-res { display: none !important; }   /* el ← al hub ya está en la barra; el ISACBOT del resultado también */
  body.ia-franchise-guesser .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto;
    box-sizing: border-box; padding: 6px 8px 6px; display: flex; flex-direction: column; overflow: hidden; }
  body.ia-franchise-guesser.ia-tec-on .wrapper { height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-tec, 0px) - ${DOCK}px); }
  body.ia-franchise-guesser .grid-scroll { flex: 1; min-height: 0; overflow: hidden; }
  body.ia-franchise-guesser .guess-table { min-width: 0 !important; height: 100%; gap: 4px; }
  body.ia-franchise-guesser .guess-row { grid-template-columns: repeat(var(--fg-n, 6), minmax(0, 1fr)) !important; gap: 3px; }
  body.ia-franchise-guesser .guess-table > .guess-row .col-head { padding: 0; font-size: 8.5px; line-height: 1.1; letter-spacing: 0; align-self: end;
    overflow-wrap: normal; word-break: normal; }
  body.ia-franchise-guesser .guess-table > .guess-row .col-head:first-child { display: none; }
  body.ia-franchise-guesser #guesses-list { flex: 1; min-height: 0; display: grid; grid-template-rows: repeat(var(--fg-max, 8), minmax(0, 1fr)); gap: 4px; }
  body.ia-franchise-guesser #guesses-list > .guess-row { min-height: 0; grid-template-rows: auto minmax(0, 1fr); row-gap: 2px; }
  body.ia-franchise-guesser #guesses-list .cell { min-height: 0; padding: 1px 2px; border-radius: 6px; font-size: 11px; line-height: 1.1; overflow: hidden;
    flex-direction: row; flex-wrap: nowrap; white-space: nowrap; align-items: center; gap: 0 3px; }
  body.ia-franchise-guesser #guesses-list .arrow-tag { margin: 0; font-size: 1em; }
  body.ia-franchise-guesser #guesses-list .cell-team { grid-column: 1 / -1; min-height: 0; padding: 0 2px; gap: 5px; border: 0; background: none; flex-wrap: nowrap; justify-content: flex-start; }
  body.ia-franchise-guesser #guesses-list .cell-team .team-logo { width: 16px; height: 16px; padding: 0; border-radius: 3px; }
  body.ia-franchise-guesser #guesses-list .cell-team-info { flex-direction: row; align-items: baseline; gap: 6px; min-width: 0; line-height: 1.1; }
  body.ia-franchise-guesser #guesses-list .cell-team strong { font-size: 12px; white-space: nowrap; }
  body.ia-franchise-guesser #guesses-list .cell-team small { font-size: 10.5px; margin: 0; white-space: nowrap; }
  body.ia-franchise-guesser #guesses-list .ia-vacio { grid-column: 1 / -1; border: 1.5px dashed #cbd5e1; border-radius: 8px; display: grid; place-items: center;
    color: #94a3b8; font-size: 11px; font-weight: 700; letter-spacing: .04em; }
  /* dock: el buscador, pegado encima del teclado ISAC; las sugerencias salen hacia arriba */
  body.ia-franchise-guesser .search-container { position: fixed; left: 0; right: 0; z-index: 40; margin: 0 auto; max-width: 600px;
    top: calc(var(--ia-vt, 0px) + var(--ia-vh, 100dvh) - var(--ia-tec, 0px)); transform: translateY(-100%); box-sizing: border-box;
    background: #fff; border-top: 1px solid #e2e8f0; border-radius: 14px 14px 0 0; box-shadow: 0 -4px 16px rgba(15,23,42,.07); padding: 8px 10px; }
  body.ia-franchise-guesser:not(.ia-tec-on) .search-container { padding-bottom: calc(8px + env(safe-area-inset-bottom)); }
  body.ia-franchise-guesser.ia-tec-on .search-container { height: ${DOCK}px; }
  body.ia-franchise-guesser .search-input { padding: .7rem .9rem; }
  body.ia-franchise-guesser .dropdown { top: auto; bottom: calc(100% + 4px); left: 8px; right: 8px; max-height: min(46vh, 300px); overscroll-behavior: contain; }
  body.ia-franchise-guesser .drop-item { padding: 6px 10px; min-height: 44px; box-sizing: border-box; }
  body.ia-franchise-guesser .drop-item .team-logo { width: 26px; height: 26px; }
  body.ia-franchise-guesser .drop-meta { font-size: .7rem; line-height: 1.2; }
  /* tarjeta de resultado */
  body.ia-franchise-guesser #summary-card .reveal-box { padding: 8px 10px; gap: 10px; }
  body.ia-franchise-guesser #summary-card .reveal-logo { width: 44px; height: 44px; }
  body.ia-franchise-guesser #summary-card .reveal-box p { font-size: .85rem; line-height: 1.3; }
  body.ia-franchise-guesser #summary-card .ia-intentos { display: flex; flex-direction: column; gap: 6px; }
  body.ia-franchise-guesser #summary-card .ia-intentos .guess-row { display: grid; gap: 3px; }
  body.ia-franchise-guesser #summary-card .ia-intentos .cell { min-height: 26px; padding: 2px; border-radius: 6px; font-size: 11px; line-height: 1.1;
    flex-direction: row; flex-wrap: wrap; align-content: center; gap: 0 3px; }
  body.ia-franchise-guesser #summary-card .ia-intentos .arrow-tag { margin: 0; font-size: 1em; }
  body.ia-franchise-guesser #summary-card .ia-intentos .cell-team { grid-column: 1 / -1; min-height: 0; padding: 0; gap: 5px; border: 0; background: none; justify-content: flex-start; }
  body.ia-franchise-guesser #summary-card .ia-intentos .cell-team .team-logo { width: 16px; height: 16px; padding: 0; }
  body.ia-franchise-guesser #summary-card .ia-intentos .cell-team-info { flex-direction: row; gap: 6px; align-items: baseline; }
  body.ia-franchise-guesser #summary-card .ia-intentos .cell-team small { margin: 0; }
  body.ia-franchise-guesser .ia-tec-campo:disabled { opacity: .6; }
  `;

  var DEPORTE = { 'Fútbol': '⚽', 'Fútbol Americano': '🏈', 'Hockey sobre Hielo': '🏒', 'Basquetbol': '🏀', 'Béisbol': '⚾', 'Fórmula 1': '🏎️' };
  var PAIS = { 'Estados Unidos': 'EUA', 'Inglaterra': 'ING', 'Italia': 'ITA', 'España': 'ESP', 'México': 'MEX', 'Alemania': 'ALE', 'Francia': 'FRA',
    'Canadá': 'CAN', 'Reino Unido': 'R. UNIDO', 'Argentina': 'ARG', 'Brasil': 'BRA', 'Gales': 'GAL', 'Portugal': 'POR', 'Mónaco': 'MÓN',
    'Países Bajos': 'P. BAJOS', 'Suiza': 'SUI' };
  /* ligas, conferencias y divisiones largas (el nombre completo queda en el aviso del cuadrito y en ⋯ › Cómo jugar) */
  var CORTO = { 'Premier League': 'Premier', 'EFL Championship': 'EFL Champ.', 'Liga Argentina': 'Liga ARG', 'Primeira Liga': 'Primeira',
    'Liga Nacional': 'Nacional', 'Liga Americana': 'Americana', 'Metropolitana': 'Metro' };

  function listo() { return typeof puzzle !== 'undefined' && !!puzzle && typeof target !== 'undefined' && !!target; }
  function fmt(s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function columnas() { return fgModo() === 'fut' ? 5 : 6; }
  function puntos() { return isSolved() ? Math.max(100, (9 - guesses.length) * 100) : 0; }

  /* valores cortos en los cuadritos; el texto completo queda en su aviso (title) */
  function acortar(row) {
    var cs = Array.prototype.slice.call(row.children, 1), m = fgModo();
    cs.forEach(function (c) { if (!c.title) c.title = c.textContent.replace(/\s+/g, ' ').trim(); });
    if (m === 'multi' && cs[0] && DEPORTE[cs[0].textContent.trim()]) cs[0].textContent = DEPORTE[cs[0].textContent.trim()];
    var pais = cs[cs.length - 4];
    if (pais && PAIS[pais.textContent.trim()]) pais.textContent = PAIS[pais.textContent.trim()];
    cs.slice(0, cs.length - 4).forEach(function (c) { var v = c.textContent.trim(); if (CORTO[v]) c.textContent = CORTO[v]; });
    row.querySelectorAll('.arrow-tag').forEach(function (a) { var t = Array.from(a.textContent.trim()); if (t.length) a.textContent = t[0]; });
  }
  /* letra de cada cuadrito y del nombre: baja hasta que cabe completo (mín. 7.5 px) */
  function ajustar(raiz) {
    (raiz || document).querySelectorAll('#guesses-list .cell:not(.cell-team), #guesses-list .cell-team-info').forEach(function (t) {
      var fs = t.classList.contains('cell-team-info') ? 12 : 11;
      t.style.fontSize = fs + 'px';
      var kids = t.classList.contains('cell-team-info') ? t.children : [];
      Array.prototype.forEach.call(kids, function (k) { k.style.fontSize = '1em'; });
      while (fs > 7.5 && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1)) { fs -= 0.5; t.style.fontSize = fs + 'px'; }
    });
  }
  function pintar() {
    var r = document.documentElement, list = document.getElementById('guesses-list');
    r.style.setProperty('--fg-n', columnas());
    r.style.setProperty('--fg-max', puzzle.max_attempts);
    Array.prototype.forEach.call(list.querySelectorAll(':scope > .guess-row'), acortar);
    list.querySelectorAll('.ia-vacio').forEach(function (x) { x.remove(); });
    for (var i = guesses.length; i < puzzle.max_attempts; i++) {
      var v = document.createElement('div');
      v.className = 'ia-vacio'; v.textContent = 'INTENTO ' + (i + 1);
      list.appendChild(v);
    }
    ajustar();
  }

  APP.registrar({
    juego: 'franchise-guesser', nombre: 'Franchise Guesser', gameId: 'weddle', orden: 'attempts.asc,time_seconds.asc',
    anclas: ['.wrapper', '#guesses-list', '.guess-table', '.search-container', '#search-input', '#dropdown', '#summary-card', '#date-select'],
    funciones: ['renderAll', 'loadDay', 'fgModo', 'isSolved', 'isGameOver', 'submitGuess', 'goToday'],
    css: css,
    dock: function () { return document.querySelector('.search-container'); },
    fecha: function () { return listo() ? puzzle.date : null; },
    esArchivo: function () { return listo() && puzzle.date !== todayStr; },
    terminado: function () { return listo() && isGameOver(); },
    deporte: function () { return listo() ? FG_MODOS[fgModo()].n : null; },
    info: function () {
      if (!listo()) return '';
      var sub = document.querySelector('.game-header .subtitle'), m = sub && /\(([^)]*)\)/.exec(sub.textContent);
      return puzzle.max_attempts + ' intentos' + (m ? ' · ' + m[1] : '');
    },
    contador: function () {
      if (!listo()) return null;
      if (isGameOver()) return [puntos(), 'PTS · ' + (isSolved() ? guesses.length : 'X') + '/' + puzzle.max_attempts];
      return [guesses.length + '/' + puzzle.max_attempts, 'INTENTOS · ' + fmt(elapsed)];
    },
    ayuda: function () {
      var ley = document.querySelector('.legend');
      return '<p style="margin:0 0 6px">Adivina la franquicia del día en máximo 8 intentos.</p><ul>' +
        '<li>Escribe un equipo, ciudad o liga y elige una sugerencia (<b>Enviar</b> elige la primera).</li>' +
        '<li>Cada intento muestra qué tan cerca estás: deporte, liga, país, fundación, títulos y distancia a su sede.</li>' +
        '<li>Puntos: (9 − intentos) × 100, mínimo 100, si la descubres. El ranking ordena por menos intentos y luego tiempo.</li></ul>' +
        '<p style="margin:8px 0 4px;font-weight:700">Colores y flechas</p>' +
        '<div style="display:flex;flex-direction:column;gap:4px;font-size:13px">' + (ley ? ley.innerHTML : '') + '</div>' +
        '<p style="margin:8px 0 0;font-size:13px;color:#64748b">En los cuadritos: 1916 ↑ = el equipo secreto es más reciente; 16 ↓ = tiene menos títulos; ' +
        '820 km ↗ = su sede está a 820 km en esa dirección; 🎯 = misma sede. Países: EUA, ING, ITA, ESP, MEX, ALE, FRA, CAN… ' +
        'Ligas: Premier = Premier League, EFL Champ. = EFL Championship, Liga ARG = Liga Argentina; Nacional / Americana = Liga Nacional / Americana; Metro = Metropolitana.</p>';
    },
    instalar: function (app) {
      var _renderAll = renderAll;
      renderAll = function () {
        _renderAll.apply(this, arguments);
        try {
          pintar();
          if (isGameOver()) {
            var x = document.createElement('div');
            x.className = 'ia-intentos';
            document.querySelectorAll('#guesses-list > .guess-row').forEach(function (r) {
              var c = r.cloneNode(true);
              c.style.gridTemplateColumns = 'repeat(' + columnas() + ', minmax(0, 1fr))';
              x.appendChild(c);
            });
            app.resultado({ tituloDet: 'Intentos', extraDet: x });
          }
          app.medir();
        } catch (e) { console.warn('[isac-app] franchise-guesser', e); }
      };
      var inp = document.getElementById('search-input'), dd = document.getElementById('dropdown');
      /* «Enviar» (o Enter) elige la primera sugerencia, igual que tocarla */
      inp.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        var p = !dd.classList.contains('hidden') && dd.querySelector('.drop-item');
        if (p) { e.preventDefault(); p.click(); }
      });
      var r = 0, otra = function () { clearTimeout(r); r = setTimeout(ajustar, 60); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.getElementById('guesses-list'));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (app.teclado) {
        app.teclado({
          input: function () { return listo() && !isGameOver() ? inp : null; },
          activo: function () { return listo() && !isGameOver(); }
        });
        /* el juego cierra las sugerencias con cualquier clic fuera del buscador: las teclas ISAC no cuentan */
        var t = document.querySelector('.ia-tec');
        if (t) t.addEventListener('click', function (e) { e.stopPropagation(); });
      }
      if (listo()) renderAll();
    }
  });
})();
