/* ISAC GAMES · adaptador de ISAC-Grid para la capa de celular (hub/isac-app.js; v2026-12-02e).
   Pantalla: barra (aciertos, intentos y tiempo) / franja con la liga / cuadrícula 3×3 con sus encabezados, que usa
   todo el alto que queda / dock abajo / teclado ISAC. Como en Krillion, el teclado ISAC se queda TODA la partida y el
   dock tiene alto fijo, así la cuadrícula nunca cambia de tamaño (no brinca): sin casilla elegida el dock dice
   «Toca una casilla» y trae «Terminar»; al tocar una casilla es el buscador (la pregunta y el campo), y las
   sugerencias salen HACIA ARRIBA del campo (regla 5 del plan), encima de la cuadrícula. «✕» cierra el buscador.
   Con el teclado del iPhone (opción del menú ⋯) el dock se mide y la cuadrícula usa lo que queda, como antes.
   Los textos de encabezados y casillas nunca se cortan: si no caben, se achica la letra de ESE elemento.
   Al terminar, la tarjeta de resultado sale en una pantalla y el repaso de las 9 casillas va en la pestaña «Casillas».
   Solo envuelve renderAll y openPicker (mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-grid .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto;
    box-sizing: border-box; padding: 8px 8px 6px; display: flex; flex-direction: column; overflow: hidden; }
  body.ia-grid.ia-tec-on .wrapper { height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-tec, 0px) - 104px); }
  body.ia-grid.ia-tec-on #controls:not(.hidden), body.ia-grid.ia-tec-on #picker:not(.hidden) { min-height: 104px; }
  body.ia-grid #theme-pill, body.ia-grid #data-note, body.ia-grid #controls .note { display: none !important; }
  body.ia-grid #grid { flex: 1; min-height: 0; margin: 0; gap: 5px; grid-template-columns: minmax(0, .95fr) repeat(3, minmax(0, 1.3fr));
    grid-template-rows: minmax(34px, .62fr) repeat(3, minmax(0, 1fr)); }
  body.ia-grid #grid .hdr { min-height: 0; height: 100%; padding: 2px 3px; font-size: 12px; line-height: 1.12; overflow: hidden; border-radius: 9px;
    overflow-wrap: normal; word-break: normal; hyphens: manual; }
  body.ia-grid #grid .corner { font-size: 1.15rem; min-height: 0; overflow: hidden; }
  body.ia-grid #grid .cell { aspect-ratio: auto; min-height: 0; height: 100%; padding: 2px; font-size: 12px; line-height: 1.12; overflow: hidden;
    border-radius: 10px; touch-action: manipulation; overflow-wrap: normal; word-break: normal; }
  body.ia-grid #grid .cell .pct { font-size: .62rem; margin-top: 1px; }
  body.ia-grid #grid .cell:hover:not(:disabled) { transform: none; }
  /* dock: Terminar (sin casilla elegida) o el buscador (con casilla elegida); se pega encima del teclado ISAC */
  body.ia-grid #controls:not(.hidden), body.ia-grid #picker:not(.hidden) { position: fixed; left: 0; right: 0; z-index: 40; margin: 0 auto; max-width: 600px;
    top: calc(var(--ia-vt, 0px) + var(--ia-vh, 100dvh) - var(--ia-tec, 0px)); transform: translateY(-100%); box-sizing: border-box;
    background: #fff; border: 0; border-top: 1px solid #e2e8f0; border-radius: 14px 14px 0 0; box-shadow: 0 -4px 16px rgba(15,23,42,.07); animation: none; }
  body.ia-grid:not(.ia-tec-on) #controls:not(.hidden), body.ia-grid:not(.ia-tec-on) #picker:not(.hidden) { padding-bottom: calc(8px + env(safe-area-inset-bottom)) !important; }
  body.ia-grid #controls:not(.hidden) { padding: 8px 10px; display: flex; flex-direction: column; justify-content: center; align-items: stretch; gap: 6px; }
  body.ia-grid.ia-tec-on #controls::before { content: 'Toca una casilla para elegir a un jugador'; text-align: center; font-size: .84rem; font-weight: 600; color: #475569; }
  body.ia-grid #controls .btn-sec { width: 100%; min-height: 46px; }
  body.ia-grid.ia-grid-pick #controls { display: none !important; }
  body.ia-grid #picker:not(.hidden) { padding: 8px 10px 6px; display: flex; flex-direction: column; gap: 6px; border-top: 3px solid #00593f; }
  body.ia-grid #picker .q { order: 1; margin: 0; padding-right: 44px; font-size: .84rem; line-height: 1.3; min-height: 34px; display: block; }
  body.ia-grid #picker .sugs { order: 2; margin: 0; max-height: 122px; overflow-y: auto; overscroll-behavior: contain; gap: 4px; }
  body.ia-grid #picker .sugs:empty { display: none; }
  body.ia-grid #picker .sugs button { min-height: 38px; padding: 6px 10px; font-size: .9rem; }
  body.ia-grid #picker .text-input { order: 3; padding: .6rem .8rem; }
  body.ia-grid #picker .ia-cerrar { position: absolute; right: 4px; top: 4px; width: 44px; height: 44px; border: 0; background: none; color: #475569;
    font: 700 20px/1 'Sora', system-ui, sans-serif; cursor: pointer; border-radius: 10px; }
  body.ia-grid #picker .ia-cerrar:active { background: #f1f5f9; }
  body.ia-grid #toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 10px);
    margin: 0; min-height: 0; width: max-content; max-width: 92vw; pointer-events: none; }
  `;

  function hoy() { return window.ISAC_PROGRESO && ISAC_PROGRESO.hoy ? ISAC_PROGRESO.hoy() : todayStr; }
  function listo() { return typeof puzzle !== 'undefined' && puzzle && typeof st !== 'undefined' && st; }
  function fmt(s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function abierto() { var p = document.getElementById('picker'); return !!p && !p.classList.contains('hidden'); }

  /* letra de encabezados y casillas: baja de medio en medio hasta que el texto cabe completo (mín. 8 px) */
  function ajustarTextos() {
    document.querySelectorAll('#grid .hdr, #grid .cell.ok, #grid .cell.miss').forEach(function (t) {
      var fs = 12;
      t.style.setProperty('font-size', fs + 'px', 'important');
      while (fs > 8 && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1)) {
        fs -= 0.5;
        t.style.setProperty('font-size', fs + 'px', 'important');
      }
    });
  }

  APP.registrar({
    juego: 'grid', nombre: 'ISAC-Grid', gameId: 'grid',
    anclas: ['.wrapper', '#grid', '#picker', '#controls', '#summary-card', '#date-select', '#toast-bar'],
    funciones: ['renderAll', 'renderGrid', 'openPicker', 'closePicker', 'hits'],
    css: css,
    dock: function () { return document.getElementById(abierto() ? 'picker' : 'controls'); },
    fecha: function () { return listo() ? puzzle.date : null; },
    esArchivo: function () { return listo() && puzzle.date !== hoy(); },
    terminado: function () { return listo() && st.done; },
    deporte: function () { return null; },   // sale de la liga del reto (isac-progreso.js) o de status.json
    info: function () { return listo() ? 'Liga: ' + puzzle.theme : ''; },
    contador: function () {
      if (!listo()) return null;
      if (st.done) return [st.score, 'PTS · ' + hits() + '/9'];
      return [hits() + '/9', st.tries + ' INTENTOS · ' + fmt(st.elapsed)];
    },
    ayuda: function () {
      var nota = listo() && puzzle.note ? '<p style="margin:8px 0 0;font-size:13px;color:#64748b">' + APP.esc(puzzle.note) + '</p>' : '';
      return '<p style="margin:0 0 6px">Llena la cuadrícula: cada casilla pide un jugador que cumpla su fila y su columna.</p><ul>' +
        '<li>Toca una casilla, escribe un nombre y elige una sugerencia (o <b>Enviar</b> para la primera).</li>' +
        '<li>9 intentos para 9 casillas; un jugador solo se usa una vez. Los equipos cuentan con toda su historia.</li>' +
        '<li>Entre menos gente elija a tu jugador en esa casilla, más puntos (10 a 100 por casilla).</li>' +
        '<li><b>Terminar</b> cierra la partida con lo que lleves.</li></ul>' + nota;
    },
    instalar: function (app) {
      var _openPicker = openPicker;
      openPicker = function () {
        _openPicker.apply(this, arguments);
        try {
          var pk = document.getElementById('picker');
          if (pk && !pk.querySelector('.ia-cerrar')) {
            var x = document.createElement('button');
            x.type = 'button'; x.className = 'ia-cerrar'; x.textContent = '✕'; x.setAttribute('aria-label', 'Cerrar buscador');
            x.onclick = function () { closePicker(); };
            pk.appendChild(x);
          }
          marcar();
        } catch (e) { console.warn('[isac-app] grid', e); }
      };
      var _renderAll = renderAll;
      renderAll = function () {
        _renderAll.apply(this, arguments);
        try {
          ajustarTextos(); marcar();
          if (st.done) app.resultado({ detalles: '.recap', tituloDet: 'Casillas' });
        } catch (e) { console.warn('[isac-app] grid', e); }
      };
      /* el buscador se abre/cierra también desde choose() y closePicker(): se sigue su clase */
      var pk = document.getElementById('picker'), grid = document.getElementById('grid');
      function marcar() { document.body.classList.toggle('ia-grid-pick', abierto()); app.medir(); }
      if (window.MutationObserver) {
        new MutationObserver(marcar).observe(pk, { attributes: true, attributeFilter: ['class'] });
        new MutationObserver(function () { ajustarTextos(); }).observe(grid, { childList: true });
      }
      var t = 0, otra = function () { clearTimeout(t); t = setTimeout(ajustarTextos, 60); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(grid);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (app.teclado) app.teclado({
        input: function () { return abierto() ? document.getElementById('pick-input') : null; },   // el juego deja el campo viejo oculto
        activo: function () { return listo() && !st.done; }   // toda la partida, aunque no haya casilla elegida
      });
      if (listo()) renderAll();   // si el juego ya pintó antes de cargar la capa
    }
  });
})();
