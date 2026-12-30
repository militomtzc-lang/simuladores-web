/* ISAC GAMES · adaptador de Missing XI para la capa de celular (hub/isac-app.js; v2026-12-02f).
   Pantalla: barra (encontrados, vidas y tiempo) / franja con el partido / cancha COMPLETA que usa todo el alto que
   queda / dock abajo / teclado ISAC. Como en ISAC-Grid, el teclado ISAC se queda toda la partida y el dock tiene alto
   fijo, así la cancha nunca cambia de tamaño (no brinca): sin posición elegida el dock trae la descripción del
   partido; al tocar una posición es el panel del juego (posición, 3 pistas, campo y Confirmar), y la pista revelada
   sale HACIA ARRIBA del dock, encima de la cancha. La alineación nunca se deforma: cada línea sigue en su renglón y,
   si no cabe, se achican los círculos y la letra (nunca se corta un nombre).
   Al terminar, la tarjeta de resultado sale en una pantalla y la alineación completa va en la pestaña «Alineación».
   Solo envuelve renderField y showSummary (mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var DOCK = 136;   // alto fijo del dock con el teclado ISAC (panel completo: posición, pistas y campo)
  var css = `
  body.ia-missing-xi #archiveBanner, body.ia-missing-xi .progress-wrap, body.ia-missing-xi .attempts-row { display: none !important; }
  body.ia-missing-xi .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto;
    box-sizing: border-box; padding: 8px 8px 6px; display: flex; flex-direction: column; overflow: hidden; }
  body.ia-missing-xi.ia-tec-on .wrapper { height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-tec, 0px) - ${DOCK}px); }
  body.ia-missing-xi .field-container { flex: 1; min-height: 0 !important; margin: 0 !important; border-radius: 14px; }
  body.ia-missing-xi .field-grid { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 6px 4px; gap: 0; }
  body.ia-missing-xi .field-row { flex: 1 1 0; min-height: 0; display: flex; flex-wrap: nowrap; justify-content: space-evenly; align-items: flex-start; gap: 2px; overflow: hidden; }
  body.ia-missing-xi .player-slot { flex: 0 1 76px; width: auto; min-width: 0; gap: 2px; touch-action: manipulation; margin-top: var(--mx-off, 0px); }
  body.ia-missing-xi .slot-circle { flex: none; width: var(--mx-c, 46px); height: var(--mx-c, 46px); font-size: calc(var(--mx-c, 46px) * .4) !important;
    transition-property: border-color, background-color, box-shadow; }   /* sin animar el tamaño: se mide al momento */
  body.ia-missing-xi .slot-circle.blank::after { font-size: calc(var(--mx-c, 46px) * .5); }
  body.ia-missing-xi .slot-circle.blank + .slot-name { display: none; }   /* el «?» ya está en el círculo */
  body.ia-missing-xi .slot-name, body.ia-missing-xi .slot-pos { font-size: var(--mx-f, 10px) !important; line-height: 1.1; max-width: 100%;
    text-align: center; overflow-wrap: normal; word-break: normal; hyphens: manual; }
  /* dock: descripción del partido (sin posición elegida) o el panel del juego; se pega encima del teclado ISAC */
  body.ia-missing-xi #contextBox, body.ia-missing-xi #answerPanel.visible { position: fixed; left: 0; right: 0; z-index: 40; margin: 0 auto; max-width: 600px;
    top: calc(var(--ia-vt, 0px) + var(--ia-vh, 100dvh) - var(--ia-tec, 0px)); transform: translateY(-100%); box-sizing: border-box;
    background: #fff; border: 0; border-top: 1px solid #e2e8f0; border-radius: 14px 14px 0 0; box-shadow: 0 -4px 16px rgba(15,23,42,.07); animation: none; }
  body.ia-missing-xi:not(.ia-tec-on) #contextBox, body.ia-missing-xi:not(.ia-tec-on) #answerPanel.visible { padding-bottom: calc(8px + env(safe-area-inset-bottom)) !important; }
  body.ia-missing-xi.ia-tec-on #contextBox, body.ia-missing-xi.ia-tec-on #answerPanel.visible { height: ${DOCK}px; }
  body.ia-missing-xi #contextBox { padding: 8px 12px; font-size: .8rem; line-height: 1.35; overflow-y: auto; overscroll-behavior: contain; }
  body.ia-missing-xi #contextBox::before { content: 'Toca una posición de la cancha para adivinar al jugador'; display: block; text-align: center;
    font-size: .84rem; font-weight: 700; color: #00593f; margin-bottom: 4px; }
  body.ia-missing-xi.ia-mx-pick #contextBox { display: none !important; }
  body.ia-missing-xi #answerPanel.visible { padding: 8px 10px 6px; display: flex; flex-direction: column; gap: 6px; border-top: 3px solid #00593f; }
  body.ia-missing-xi .panel-header { margin: 0; padding-right: 40px; min-height: 22px; }
  body.ia-missing-xi .panel-header > div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; }
  body.ia-missing-xi .panel-header button { position: absolute; right: 2px; top: 2px; width: 44px; height: 44px; border-radius: 10px; }
  body.ia-missing-xi .hint-row { margin: 0; flex-wrap: nowrap; gap: 6px; }
  body.ia-missing-xi .hint-btn { flex: 1; min-width: 0; min-height: 36px; padding: 0 4px; font-size: .74rem; white-space: nowrap; }
  body.ia-missing-xi .hint-text.visible { position: absolute; left: 8px; right: 8px; bottom: 100%; margin: 0 0 6px; z-index: 1; font-size: .84rem; line-height: 1.35;
    box-shadow: 0 4px 14px rgba(15,23,42,.14); max-height: 30vh; overflow-y: auto; }
  body.ia-missing-xi .search-row { margin: 0; gap: 6px; }
  body.ia-missing-xi .search-input { padding: .6rem .8rem; min-width: 0; }
  body.ia-missing-xi .btn-submit { min-height: 44px; padding: 0 14px; }
  body.ia-missing-xi .toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 10px);
    margin: 0; min-height: 0; width: max-content; max-width: 92vw; pointer-events: none; }
  /* tarjeta de resultado (la capa la muestra en una pantalla; el juego la oculta con style="display:none") */
  body.ia-missing-xi #summaryCard:not([style*="none"]) { display: flex !important; }
  body.ia-missing-xi #summaryCard .summary-title { font-size: 1.5rem; margin: 6px 0 0 !important; }
  body.ia-missing-xi #summaryCard .summary-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  body.ia-missing-xi #summaryCard .stat-box { padding: 6px 2px; }
  body.ia-missing-xi #summaryCard .stat-val { font-size: 1.45rem; }
  body.ia-missing-xi #summaryCard .stat-lbl { font-size: .62rem; }
  body.ia-missing-xi #summaryCard .summary-answer-list { gap: 4px; }
  body.ia-missing-xi #summaryCard .answer-row { gap: 6px; padding: 5px 8px; font-size: .8rem; }
  body.ia-missing-xi #summaryCard .answer-row .status-icon { text-align: right; font-size: .95rem; }
  `;

  function listo() { return typeof puzzle !== 'undefined' && !!puzzle && typeof slotStates !== 'undefined'; }
  function hoy() { return window.ISAC_PROGRESO && ISAC_PROGRESO.hoy ? ISAC_PROGRESO.hoy() : todayStr; }
  function fmt(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  /* reset 2027: solo cuentan los 4 por adivinar; con el juego anterior (sin porAdivinar) cuentan todos */
  function meta() { return typeof porAdivinar === 'function' ? porAdivinar() : puzzle.positions; }
  function aciertos() { return listo() ? meta().filter(function (p) { return slotStates[p.id] && slotStates[p.id].correct; }).length : 0; }
  function abierto() { var p = document.getElementById('answerPanel'); return !!p && p.classList.contains('visible'); }

  /* círculos y letra de la cancha: bajan hasta que todos los renglones caben y ningún nombre se corta */
  function ajustarCancha() {
    var g = document.getElementById('fieldGrid'), r = document.documentElement;
    if (!g || !g.children.length) return;
    var c = 46, f = 10.5, i = 0;
    var poner = function () { r.style.setProperty('--mx-c', c + 'px'); r.style.setProperty('--mx-f', f + 'px'); };
    var ancho = function () { return Array.prototype.some.call(g.querySelectorAll('.slot-name, .slot-pos'), function (t) { return t.offsetParent && t.scrollWidth > t.clientWidth + 1; }); };
    var alto = function () {   // el renglón centra al jugador: lo que sobra no cuenta en scrollHeight, se mide cada jugador
      return Array.prototype.some.call(g.children, function (t) {
        return Array.prototype.some.call(t.children, function (s) { return s.offsetHeight > t.clientHeight + 1; });
      });
    };
    Array.prototype.forEach.call(g.children, function (t) { t.style.setProperty('--mx-off', '0px'); });
    poner();
    while (i++ < 60) {
      var an = ancho(), al = !an && alto();
      if (!an && !al) break;
      if (an && f > 7.5) f -= 0.5;
      else if (c > 18) c -= 2;
      else if (f > 7.5) f -= 0.5;
      else break;
      poner();
    }
    /* los círculos de una línea quedan a la misma altura aunque un nombre ocupe 2 renglones: el renglón se centra con su jugador más alto */
    Array.prototype.forEach.call(g.children, function (t) {
      var m = 0;
      Array.prototype.forEach.call(t.children, function (s) { m = Math.max(m, s.offsetHeight); });
      t.style.setProperty('--mx-off', Math.max(0, Math.floor((t.clientHeight - m) / 2)) + 'px');   // margen del jugador: no cambia el alto del renglón
    });
  }

  /* la pista sale arriba del dock; si la posición elegida está en la mitad de abajo de la cancha (la taparía),
     se pasa arriba de la cancha, debajo de donde sale el aviso del juego */
  function posPista() {
    var h = document.getElementById('hintText'), pn = document.getElementById('answerPanel');
    if (!h || !pn) return;
    h.style.removeProperty('bottom');
    if (!abierto() || !h.classList.contains('visible') || typeof selectedSlot === 'undefined' || !selectedSlot) return;
    var s = document.querySelector('.player-slot[data-id="' + selectedSlot + '"]'), fc = document.querySelector('.field-container');
    if (!s || !fc) return;
    var f = fc.getBoundingClientRect(), sr = s.getBoundingClientRect();
    if (sr.top + sr.height / 2 < f.top + f.height / 2) return;
    var x = pn.getBoundingClientRect().top - f.top - 46 - h.offsetHeight - 6;   // 46: debajo del aviso del juego (arriba de la cancha)
    if (x > 0) h.style.setProperty('bottom', 'calc(100% + ' + Math.round(x) + 'px)');
  }

  APP.registrar({
    juego: 'missing-xi', nombre: 'Missing XI', gameId: 'missing_xi',
    tarjeta: { id: 'summaryCard', visible: '#summaryCard:not([style*="none"])' },
    fechas: 'dateSel', bot: 'isacbot',
    irHoy: function () { loadPuzzle(hoy()); },
    anclas: ['.wrapper', '#fieldGrid', '.field-container', '#answerPanel', '#answerInput', '#contextBox', '#hintText', '#summaryCard', '#dateSel', '.toast-bar'],
    funciones: ['loadPuzzle', 'renderField', 'selectSlot', 'closePanel', 'submitAnswer', 'showSummary'],
    css: css,
    dock: function () { return document.getElementById(abierto() ? 'answerPanel' : 'contextBox'); },
    fecha: function () { return listo() ? currentDate : null; },
    esArchivo: function () { return listo() && currentDate !== hoy(); },
    terminado: function () { return listo() && gameOver; },
    deporte: function () { return listo() ? puzzle.sport : null; },
    info: function () { return listo() ? puzzle.theme : ''; },
    contador: function () {
      if (!listo()) return null;
      var t = meta().length;
      if (gameOver) return [score, 'PTS · ' + aciertos() + '/' + t];
      return [aciertos() + '/' + t, '❤'.repeat(Math.max(0, MAX_WRONG - wrongAttempts)) + '♡'.repeat(Math.min(MAX_WRONG, wrongAttempts)) + ' · ' + fmt(timerSecs)];
    },
    ayuda: function () {
      var ctx = listo() ? '<p style="margin:8px 0 0;font-size:13px;color:#64748b"><b>' + APP.esc(puzzle.theme) + '</b> — ' + APP.esc(puzzle.context) + '</p>' : '';
      return '<p style="margin:0 0 6px">Adivina a los jugadores que faltan en la alineación, uno a la vez.</p><ul>' +
        '<li>Toca una posición de la cancha, escribe el nombre o el apellido del jugador (no importan los acentos ni un error de dedo) y toca <b>Confirmar</b> (o <b>Enviar</b>).</li>' +
        '<li>Cada acierto vale 100 puntos. Las pistas lo bajan: con 1 pista 95, con 2 85 y con 3 70.</li>' +
        '<li>Tienes 5 vidas: cada nombre equivocado gasta una. Se termina al completar la alineación o al acabarse las vidas.</li></ul>' + ctx;
    },
    instalar: function (app) {
      var r = 0, otra = function () { clearTimeout(r); r = setTimeout(ajustarCancha, 60); };
      function marcar() { document.body.classList.toggle('ia-mx-pick', abierto()); app.medir(); posPista(); }
      var _renderField = renderField;
      renderField = function () {
        _renderField.apply(this, arguments);
        try { ajustarCancha(); } catch (e) { console.warn('[isac-app] missing-xi', e); }
      };
      var _showSummary = showSummary;
      showSummary = function () {
        var x = _showSummary.apply(this, arguments);
        try {
          window.scrollTo(0, 0);
          app.resultado({ detalles: '.summary-answer-list', tituloDet: 'Alineación', ranking: '.mx-board-header' });
        } catch (e) { console.warn('[isac-app] missing-xi', e); }
        return x;
      };
      /* el panel se abre/cierra desde selectSlot, closePanel, endGame y loadPuzzle: se sigue su clase */
      var pn = document.getElementById('answerPanel'), g = document.getElementById('fieldGrid');
      if (window.MutationObserver) {
        new MutationObserver(marcar).observe(pn, { attributes: true, attributeFilter: ['class'] });
        new MutationObserver(otra).observe(g, { childList: true, subtree: true, characterData: true });
        new MutationObserver(posPista).observe(document.getElementById('hintText'), { attributes: true, attributeFilter: ['class'] });
      }
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.querySelector('.field-container'));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (app.teclado) app.teclado({
        input: function () { return abierto() ? document.getElementById('answerInput') : null; },
        activo: function () { return listo() && !gameOver; }   // toda la partida, aunque no haya posición elegida
      });
      marcar();
      if (listo()) {
        ajustarCancha();
        if (gameOver) app.resultado({ detalles: '.summary-answer-list', tituloDet: 'Alineación', ranking: '.mx-board-header' });
      }
    }
  });
})();
