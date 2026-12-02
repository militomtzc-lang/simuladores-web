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
  body.ia-krillion.kr-imm .wrapper { top: calc(var(--kvt, 0px) + var(--ia-top, 44px)) !important; height: calc(var(--kvh, 100dvh) - var(--ia-top, 44px)) !important;
    padding-top: 6px !important; max-width: 600px !important; }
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
      if (listo()) renderAll();   // si el juego ya pintó antes de cargar la capa
    }
  });
})();
