/* ISAC GAMES · adaptador de ISACtrivia para la capa de celular (hub/isac-app.js; v2026-12-03b).
   Sin teclado. Pantalla: barra (puntos, casillas contestadas y tiempo) / franja con el tema del día / tablero de
   3 categorías × 4 casillas a todo el alto que queda. Al tocar una casilla, la pregunta se abre encima del tablero:
   puntos (y ★ Daily Double) arriba, la pregunta, y sus opciones (4 o 5) abajo, al alcance del pulgar; al contestar sale la
   explicación y «Siguiente casilla». Si algo no cabe, baja la letra (nunca se corta texto). Resultado en una pantalla
   con pestaña «Tablero».
   Sin botón «Jugar»: el reloj del juego ya empieza al abrir la primera casilla (openModal llama a startTimer), así
   que en la app se oculta ese botón y el reloj corre desde el primer toque (pedido de Emilio, 2026-12-03).
   Solo envuelve renderBoard, openModal y pickOption (mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-isactrivia .isac-top-nav, body.ia-isactrivia .game-header, body.ia-isactrivia #archive-banner,
  body.ia-isactrivia #play-gate { display: none !important; }
  body.ia-isactrivia .jeopardy-wrapper { position: fixed !important; left: 0;   /* !important: showPlayGate del juego le pone position: relative en línea */
    right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px)); max-width: 600px; margin: 0 auto; box-sizing: border-box;
    padding: 8px 10px calc(10px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; overflow: hidden; }
  /* tablero: 3 columnas; encabezados del mismo alto (--tv-hh) para que las casillas queden alineadas */
  body.ia-isactrivia .board-grid { flex: 1 1 0; min-height: 0; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; grid-template-rows: minmax(0, 1fr); gap: 8px !important; }
  body.ia-isactrivia .category-col { min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 8px !important; }
  body.ia-isactrivia .category-header { flex: none; box-sizing: border-box; height: var(--tv-hh, 64px); min-height: 0; padding: 4px 5px !important;
    font-size: var(--tv-hf, 12px) !important; line-height: 1.2; letter-spacing: .03em !important; overflow: hidden;
    overflow-wrap: normal !important; word-break: normal; hyphens: none; }
  body.ia-isactrivia .clue-cell { flex: 1 1 0; min-height: 0; padding: 0 2px !important; font-size: var(--tv-cf, 30px) !important; line-height: 1;
    border-radius: 12px; display: flex; align-items: center; justify-content: center; }
  body.ia-isactrivia .clue-cell:hover:not(:disabled) { transform: none; }
  /* pregunta: hoja encima del tablero (la barra de arriba sigue a la vista con el reloj) */
  body.ia-isactrivia .modal-backdrop:not(.hidden) { position: fixed; left: 0; right: 0; bottom: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    max-width: 600px; margin: 0 auto; padding: 0; display: block; background: rgba(15, 23, 42, .35); backdrop-filter: none; -webkit-backdrop-filter: none; z-index: 45; }
  body.ia-isactrivia .modal-card { box-sizing: border-box; height: 100%; max-width: none; display: flex; flex-direction: column; overflow: hidden;
    padding: 12px 14px calc(12px + env(safe-area-inset-bottom)); border-radius: 16px 16px 0 0; border-left: 0; border-right: 0; border-bottom: 0;
    animation: ia-tv-sube .25s cubic-bezier(.2,.8,.3,1); }
  @keyframes ia-tv-sube { from { transform: translateY(24px); opacity: .4; } }
  @media (prefers-reduced-motion: reduce) { body.ia-isactrivia .modal-card { animation: none; } }
  body.ia-isactrivia .modal-top { flex: none; margin: 0 0 8px; gap: 8px; }
  body.ia-isactrivia .modal-points { font-family: 'Darker Grotesque', sans-serif; font-size: 22px; font-weight: 800; }
  body.ia-isactrivia .clue-text { flex: none; margin: 4px 0 12px; font-size: var(--tv-q, 21px); line-height: 1.35; overflow-wrap: break-word; }
  body.ia-isactrivia .options-grid { flex: none; margin-top: auto; gap: 8px; }
  body.ia-isactrivia .option-btn { min-height: 48px; padding: 8px 14px; border-radius: 12px; font-size: var(--tv-o, 15px); line-height: 1.25; }
  body.ia-isactrivia .explanation-box { flex: none; margin-top: 10px; padding-top: 8px; font-size: var(--tv-e, 14px); line-height: 1.4; }
  body.ia-isactrivia #explanation-text { margin: 0; }
  body.ia-isactrivia #continue-btn { width: 100%; min-height: 48px; margin-top: 10px; border-radius: 999px; font-size: 15px; }
  /* resultado */
  body.ia-isactrivia #summary-card .ia-tv-tablero { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  body.ia-isactrivia #summary-card .ia-tv-tablero .category-col { gap: 4px !important; }
  body.ia-isactrivia #summary-card .ia-tv-tablero .category-header { height: auto; min-height: 0; padding: 5px 4px !important; font-size: 9.5px !important; border-radius: 8px; }
  body.ia-isactrivia #summary-card .ia-tv-tablero .clue-cell { flex: none; height: 30px; font-size: 18px !important; border-radius: 8px; }
  `;

  function listo() { return typeof board !== 'undefined' && !!board; }
  function n() { return listo() ? Object.keys(answered).length : 0; }
  function puntos() { return Object.keys(answered).reduce(function (a, k) { return a + (answered[k].earned || 0); }, 0); }
  function aciertos() { return Object.keys(answered).filter(function (k) { return answered[k].correct; }).length; }
  var fmt = function (s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  /* encabezados: una sola letra para los 3 (12 a 7 px), la más grande con la que todos caben en 3 renglones */
  function cabe(e) { return e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1; }
  function ajustarTablero() {
    var g = document.getElementById('board-grid'), r = document.documentElement;
    if (!g || !g.clientHeight) return;
    var hs = g.querySelectorAll(':scope > .category-col > .category-header');
    if (!hs.length) return;
    for (var f = 12; f >= 7; f -= 0.5) {
      r.style.setProperty('--tv-hf', f + 'px');
      r.style.setProperty('--tv-hh', Math.ceil(f * 1.2 * 3 + 10) + 'px');
      if (Array.prototype.every.call(hs, cabe)) break;
    }
    var c = g.querySelector(':scope .clue-cell');
    if (c) r.style.setProperty('--tv-cf', Math.max(18, Math.min(40, Math.floor(Math.min(c.clientHeight * 0.5, c.clientWidth * 0.3)))) + 'px');
  }
  /* pregunta: si no cabe, baja primero la pregunta y luego opciones y explicación (nunca se corta) */
  function ajustarModal() {
    var bd = document.getElementById('modal-backdrop'), card = bd && bd.querySelector('.modal-card'), r = document.documentElement;
    if (!card || bd.classList.contains('hidden')) return;
    var q = 21, o = 15, e = 14, i = 0;
    var poner = function () { r.style.setProperty('--tv-q', q + 'px'); r.style.setProperty('--tv-o', o + 'px'); r.style.setProperty('--tv-e', e + 'px'); };
    var ok = function () {
      if (card.scrollHeight > card.clientHeight + 1) return false;
      return Array.prototype.every.call(card.querySelectorAll('.option-btn'), function (b) { return b.scrollWidth <= b.clientWidth + 1; });
    };
    poner();
    while (!ok() && i++ < 40) {
      if (q > 16) q -= 1; else if (o > 12) { o -= 0.5; e = Math.max(11, e - 0.5); } else if (q > 12) q -= 1; else break;
      poner();
    }
  }
  function tablero() {
    var x = document.getElementById('board-grid').cloneNode(true);
    x.removeAttribute('id'); x.className = 'ia-tv-tablero';
    x.querySelectorAll('button').forEach(function (b) { b.disabled = true; b.removeAttribute('onclick'); });
    return x;
  }

  APP.registrar({
    juego: 'isactrivia', nombre: 'ISACtrivia', gameId: 'jeopardy',
    anclas: ['.jeopardy-wrapper', '#board-grid', '#summary-card', '#modal-backdrop', '#clue-text', '#options-grid', '#explanation-box', '#continue-btn', '#date-select'],
    funciones: ['renderBoard', 'openModal', 'pickOption', 'loadBoard', 'shareResult'],
    bot: 'ia-tv-bot',
    css: css,
    dock: function () { return null; },
    fecha: function () { return listo() ? board.date : null; },
    esArchivo: function () { return listo() && board.date !== todayStr; },
    terminado: function () { return listo() && n() >= 12; },
    info: function () { return listo() ? board.day_theme : ''; },
    /* el juego no trae goToday: se carga hoy con el mismo selector de fecha del juego */
    irHoy: function () { var sel = document.getElementById('date-select'); sel.value = todayStr; loadBoard(todayStr); },
    contador: function () {
      if (!listo()) return null;
      if (n() >= 12) return [puntos(), 'PTS · ' + aciertos() + '/12 ✓'];
      return [puntos(), n() + '/12 · ' + fmt(elapsed)];
    },
    ayuda: function () {
      return '<p style="margin:0 0 6px">Tablero de 3 categorías con 4 casillas cada una (12 preguntas).</p><ul>' +
        '<li>Toca una casilla: sale la pregunta con sus opciones. Elige una; después ves la respuesta correcta y una explicación.</li>' +
        '<li>Acierto = los puntos de la casilla (200 a 800). Error = 0. La casilla ★ Daily Double vale el doble.</li>' +
        '<li>El reloj empieza al abrir la primera casilla y se detiene mientras lees la explicación. En el ranking, a igual puntaje gana el menor tiempo.</li>' +
        '<li>Puedes salir y volver: la partida se guarda en este aparato.</li></ul>';
    },
    instalar: function (app) {
      var marcarBot = function () { var b = document.querySelector('.game-header .isac-bot'); if (b && !b.id) b.id = 'ia-tv-bot'; };
      var _render = renderBoard, _open = openModal, _pick = pickOption;
      renderBoard = function () {
        _render.apply(this, arguments);
        try {
          marcarBot(); ajustarTablero();
          if (n() >= 12) app.resultado({ tituloDet: 'Tablero', extraDet: tablero(), ranking: ':has(#btn-refresh-jeop)' });
          app.refrescar();
        } catch (e) { console.warn('[isac-app] isactrivia', e); }
      };
      openModal = function () { _open.apply(this, arguments); try { ajustarModal(); app.refrescar(); } catch (e) {} };
      pickOption = function () { _pick.apply(this, arguments); try { ajustarModal(); } catch (e) {} };
      var r = 0, otra = function () { clearTimeout(r); r = setTimeout(function () { ajustarTablero(); ajustarModal(); }, 40); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.getElementById('board-grid'));
      window.addEventListener('resize', otra);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (listo()) renderBoard();
    }
  });
})();
