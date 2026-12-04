/* ISAC GAMES · adaptador de Higher or Lower para la capa de celular (hub/isac-app.js), v2026-12-03e.
   Orden de la pantalla: barra (puntos, vidas y tiempo) / franja con la categoría del día / barra de 10 rondas /
   las 2 tarjetas (referencia arriba, retador abajo) que usan todo el alto que queda / dock fijo con ▲ Más y ▼ Menos.
   Los nombres largos bajan de letra hasta caber (nunca se cortan). Al terminar, la tarjeta de resultado sale en una
   pantalla y el repaso ronda por ronda va en la pestaña «Rondas».
   Solo envuelve renderAll (el juego sigue igual: mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-higher-lower .ia-tit b { white-space: nowrap; }
  body.ia-higher-lower .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto;
    padding: 8px 12px 6px; display: flex; flex-direction: column; overflow: hidden; }
  body.ia-higher-lower #hl-board { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px; }
  body.ia-higher-lower #hl-q { display: none; }
  body.ia-higher-lower .hl-prog span { flex: 1; max-width: 30px; height: 7px; }
  body.ia-higher-lower .hl-cards { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) 0 minmax(0, 1fr); gap: 6px; }
  body.ia-higher-lower .hl-card { min-height: 0; padding: 8px 12px; gap: 2px; border-radius: 16px; }
  body.ia-higher-lower .hl-vs { width: 38px; height: 38px; margin: -19px auto; position: relative; z-index: 3; font-size: .78rem; }
  body.ia-higher-lower .hl-nombre { font-size: 30px; line-height: 1.02; }
  body.ia-higher-lower .hl-valor { font-size: 44px; }
  body.ia-higher-lower .hl-fuente { font-size: 10.5px; }
  body.ia-higher-lower #hl-dock:not(.hidden) { position: fixed; left: 0; right: 0; z-index: 40; top: calc(var(--ia-vt, 0px) + var(--ia-vh, 100dvh));
    transform: translateY(-100%); max-width: 600px; margin: 0 auto; background: #fff; border-top: 1px solid #e2e8f0;
    box-shadow: 0 -4px 16px rgba(15,23,42,.06); padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); gap: 10px; }
  body.ia-higher-lower .hl-btn { max-width: none; min-height: 54px; font-size: 1.05rem; }
  body.ia-higher-lower #toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 10px);
    margin: 0; min-height: 0; width: max-content; max-width: 92vw; pointer-events: none; }
  body.ia-higher-lower .ia-rondas .recap-list { font-size: 12.5px; }
  `;

  /* el título del juego va en un renglón: baja de 19 a 13 px si el contador le deja poco ancho (nunca se corta) */
  function ajustarTitulo() {
    var b = document.querySelector('.ia-tit b');
    if (!b) return;
    var f = 19;
    b.style.fontSize = '';
    while (b.scrollWidth > b.clientWidth + 1 && f > 13) { f -= 1; b.style.fontSize = f + 'px'; }
  }
  function hoy() { return window.ISAC_PROGRESO && ISAC_PROGRESO.hoy ? ISAC_PROGRESO.hoy() : todayStr; }
  function haypuzzle() { return typeof puzzle !== 'undefined' && puzzle; }
  function fmt(s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

  /* nombre (30 a 15 px) y cifra (44 a 24 px) de cada tarjeta: bajan hasta que todo cabe en su tarjeta */
  function ajustar() {
    document.querySelectorAll('body.ia-higher-lower .hl-card').forEach(function (c) {
      var n = c.querySelector('.hl-nombre'), v = c.querySelector('.hl-valor');
      if (!n || !v) return;
      var fn = 30, fv = 44;
      n.style.fontSize = fn + 'px'; v.style.fontSize = fv + 'px';
      var guard = 0;
      while ((c.scrollHeight > c.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1) && guard++ < 40) {
        if (fn > 15) { fn -= 1; n.style.fontSize = fn + 'px'; }
        if (fv > 24 && (fn <= 22 || guard % 2)) { fv -= 2; v.style.fontSize = fv + 'px'; }
        if (fn <= 15 && fv <= 24) break;
      }
    });
  }

  APP.registrar({
    juego: 'higher-lower', nombre: 'Higher or Lower', gameId: 'higher_lower',
    anclas: ['.wrapper', '#hl-board', '#hl-ref', '#hl-ret', '#hl-dock', '#summary-card', '#date-select', '#toast-bar'],
    funciones: ['renderAll', 'isGameOver', 'calcScore', 'errores', 'aciertos'],
    css: css,
    dock: function () { return document.getElementById('hl-dock'); },
    fecha: function () { return haypuzzle() ? puzzle.date : null; },
    esArchivo: function () { return haypuzzle() && puzzle.date !== hoy(); },
    terminado: function () { return haypuzzle() && isGameOver() && !revealing; },
    deporte: function () { return haypuzzle() ? puzzle.sport_name : null; },
    info: function () { return haypuzzle() ? puzzle.q + ' · ¿más o menos?' : ''; },
    contador: function () {
      if (!haypuzzle()) return null;
      var vidas = '❤'.repeat(Math.max(0, 3 - errores())) + '♡'.repeat(Math.min(3, errores()));
      return [calcScore(), 'PTS · ' + vidas + ' · ' + fmt(elapsed)];
    },
    ayuda: function () {
      return '<p style="margin:0 0 6px">Cada día hay una categoría (por ejemplo, jonrones en una temporada).</p><ul>' +
        '<li>Arriba está la <b>referencia</b> con su cifra; abajo, el <b>retador</b>. ¿El retador tuvo <b>▲ Más</b> o <b>▼ Menos</b>?</li>' +
        '<li>Se revela la cifra. El que tiene más se queda como referencia y llega un retador nuevo. Nunca hay empates.</li>' +
        '<li>10 rondas y 3 vidas: cada error gasta una; con la 3.ª se acaba el reto y te quedas con tus puntos.</li>' +
        '<li>Puntos: 100 por acierto (máximo 1000). El tiempo desempata en el ranking.</li>' +
        '<li>Las cifras son de temporada regular y cada tarjeta dice el equipo y la temporada.</li></ul>' +
        '<p style="margin:6px 0 0;font-size:12.5px;color:#64748b">Datos: ' + (haypuzzle() ? puzzle.fuente : '') + '.</p>';
    },
    instalar: function (app) {
      var _renderAll = renderAll;
      renderAll = function () {
        _renderAll.apply(this, arguments);
        try {
          ajustar();
          if (isGameOver() && !revealing) {
            app.resultado({ tituloDet: 'Rondas', detalles: '.hl-recap' });
          }
          app.refrescar();
          ajustarTitulo();
        } catch (e) { console.warn('[isac-app] higher-lower', e); }
      };
      var t = 0, otra = function () { clearTimeout(t); t = setTimeout(function () { ajustar(); ajustarTitulo(); }, 60); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.querySelector('.wrapper'));
      window.addEventListener('resize', otra);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (haypuzzle()) renderAll();
    }
  });
})();
