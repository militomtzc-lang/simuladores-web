/* ISAC GAMES · adaptador de StatStrands para la capa de celular (hub/isac-app.js; v2026-12-03a; sin botón «Jugar» desde v2026-12-03b).
   Sin teclado: se juega trazando sobre el tablero. Orden de pantalla probado del género, con la identidad de ISAC:
   barra (palabras, pistas y tiempo) / tarjeta del tema del día / renglón «3 de 8 palabras» + 💡 Pista (con sus
   3 rayitas de carga) / palabra en curso / tablero 6×8 COMPLETO, que usa todo el alto que queda / dock abajo con
   «Borrar trazo» y «Enviar palabra». Las palabras encontradas se ven solo pintadas en el tablero (como en el género);
   su lista va en la pestaña «Palabras» del resultado. La nota de tildes y la explicación de las pistas pasan a
   ⋯ › Cómo jugar. El tablero nunca se deforma: las letras siguen siendo círculos y se achican juntas si no cabe.
   Arrastrar sobre el tablero no mueve la página.
   v2026-12-03b: sin botón «Jugar» (pedido de Emilio): el reloj empieza con el primer toque al tablero. Ese toque
   aprieta el mismo botón del juego (que pone el reloj a correr) y sigue de largo a la letra tocada.
   Solo envuelve renderAll; al cambiar el tamaño del tablero vuelve a llamar a drawAllLines del juego para los trazos
   (mismas reglas, mismo puntaje, misma partida guardada). */
