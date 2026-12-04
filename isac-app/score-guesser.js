/* ISAC GAMES · adaptador de Score Guesser para la capa de celular (hub/isac-app.js), v2026-12-03e; logos v2026-12-04b.
   Orden de la pantalla: barra (puntos, partido y tiempo) / franja con el tema del día / los 3 partidos en pastillas /
   el partido (ronda, torneo y fecha) / la tarjeta con los botones −/+ (o ganador + margen en NBA, o el podio en F1),
   tus intentos y la pista, que usa todo el alto que queda / dock fijo con «Enviar intento» o «Siguiente partido».
   Si la tarjeta no cabe, se compacta por pasos (botones y letra más chicos); nunca se corta texto.
   Al terminar, la tarjeta de resultado sale en una pantalla y el repaso de los 3 partidos va en la pestaña «Partidos».
   Solo envuelve renderAll (el juego sigue igual: mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-score-guesser .ia-tit b { white-space: nowrap; }
  body.ia-score-guesser .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto;
    padding: 8px 12px 6px; display: flex; flex-direction: column; overflow: hidden; }
  body.ia-score-guesser #sg-board { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px; }
  body.ia-score-guesser .sg-ctx b { font-size: 22px; }
  body.ia-score-guesser .sg-ctx small { font-size: 11.5px; }
  body.ia-score-guesser .sg-card { flex: 1; min-height: 0; overflow: hidden; padding: 8px 10px; gap: 7px; justify-content: center; }
  body.ia-score-guesser .sg-fuente { font-size: 10.5px; }
  body.ia-score-guesser #sg-dock:not(.hidden) { position: fixed; left: 0; right: 0; z-index: 40; top: calc(var(--ia-vt, 0px) + var(--ia-vh, 100dvh));
    transform: translateY(-100%); max-width: 600px; margin: 0 auto; background: #fff; border-top: 1px solid #e2e8f0;
    box-shadow: 0 -4px 16px rgba(15,23,42,.06); padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); }
  body.ia-score-guesser #sg-dock button { max-width: none; }
  body.ia-score-guesser #toast-bar { position: fixed; z-index: 70; left: 50%; transform: translateX(-50%); top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px) + 10px);
    margin: 0; min-height: 0; width: max-content; max-width: 92vw; pointer-events: none; }
  /* compactar por pasos si la tarjeta no cabe */
  body.ia-score-guesser .sg-card.c1 { gap: 5px; padding: 6px 8px; }
  body.ia-score-guesser .sg-card.c1 .sg-step button { min-width: 34px; height: 34px; font-size: .85rem; }
  body.ia-score-guesser .sg-card.c1 .sg-step .val { font-size: 1.7rem; min-width: 38px; }
  body.ia-score-guesser .sg-card.c1 .sg-pilotos button { min-height: 32px; font-size: .74rem; }
  body.ia-score-guesser .sg-card.c1 .sg-slot { min-height: 44px; }
  body.ia-score-guesser .sg-card.c1 .sg-int { padding: 3px 7px; font-size: .78rem; }
  body.ia-score-guesser .sg-card.c1 .sg-pista { padding: 4px 8px; font-size: .8rem; }
  body.ia-score-guesser .sg-card.c2 .sg-step button { min-width: 30px; height: 30px; font-size: .8rem; padding: 0 4px; }
  body.ia-score-guesser .sg-card.c2 .sg-step .val { font-size: 1.45rem; min-width: 32px; }
  body.ia-score-guesser .sg-card.c2 .sg-pilotos { gap: 3px; }
  body.ia-score-guesser .sg-card.c2 .sg-pilotos button { min-height: 28px; font-size: .7rem; }
  body.ia-score-guesser .sg-card.c2 .sg-slot { min-height: 38px; font-size: .72rem; }
  body.ia-score-guesser .sg-card.c2 .sg-team .nm { font-size: .9rem; }
  body.ia-score-guesser .sg-card.c2 .sg-int { font-size: .72rem; gap: 5px; }
  body.ia-score-guesser .sg-card.c2 .sg-res { font-size: .92rem; }
  body.ia-score-guesser .sg-card.c1 .sg-vs .lg { --t: 48px; }
  body.ia-score-guesser .sg-card.c1 .sg-vs .lado b { font-size: .8rem; }
  body.ia-score-guesser .sg-card.c2 .sg-vs .lg { --t: 38px; }
  body.ia-score-guesser .sg-card.c2 .sg-vs .lado small { display: none; }
  body.ia-score-guesser .sg-card.c2 .lg.sm { --t: 24px; }
  body.ia-score-guesser .ia-partidos .recap-list { font-size: 12.5px; }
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

  function ajustar() {
    var c = document.querySelector('body.ia-score-guesser .sg-card');
    if (!c) return;
    c.classList.remove('c1', 'c2');
    var no = function () { return c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1; };   /* alto o ancho */
    if (no()) c.classList.add('c1');
    if (no()) c.classList.add('c2');
  }

  APP.registrar({
    juego: 'score-guesser', nombre: 'Score Guesser', gameId: 'score_guesser',
    anclas: ['.wrapper', '#sg-board', '#sg-card', '#sg-dock', '#summary-card', '#date-select', '#toast-bar'],
    funciones: ['renderAll', 'isGameOver', 'calcScore', 'actual', 'juegos'],
    css: css,
    dock: function () { return document.getElementById('sg-board').classList.contains('hidden') ? null : document.getElementById('sg-dock'); },
    fecha: function () { return haypuzzle() ? puzzle.date : null; },
    esArchivo: function () { return haypuzzle() && puzzle.date !== hoy(); },
    terminado: function () { return haypuzzle() && isGameOver(); },
    deporte: function () { return haypuzzle() ? puzzle.sport_name : null; },
    info: function () { return haypuzzle() ? puzzle.theme : ''; },
    contador: function () {
      if (!haypuzzle()) return null;
      if (isGameOver()) return [calcScore(), 'PTS · ' + fmt(elapsed)];
      return [calcScore(), 'PTS · ' + (actual() + 1) + '/' + juegos().length + ' · ' + fmt(elapsed)];
    },
    ayuda: function () {
      return '<p style="margin:0 0 6px">Cada día hay 3 partidos importantes del deporte del día (finales, playoffs, eliminatorias).</p><ul>' +
        '<li><b>Fútbol, NFL y MLB:</b> ajusta el marcador con − y + y envíalo. El marcador de fútbol incluye la prórroga.</li>' +
        '<li><b>NBA:</b> elige quién ganó y por cuántos puntos.</li>' +
        '<li><b>F1:</b> arma el podio (P1, P2 y P3) con los 10 primeros de la carrera.</li>' +
        '<li>3 intentos por partido. Tras cada intento: ✓ si atinaste, ▲ si el real fue más alto, ▼ si fue más bajo (en F1: verde = lugar exacto, amarillo = en el podio). Después del 1.º sale quién ganó y después del 2.º el total.</li>' +
        '<li>Puntos por partido: exacto en el intento 1 = 300, en el 2 = 200, en el 3 = 120. Si no lo atinas, hasta 90 por cercanía. Máximo del día: 900. El tiempo desempata.</li></ul>' +
        '<p style="margin:6px 0 0;font-size:12.5px;color:#64748b">Datos: ' + (haypuzzle() ? puzzle.fuente : '') + '.</p>';
    },
    instalar: function (app) {
      var _renderAll = renderAll;
      renderAll = function () {
        _renderAll.apply(this, arguments);
        try {
          ajustar();
          if (isGameOver()) app.resultado({ tituloDet: 'Partidos', detalles: '.sg-recap' });
          app.refrescar();
          ajustarTitulo();
        } catch (e) { console.warn('[isac-app] score-guesser', e); }
      };
      /* renderCard (botones −/+, pilotos) no pasa por renderAll: se ajusta al cambiar la tarjeta */
      var card = document.getElementById('sg-card');
      if (window.MutationObserver) new MutationObserver(function () { ajustar(); app.refrescar(); ajustarTitulo(); }).observe(card, { childList: true });
      var t = 0, otra = function () { clearTimeout(t); t = setTimeout(function () { ajustar(); ajustarTitulo(); }, 60); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.querySelector('.wrapper'));
      window.addEventListener('resize', otra);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (haypuzzle()) renderAll();
    }
  });
})();
