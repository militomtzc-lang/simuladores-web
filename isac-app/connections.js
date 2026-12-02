/* ISAC GAMES · adaptador de ISAC-Connections para la capa de celular (hub/isac-app.js, etapa 1).
   Orden probado del género, con la identidad de ISAC: barra (errores y tiempo) / franja con el tema /
   tablero 4×4 que usa todo el alto que queda (los grupos resueltos ocupan su renglón) / dock fijo abajo con
   los puntitos de vidas y Mezclar · Limpiar · Enviar. Los nombres largos se acomodan en 2 renglones y, si no
   caben, se achica la letra de ESA ficha (nunca se cortan). Al terminar, la tarjeta de resultado sale en una
   pantalla y los 4 grupos con su explicación van en la pestaña "Grupos".
   Solo envuelve renderAll y renderSummary (el juego sigue igual: mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-connections .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto; box-sizing: border-box;
    padding: 8px 10px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); gap: 7px; overflow: hidden; }
  body.ia-connections #solved-stack, body.ia-connections #board-grid { display: contents; }
  body.ia-connections .group-banner { grid-column: 1 / -1; min-height: 0; margin: 0; padding: 4px 10px; display: flex; flex-direction: column;
    justify-content: center; gap: 2px; overflow: hidden; border-radius: 12px; }
  body.ia-connections .group-title { font-size: .9rem; font-weight: 800; line-height: 1.15; margin: 0; }
  body.ia-connections .group-items { font-size: .8rem; line-height: 1.2; margin: 0; }
  body.ia-connections .group-exp { font-size: .7rem; line-height: 1.2; margin: 0; opacity: .85; }
  body.ia-connections .tile { min-height: 0 !important; height: 100%; margin: 0; padding: 4px 3px !important; font-size: 14px !important; line-height: 1.12;
    white-space: normal; overflow-wrap: normal; word-break: normal; hyphens: manual; overflow: hidden; border-radius: 10px;
    display: flex; align-items: center; justify-content: center; text-align: center; touch-action: manipulation; }
  body.ia-connections #controls-area:not(.hidden) { position: fixed; left: 0; right: 0; z-index: 40; top: calc(var(--ia-vt, 0px) + var(--ia-vh, 100dvh));
    transform: translateY(-100%); max-width: 600px; margin: 0 auto; background: #fff; border-top: 1px solid #e2e8f0; box-shadow: 0 -4px 16px rgba(15,23,42,.06);
    padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); box-sizing: border-box; }
  body.ia-connections .mistakes-bar { margin: 0 0 8px; font-size: .8rem; }
  body.ia-connections .controls-row { flex-wrap: nowrap; gap: 8px; }
  body.ia-connections .controls-row button { flex: 1; min-height: 46px; padding: 0 6px; font-size: .86rem; white-space: nowrap; }
  body.ia-connections #toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 10px);
    margin: 0; min-height: 0; width: max-content; max-width: 92vw; pointer-events: none; }
  body.ia-connections .ia-grupos { display: flex; flex-direction: column; gap: 6px; }
  body.ia-connections .ia-grupos .group-banner { padding: 8px 10px; }
  `;

  function hoy() { return window.ISAC_PROGRESO && ISAC_PROGRESO.hoy ? ISAC_PROGRESO.hoy() : todayStr; }
  function haypuzzle() { return typeof puzzle !== 'undefined' && puzzle; }
  function fmt(s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

  /* letra de cada ficha: empieza en 14 px y baja de medio en medio hasta que el texto cabe completo (mín. 9 px) */
  function ajustarFichas() {
    document.querySelectorAll('#board-grid .tile').forEach(function (t) {
      var fs = 14;
      t.style.setProperty('font-size', fs + 'px', 'important');
      while (fs > 9 && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1)) {
        fs -= 0.5;
        t.style.setProperty('font-size', fs + 'px', 'important');
      }
    });
  }

  APP.registrar({
    juego: 'connections', nombre: 'Connections', gameId: 'connections',
    anclas: ['.wrapper', '#board-grid', '#solved-stack', '#controls-area', '#summary-card', '#date-select', '#toast-bar'],
    funciones: ['renderAll', 'renderSummary', 'isGameOver', 'calcScore'],
    css: css,
    dock: function () { return document.getElementById('controls-area'); },
    fecha: function () { return haypuzzle() ? puzzle.date : null; },
    esArchivo: function () { return haypuzzle() && puzzle.date !== hoy(); },
    terminado: function () { return haypuzzle() && isGameOver(); },
    deporte: function () { return null; },   // sale de status.json (el tema no siempre lo dice)
    info: function () { return haypuzzle() ? 'Tema: ' + puzzle.theme : ''; },
    contador: function () {
      if (!haypuzzle()) return null;
      if (isGameOver()) return [calcScore(), 'PTS'];
      return [mistakes + '/' + MAX_MISTAKES, 'ERRORES · ' + fmt(elapsed)];
    },
    ayuda: function () {
      return '<p style="margin:0 0 6px">Agrupa los 16 conceptos en 4 categorías ocultas de 4 elementos.</p><ul>' +
        '<li>Toca 4 fichas y luego <b>Enviar</b>. Si forman un grupo, se pinta con su color y su explicación.</li>' +
        '<li>Tienes 4 vidas: cada grupo equivocado gasta una. «¡Casi!» = 3 de 4 son del mismo grupo.</li>' +
        '<li><b>Mezclar</b> reacomoda las fichas; <b>Limpiar</b> quita tu selección.</li>' +
        '<li>Puntos: 1000 − 150 por error (mínimo 250) si resuelves los 4 grupos; 0 si se acaban las vidas. El tiempo desempata en el ranking.</li>' +
        '<li>Colores: 🟨 fácil · 🟩 · 🟦 · 🟪 difícil.</li></ul>';
    },
    instalar: function (app) {
      var _renderSummary = renderSummary;   // renderAll la llama al final, ya con los grupos pintados
      renderSummary = function () {
        _renderSummary.apply(this, arguments);
        try {
          if (isGameOver()) {
            var stack = document.getElementById('solved-stack'), g = document.createElement('div');
            g.className = 'ia-grupos';
            g.innerHTML = stack ? stack.innerHTML : '';
            app.resultado({ tituloDet: 'Grupos', extraDet: g });
          }
        } catch (e) { console.warn('[isac-app] connections', e); }
      };
      var _renderAll = renderAll;
      renderAll = function () {
        _renderAll.apply(this, arguments);
        try { ajustarFichas(); app.refrescar(); } catch (e) { console.warn('[isac-app] connections', e); }
      };
      /* la letra de las fichas se recalcula si cambia el espacio (teclado, giro) o terminan de cargar las tipografías */
      var t = 0, otra = function () { clearTimeout(t); t = setTimeout(ajustarFichas, 60); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.querySelector('.wrapper'));
      window.addEventListener('resize', otra);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (haypuzzle()) renderAll();   // si el juego ya pintó antes de cargar la capa
    }
  });
})();