(function () {
  var APP = window.ISAC_APP;
  if (!APP) return;
  var css = `
  body.ia-strands .isac-top-nav { display: none !important; }
  body.ia-strands .wrapper { position: fixed; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px) - var(--ia-dock, 0px)); max-width: 600px; margin: 0 auto;
    box-sizing: border-box; padding: 8px 10px 4px; display: flex; flex-direction: column; gap: 6px; overflow: hidden; }
  body.ia-strands .play-layout, body.ia-strands .board-card, body.ia-strands .side-panel { display: contents; }
  body.ia-strands .progress-card, body.ia-strands .hint-note, body.ia-strands .foot-note { display: none !important; }
  /* 1) tema del día */
  body.ia-strands .clue-card { order: 1; flex: none; padding: 6px 12px 7px; border-radius: 12px; text-align: center; }
  body.ia-strands .clue-tag { font-size: 10.5px; letter-spacing: .08em; }
  body.ia-strands .clue-text { font-size: 19px; line-height: 1.2; margin: 2px 0 0; overflow-wrap: normal; word-break: normal; }
  /* 2) «3 de 8 palabras» + 💡 pista */
  body.ia-strands .hint-box { order: 2; flex: none; display: flex; align-items: center; gap: 10px; padding: 0 2px; border: 0; background: none; border-radius: 0; }
  body.ia-strands .hint-box > div:first-child { flex: 1; min-width: 0; display: grid !important; grid-template-columns: auto minmax(0, 1fr); align-items: center !important;
    column-gap: 6px; row-gap: 2px; }
  body.ia-strands .hint-box > div:first-child strong { display: none; }
  body.ia-strands .ia-st-prog { grid-column: 1 / -1; font-size: 14px; font-weight: 600; color: #334155; white-space: nowrap; }
  body.ia-strands .ia-st-prog b { font-family: 'Darker Grotesque', sans-serif; font-size: 1.43em; font-weight: 800; color: #00593f; }
  body.ia-strands .hint-box .hint-meter { grid-column: 1; grid-row: 2; width: 48px; margin: 0; gap: 3px; }
  body.ia-strands .hint-pip { height: 6px; }
  body.ia-strands #hint-charge-lbl { grid-column: 2; grid-row: 2; font-size: 10.5px !important; white-space: nowrap; }
  body.ia-strands .btn-hint { flex: none; width: auto; min-height: 42px; padding: 0 11px; border-radius: 999px; font-size: 12.5px; white-space: nowrap; }
  /* 3) palabra en curso */
  body.ia-strands .live-word-bar { order: 3; flex: none; height: 36px; margin: 0; font-size: 26px; line-height: 1; text-overflow: clip; }
  body.ia-strands .live-word-bar.idle { font-size: 14px; }
  body.ia-strands .live-word-bar.status-spangram { font-size: 20px; }
  body.ia-strands .live-word-bar.status-err, body.ia-strands .live-word-bar.status-bonus { font-size: 16px; }
  /* 4) tablero: todo el alto que queda, centrado; --st-w = ancho que cabe sin deformar los círculos */
  body.ia-strands .grid-wrap { order: 4; flex: 1 1 0; min-height: 0; max-width: none; width: 100%; margin: 0; display: flex; align-items: center; justify-content: center; }
  body.ia-strands .letter-grid { flex: none; width: var(--st-w, 100%); gap: var(--st-g, 6px); }
  body.ia-strands .tile { font-size: calc(var(--st-t, 40px) * .44); border-width: 1.5px; }
  body.ia-strands #play-gate { display: none !important; }
  /* 5) dock: Borrar trazo · Enviar palabra */
  body.ia-strands .board-actions { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; max-width: 600px; margin: 0 auto; box-sizing: border-box;
    display: flex; gap: 8px; padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid #e2e8f0;
    border-radius: 14px 14px 0 0; box-shadow: 0 -4px 16px rgba(15,23,42,.07); }
  body.ia-strands .board-actions .btn-sec { flex: 1; min-height: 46px; border-radius: 999px; font-size: 14px; }
  body.ia-strands .board-actions #btn-submit:not(:disabled) { background: #00593f; border-color: #00593f; color: #fff; }
  body.ia-strands.ia-st-fin .board-actions { display: none; }
  /* resultado */
  body.ia-strands #summary-card .ia-st-palabras { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; }
  body.ia-strands #summary-card .ia-st-palabras .pill { font-size: 13px; padding: 6px 10px; }
  `;

  function listo() { return typeof puzzle !== 'undefined' && !!puzzle; }
  var fmt = function (s) { s = Math.max(0, s | 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  /* ancho del tablero que cabe en el hueco (filas × columnas de círculos + separación) */
  function ajustarTablero() {
    var wrap = document.getElementById('grid-wrap'), r = document.documentElement;
    if (!wrap || !listo()) return;
    var W = wrap.clientWidth, H = wrap.clientHeight, cols = puzzle.cols || 6, rows = puzzle.rows || 8;
    if (!W || !H) return;
    var g = Math.max(4, Math.min(9, Math.round(Math.min(W, H) / 48)));
    var t = Math.floor(Math.min((W - (cols - 1) * g) / cols, (H - (rows - 1) * g) / rows));
    t = Math.max(18, t);
    var w = t * cols + g * (cols - 1);
    var antes = r.style.getPropertyValue('--st-w');
    r.style.setProperty('--st-g', g + 'px'); r.style.setProperty('--st-t', t + 'px'); r.style.setProperty('--st-w', w + 'px');
    if (antes !== w + 'px') { try { drawAllLines(); } catch (e) {} }
  }
  /* la palabra en curso y los avisos nunca se cortan: si no caben, baja la letra */
  function ajustarBarra() {
    var b = document.getElementById('live-bar');
    if (!b) return;
    b.style.removeProperty('font-size');
    var fs = parseFloat(getComputedStyle(b).fontSize), i = 0;
    while (b.scrollWidth > b.clientWidth + 1 && fs > 10 && i++ < 40) { fs -= 1; b.style.setProperty('font-size', fs + 'px', 'important'); }
  }
  function pintarProgreso() {
    var box = document.querySelector('.hint-box > div:first-child'), p = document.getElementById('ia-st-prog');
    if (!box) return;
    if (!p) { p = document.createElement('span'); p.id = 'ia-st-prog'; p.className = 'ia-st-prog'; box.insertBefore(p, box.firstChild); }
    var html = '<b>' + foundWords.length + '</b> de <b>' + puzzle.solutions.length + '</b> palabras';
    if (p.innerHTML !== html) p.innerHTML = html;
    /* las rayitas de carga van debajo, junto a «n / 3 palabras extra» */
    var m = document.querySelector('.hint-box > .hint-meter');
    if (m) box.appendChild(m);
    ajustarFila();
  }
  /* renglón de pistas: si el botón deja poco espacio, baja la letra (nunca se corta): primero el contador y la
     carga, y si aún no cabe, el botón */
  function caber(e, fs, min) {
    if (!e) return true;
    e.style.removeProperty('font-size');
    var i = 0;
    while (e.scrollWidth > e.clientWidth + 1 && fs > min && i++ < 20) { fs -= 0.5; e.style.setProperty('font-size', fs + 'px', 'important'); }
    return e.scrollWidth <= e.clientWidth + 1;
  }
  function ajustarFila() {
    var b = document.getElementById('btn-hint');
    if (b) b.style.removeProperty('font-size');
    for (var bf = 12.5; bf >= 10; bf -= 0.5) {
      if (b) b.style.setProperty('font-size', bf + 'px', 'important');
      var a = caber(document.getElementById('ia-st-prog'), 14, 10.5), c = caber(document.getElementById('hint-charge-lbl'), 10.5, 9);
      if (a && c) break;
    }
  }
  function palabras() {
    var x = document.createElement('div');
    x.className = 'ia-st-palabras';
    x.innerHTML = document.getElementById('word-pills').innerHTML;
    return x;
  }

  APP.registrar({
    juego: 'strands', nombre: 'StatStrands', gameId: 'strands',
    anclas: ['.wrapper', '#grid-wrap', '#letter-grid', '#live-bar', '.clue-card', '.hint-box', '#btn-hint', '.board-actions', '#word-pills', '#summary-card', '#date-select'],
    funciones: ['renderAll', 'drawAllLines', 'loadDay', 'submitSelection', 'clearSelection', 'useHint', 'calcFinalScore', 'isSolved'],
    bot: 'ia-st-bot',
    css: css,
    dock: function () { return document.querySelector('.board-actions'); },
    fecha: function () { return listo() ? puzzle.date : null; },
    esArchivo: function () { return listo() && puzzle.date !== todayStr; },
    terminado: function () { return listo() && isSolved(); },
    deporte: function () { return listo() ? puzzle.sport : null; },
    info: function () { return ''; },   // el tema va en su propia tarjeta, arriba del tablero
    contador: function () {
      if (!listo()) return null;
      if (isSolved()) return [calcFinalScore(), 'PTS · ' + hintsUsed + ' ' + (hintsUsed === 1 ? 'PISTA' : 'PISTAS')];
      return [foundWords.length + '/' + puzzle.solutions.length, hintsUsed + ' ' + (hintsUsed === 1 ? 'PISTA' : 'PISTAS') + ' · ' + fmt(elapsed)];
    },
    ayuda: function () {
      return '<p style="margin:0 0 6px">Encuentra las palabras del tema y el Spangram dorado: juntos usan las 48 letras del tablero.</p><ul>' +
        '<li>Desliza el dedo por letras vecinas (también en diagonal). Al soltar se envía la palabra; también puedes tocar letra por letra y luego <b>Enviar palabra</b>.</li>' +
        '<li>Las palabras del tema se pintan de verde; el Spangram, de dorado, cruza el tablero de lado a lado.</li>' +
        '<li>Forma palabras reales en español de 4+ letras (que no sean del tema) para cargar pistas: 3 palabras extra = 1 pista. La pista marca las letras de una palabra del tema.</li>' +
        '<li>Puntos: 1000 − 150 por pista − 1 por cada 3 segundos (mínimo 100).</li></ul>' +
        '<p style="margin:8px 0 0;font-size:13px;color:#64748b">* Sin tildes ni Ñ. Los nombres propios y términos técnicos conservan su grafía internacional.</p>';
    },
    instalar: function (app) {
      /* el ISACBOT de la barra copia el sticker del juego (que no trae id) */
      var marcarBot = function () { var b = document.querySelector('.game-header .isac-bot'); if (b && !b.id) b.id = 'ia-st-bot'; };
      var _renderAll = renderAll;
      renderAll = function () {
        _renderAll.apply(this, arguments);
        try {
          pintarProgreso(); marcarBot();
          var fin = isSolved();
          document.body.classList.toggle('ia-st-fin', fin);
          if (fin) app.resultado({ tituloDet: 'Palabras', extraDet: palabras() });
          app.refrescar();   // contador y puntos al instante (no esperar al siguiente tick)
        } catch (e) { console.warn('[isac-app] strands', e); }
      };
      /* sin botón «Jugar»: el primer toque al tablero aprieta el botón del juego (fase de captura: antes que la letra) */
      document.getElementById('grid-wrap').addEventListener('pointerdown', function () {
        var b = document.getElementById('play-btn');
        if (b) b.click();
      }, true);
      var bar = document.getElementById('live-bar');
      if (window.MutationObserver) new MutationObserver(ajustarBarra).observe(bar, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      var r = 0, otra = function () { clearTimeout(r); r = setTimeout(function () { ajustarTablero(); ajustarBarra(); ajustarFila(); }, 40); };
      if (window.ResizeObserver) new ResizeObserver(otra).observe(document.getElementById('grid-wrap'));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(otra);
      if (listo()) { renderAll(); ajustarTablero(); ajustarBarra(); }
    }
  });
})();
