/* ISAC GAMES · adaptador de ISAC-Krillion para la capa de celular (hub/isac-app.js, etapa 1).
   Krillion ya trae su pantalla inmersiva (krillion_layout.js) durante el drive: aquí solo se alinea a la barra
   común (su barra de puntos/balón/strikes/tiempo queda debajo de la nuestra y su botón ← se esconde porque la
   barra común ya lo tiene). Además:
   - Portada (fase intro): cancha a todo el alto + tarjeta corta con «¡A jugar!»; las reglas pasan al menú ⋯
     «Cómo jugar» (mismo texto, armado con la skin del día).
   - Resultado: tarjeta de una pantalla (puntos, Compartir, guardar score, los 3 mejores y tu posición) y las
     jugadas con sus bombas posibles en la pestaña «Jugadas».
   Solo envuelve renderSummary: el motor, el reloj y el puntaje no cambian. */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-krillion .k-back { display: none !important; }
  /* Drive (v2026-12-02a): la cancha es el FONDO de toda la zona visible (debajo de la barra común y encima del
     teclado) y la barra de puntos, la pregunta y el dock flotan encima, semitransparentes, como en el Krillion
     original sobre el mar. Las 4 piezas comparten la misma celda de la cuadrícula: la escena ocupa todas las filas.
     El DIBUJO (svg) se acomoda en el hueco libre entre la pregunta y el dock (--ia-ksvgt / --ia-ksvgb, medidos en JS):
     así la cámara del juego encuadra la jugada completa y nada queda tapado; el resto lleva el fondo verde del juego. */
  body.ia-krillion.kr-imm .wrapper { top: calc(var(--kvt, 0px) + var(--ia-top, 44px)) !important; height: calc(var(--kvh, 100dvh) - var(--ia-top, 44px)) !important;
    max-width: 600px !important; padding: 0 !important; gap: 0 !important; grid-template-rows: auto auto minmax(0, 1fr) auto !important;
    grid-template-columns: minmax(0, 1fr) !important; grid-template-areas: none !important; }
  body.ia-krillion.kr-imm .play-area { grid-area: 1 / 1 / -1 / 2 !important; z-index: auto; }
  body.ia-krillion.kr-imm .field-card { border-radius: 0 !important; border: 0 !important; box-shadow: none !important; }
  body.ia-krillion.kr-imm #field-svg { border-radius: 0 !important; position: absolute; left: 0; right: 0; top: var(--ia-ksvgt, 0px);
    height: calc(100% - var(--ia-ksvgt, 0px) - var(--ia-ksvgb, 0px)) !important; }
  body.ia-krillion.kr-imm .field-info { display: none !important; }
  body.ia-krillion.kr-imm .k-bar { grid-area: 1 / 1 / 2 / 2 !important; z-index: 3; margin: 6px 8px 0; align-self: start; }
  body.ia-krillion.kr-imm .k-stat { background: rgba(255, 255, 255, .82); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); border-color: rgba(226, 232, 240, .7); }
  body.ia-krillion.kr-imm .k-prompt { grid-area: 2 / 1 / 3 / 2 !important; z-index: 3; margin: 6px 8px 0; align-self: start;
    background: rgba(255, 255, 255, .84); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); border-color: rgba(226, 232, 240, .7);
    box-shadow: 0 4px 14px rgba(15, 23, 42, .18); }
  body.ia-krillion.kr-imm .k-prompt.wait { opacity: .7; }
  body.ia-krillion.kr-imm .k-dock { grid-area: 4 / 1 / 5 / 2 !important; z-index: 3; margin: 0 8px max(8px, env(safe-area-inset-bottom)); align-self: end;
    background: rgba(255, 255, 255, .9); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
  /* el aviso de cada jugada sale justo arriba del dock (no tapa la animación) */
  body.ia-krillion.kr-imm .toast-bar { top: auto !important; bottom: calc(var(--ia-ksvgb, 96px) + 6px); }
  /* teclado abierto (poco alto): barra de puntos y pregunta más compactas, sin quitar texto */
  @media (max-height: 560px) {
    body.ia-krillion.kr-imm .k-bar { margin-top: 4px; }
    body.ia-krillion.kr-imm .k-stat { padding: 1px 4px; border-radius: 8px; }
    body.ia-krillion.kr-imm .k-stat small { font-size: .5rem; }
    body.ia-krillion.kr-imm .k-stat b { font-size: 1rem; }
    body.ia-krillion.kr-imm .k-prompt { margin-top: 4px; padding: 4px 9px; }
    body.ia-krillion.kr-imm .k-prompt .round-tag { display: none; }
    body.ia-krillion.kr-imm .k-q { font-size: .86rem; line-height: 1.2; }
    body.ia-krillion.kr-imm .k-dock { padding: 6px; margin-bottom: 6px; }
    body.ia-krillion.kr-imm .k-dock .tries { margin-top: 3px; }
    /* el aviso pasa arriba, sobre la barra de puntos: abajo taparía la jugada */
    body.ia-krillion.kr-imm .toast-bar { top: 2px !important; bottom: auto !important; z-index: 6; }
    body.ia-krillion.kr-imm .toast-msg { font-size: .8rem; padding: .35rem .8rem; }
  }
  body.ia-krillion:not(.kr-imm) .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px)); max-width: 600px; margin: 0 auto; box-sizing: border-box;
    padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; overflow: hidden; }
  body.ia-krillion:not(.kr-imm) #legend, body.ia-krillion:not(.kr-imm) #field-info { display: none !important; }
  body.ia-krillion:not(.kr-imm) .play-area { flex: 1; min-height: 0; display: flex; flex-direction: column-reverse; gap: 8px; }
  body.ia-krillion:not(.kr-imm) .play-area > div:not(.field-col) { flex: none; }
  body.ia-krillion:not(.kr-imm) .field-col { flex: 1; min-height: 0; max-width: none; display: flex; flex-direction: column; position: static; }
  body.ia-krillion:not(.kr-imm) .field-card { flex: 1; min-height: 0; margin: 0; padding: 0; overflow: hidden; }
  body.ia-krillion:not(.kr-imm) #field-svg { width: 100%; height: 100%; aspect-ratio: auto !important; }
  body.ia-krillion:not(.kr-imm) #stage .card { margin: 0; padding: 12px 14px; }
  body.ia-krillion:not(.kr-imm) #stage .card h2 { font-size: 1.15rem; margin: 0 0 4px; }
  body.ia-krillion:not(.kr-imm) #stage .card p { font-size: .88rem; line-height: 1.35; margin: 0 0 10px; }
  body.ia-krillion:not(.kr-imm) #stage .rules { display: none; }
  body.ia-krillion:not(.kr-imm) #stage .btn-primary { width: 100%; min-height: 48px; }
  body.ia-krillion:not(.kr-imm) #toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 10px);
    margin: 0; min-height: 0; width: max-content; max-width: 92vw; pointer-events: none; }
  body.ia-krillion #summary-card .recap-list { margin: 0; padding-left: 0; list-style: none; font-size: .86rem; line-height: 1.35; }
  body.ia-krillion #summary-card .recap-list li { padding: 6px 0; border-bottom: 1px solid #eef2f6; }
  `;
  function hoy() { return window.ISAC_PROGRESO && ISAC_PROGRESO.hoy ? ISAC_PROGRESO.hoy() : todayStr; }
  function listo() { return typeof puzzle !== 'undefined' && puzzle && typeof st !== 'undefined' && st && typeof SK !== 'undefined' && SK; }

  APP.registrar({
    juego: 'krillion', nombre: 'Krillion', gameId: 'krillion',
    anclas: ['.wrapper', '.play-area', '#field-svg', '#stage', '#summary-card', '#date-select', '#toast-bar', '#k-bar', '#k-dock'],
    funciones: ['renderAll', 'renderSummary', 'isDone', 'calcScore'],
    css: css,
    fecha: function () { return listo() ? puzzle.date : null; },
    esArchivo: function () { return listo() && puzzle.date !== hoy(); },
    terminado: function () { return listo() && isDone(); },
    deporte: function () { return listo() ? SK.nombre : null; },
    info: function () { return listo() && st.phase === 'intro' ? 'Tema: ' + puzzle.theme : ''; },
    contador: function () {
      if (!listo()) return null;
      if (isDone()) return [calcScore(), 'PTS'];
      if (st.phase === 'intro') return [ROUNDS, 'JUGADAS'];
      return [(st.round + 1) + '/' + ROUNDS, 'JUGADA'];
    },
    ayuda: function () {
      if (!listo()) return '';
      return '<p style="margin:0 0 6px">' + SK.intro(SK) + '</p><ul>' +
        '<li>' + ROUNDS + ' jugadas con <b>' + ROUND_SECONDS + ' segundos</b> y <b>' + TRIES + ' intentos</b> cada una. Una respuesta que no está en la lista gasta un intento.</li>' +
        '<li>Sin intentos: ' + SK.fail.inc.name.toLowerCase() + '. Sin tiempo: ' + SK.fail.sack.name.toLowerCase() + '. Con ' + MAX_STRIKES + ' fallas se acaba el reto y no entra al ranking.</li>' +
        '<li>Puntos: T1 a T5 = 20 a 100 según lo nicho de tu respuesta, + bono de tiempo (+1 por cada 3 s sobrantes, máx. +10) + el bono del deporte.</li></ul>';
    },
    instalar: function (app) {
      /* renderSummary lo llaman renderAll y el botón «Actualizar ranking» del juego (refreshBoard) */
      var _renderSummary = renderSummary;
      renderSummary = function () {
        _renderSummary.apply(this, arguments);
        try {
          if (isDone()) app.resultado({ tituloDet: 'Jugadas', detalles: '.recap-list' });
          app.refrescar();
        } catch (e) { console.warn('[isac-app] krillion', e); }
      };
      /* hueco libre entre la pregunta y el dock: ahí va el dibujo de la cancha (y el aviso, justo arriba del dock) */
      var wrap = document.querySelector('.wrapper'), dock = document.getElementById('k-dock'), prompt = document.getElementById('k-prompt'),
        root = document.documentElement;
      function hueco() {
        if (!document.body.classList.contains('kr-imm') || !prompt.offsetHeight || !dock.offsetHeight) return;
        root.style.setProperty('--ia-ksvgt', (prompt.offsetTop + prompt.offsetHeight + 4) + 'px');
        root.style.setProperty('--ia-ksvgb', Math.max(0, wrap.clientHeight - dock.offsetTop + 4) + 'px');
      }
      if (wrap && dock && prompt && window.ResizeObserver) {
        var ro = new ResizeObserver(hueco);
        [wrap, dock, prompt].forEach(function (n) { ro.observe(n); });
        new MutationObserver(hueco).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      }
      if (listo()) renderAll();   // si el juego ya pintó antes de cargar la capa
    }
  });
})();
