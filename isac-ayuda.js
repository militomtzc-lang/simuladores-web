/* ISAC GAMES · popup «Cómo se juega» (2026-12-30, pedido de Emilio: algunos jugadores no entendían los juegos).
   Lo carga isac-progreso.js en todos los juegos.
   - Sale solo ANTES de jugar, la primera vez que se abre cada juego en ese navegador (localStorage isac_ayuda_v1).
     Para que salga otra vez a todos (p. ej. si cambian las reglas de un juego), sube su número `v` en AYUDAS.
   - Después se abre con el botón «❓ Cómo se juega»; en el celular, desde el menú ⋯ › Cómo jugar.
   - No cambia reglas ni puntajes, y leerlo la primera vez no gasta tiempo: los relojes empiezan con la primera
     jugada. Missing XI es la excepción (su reloj corre desde que abre la página), así que aquí se regresa al cerrar.
   - Los números salen de las constantes de cada juego cuando existen, para que el texto no se quede viejo.
   - ?ayuda=0 en la dirección evita que salga solo (pruebas); ?ayuda=1 lo fuerza. */
(function () {
  'use strict';
  var P = window.ISAC_PROGRESO, KEY = 'isac_ayuda_v1';
  var pg = P && P.paginaActual && P.paginaActual();
  if (!pg || window.ISAC_AYUDA) return;
  if (pg === 'messi' && !/juego\.html$/.test(location.pathname)) return;   // el sistema solar no es el reto

  /* piezas de los ejemplos */
  function fila(fichas, texto) { return '<div class="ay-fila">' + fichas + (texto ? '<span class="ay-t">' + texto + '</span>' : '') + '</div>'; }
  function f(tono, texto) { return '<span class="ay-f ' + tono + '">' + texto + '</span>'; }
  function nota(t) { return '<p class="ay-nota">' + t + '</p>'; }

  /* v: versión · meta: qué hay que lograr · pasos · ejemplo · puntos · fin (opcional): cuándo se acaba */
  var AYUDAS = {
    'franchise-guesser': { v: 1, nombre: 'Franchise Guesser', bot: 'pensativo',
      meta: 'Descubre el equipo secreto del día en 8 intentos.',
      pasos: ['Escribe cualquier equipo y elígelo de la lista. El primero es para empezar a sacar pistas.',
        'Cada cuadro compara tu equipo con el secreto: deporte, liga, país, fundación, títulos y distancia.',
        'Usa los colores y las flechas para elegir mejor el siguiente.'],
      ejemplo: function () {
        return fila(f('bien', 'MLB'), 'Verde: es la misma liga.') + fila(f('casi', '1916 ↑'), 'Amarillo: cerca. ↑ el secreto se fundó después.') +
          fila(f('no', '820 km ↗'), 'Su sede está a 820 km, hacia el noreste.');
      },
      puntos: 'Entre menos intentos, más puntos: 800 si le atinas a la primera y 100 menos por cada intento extra.' },

    'isactrivia': { v: 1, nombre: 'ISACtrivia', bot: 'lectura',
      meta: 'Contesta las 12 preguntas del tablero y junta los puntos que puedas.',
      pasos: ['Presiona Jugar y toca una casilla. Las de más puntos son más difíciles.',
        'Elige una de las opciones. Solo tienes una oportunidad por pregunta.',
        'Lee la explicación (ahí el reloj se detiene) y sigue con otra casilla.'],
      ejemplo: function () { return fila(f('no', '$400'), 'Si aciertas, sumas 400. Si fallas, sumas 0: no te quita puntos.') + fila(f('casi', '★ Daily Double'), 'Vale el doble.'); },
      puntos: 'Se suman las casillas que aciertes. Si empatas con alguien, gana quien tardó menos.' },

    'strands': { v: 1, nombre: 'StatStrands', bot: 'lectura',
      meta: 'Encuentra todas las palabras del tema escondidas en el tablero.',
      pasos: ['Lee la pista del tema: todas las palabras tienen que ver con ella.',
        'Une letras vecinas deslizando el dedo o el mouse, también en diagonal.',
        'Busca el Spangram: la palabra dorada que resume el tema y cruza el tablero de lado a lado.'],
      ejemplo: function () {
        return fila(f('bien', 'G') + f('bien', 'O') + f('bien', 'L'), 'Palabra del tema: se queda verde.') +
          fila(f('casi', 'S') + f('casi', 'P') + f('casi', 'A') + f('casi', 'N'), 'Spangram: se queda dorado.') +
          fila(f('no', '3 palabras extra'), 'Palabras de 4 letras o más que no son del tema: cada 3 te dan una pista.');
      },
      puntos: 'Empiezas con 1000. Cada pista usada quita 150 y el tiempo quita 1 punto cada 3 segundos.' },

    'connections': { v: 1, nombre: 'ISAC-Connections', bot: 'pensativo',
      meta: 'Hay 16 fichas. Forma 4 grupos de 4 que tengan algo en común.',
      pasos: ['Busca 4 fichas que compartan algo: un equipo, un premio, un país…', 'Tócalas y presiona Enviar.',
        'Cuidado: hay fichas que parecen de un grupo pero van en otro.'],
      ejemplo: function () {
        return fila(f('no', 'Messi') + f('no', 'Riquelme') + f('no', 'Batistuta') + f('no', 'Kempes')) + fila(f('bien', '✓ Grupo'), 'Los 4 son argentinos.') +
          fila(f('casi', '¡Casi!'), 'Te falta cambiar una sola ficha.');
      },
      puntos: 'Empiezas con 1000 y cada error quita 150.',
      fin: function () { return 'Con ' + (typeof MAX_MISTAKES !== 'undefined' ? MAX_MISTAKES : 4) + ' errores se acaba y te quedas con 0.'; } },

    'missing-xi': { v: 1, nombre: 'Missing XI', bot: 'pensativo',
      meta: function () {
        var n = 0; try { n = porAdivinar().length; } catch (e) {}
        return n && n < 9 ? 'Es la alineación de un partido real, pero faltan ' + n + ' jugadores. Descubre quiénes son.'
          : 'Es la alineación de un partido real, con los nombres borrados. Descubre quién jugó en cada posición.';
      },
      pasos: ['Lee qué equipo y qué partido es: es tu mejor pista.', 'Toca una posición con «?» y escribe el apellido. No importan los acentos.',
        'Si no sabes, pide pistas: hay 3 por jugador.'],
      ejemplo: function () { return fila(f('casi', '? DEL'), 'Falta el delantero: tócalo para contestar.') + fila(f('no', 'Pista 1'), 'Te dice algo de él, pero baja un poco los puntos.'); },
      puntos: 'Cada jugador vale 100 sin pistas, 95 con una, 85 con dos y 70 con tres.',
      fin: function () { return 'Tienes ' + (typeof MAX_WRONG !== 'undefined' ? MAX_WRONG : 5) + ' vidas para todo el reto: cada nombre equivocado gasta una.'; } },

    'krillion': { v: 1, nombre: 'ISAC-Krillion', bot: 'demanos',
      meta: 'Hay muchas respuestas correctas. Gana la que casi nadie diría.',
      pasos: function () {
        var r = typeof ROUNDS !== 'undefined' ? ROUNDS : 5, s = typeof ROUND_SECONDS !== 'undefined' ? ROUND_SECONDS : 30, t = typeof TRIES !== 'undefined' ? TRIES : 3;
        return ['Son ' + r + ' preguntas. En cada una escribe un solo nombre que cumpla lo que pide.',
          'Piensa en alguien poco conocido: entre más raro, más avanzas en la cancha y más puntos ganas.',
          'Tienes ' + s + ' segundos y ' + t + ' intentos por pregunta. El reloj empieza cuando presionas el botón para jugar.'];
      },
      ejemplo: function () { return nota('«Nombra a un ganador del Balón de Oro»') + fila(f('no', 'Messi'), 'Correcto, pero todos lo dicen: 20 puntos.') + fila(f('bien', 'Igor Belanov'), 'Correcto y casi nadie lo dice: 100 puntos.'); },
      puntos: 'De 20 a 100 por respuesta, más un bono por contestar rápido y otro por anotar.',
      fin: function () { return 'Con ' + (typeof MAX_STRIKES !== 'undefined' ? MAX_STRIKES : 3) + ' preguntas falladas se acaba el reto.'; } },

    'adivina': { v: 1, nombre: 'ISACBOT Adivina', bot: 'pensativo',
      meta: 'El ISACBOT piensa en un deportista famoso. Descubre quién es.',
      pasos: function () {
        return ['Elige preguntas de Sí o No, como «¿Es futbolista?».', 'Con cada respuesta descarta opciones. Puedes hacer hasta ' + (typeof MAX_Q !== 'undefined' ? MAX_Q : 20) + ' preguntas.',
          'Cuando creas saber quién es, escribe su nombre y presiona Adivinar.'];
      },
      ejemplo: function () { return fila(f('bien', 'Sí'), '¿Juega fútbol? Ya sabes por dónde buscar.') + fila(f('no', 'No'), '¿Es mexicano? También sirve: descarta a muchos.'); },
      puntos: function () { return 'Empiezas con 1000. Cada pregunta quita ' + (typeof Q_COST !== 'undefined' ? Q_COST : 40) + ' y cada nombre equivocado quita ' + (typeof MISS_COST !== 'undefined' ? MISS_COST : 100) + '.'; },
      fin: function () { return 'Con ' + (typeof MAX_MISS !== 'undefined' ? MAX_MISS : 3) + ' nombres equivocados pierdes.'; } },

    'grid': { v: 1, nombre: 'ISAC-Grid', bot: 'pensativo',
      meta: 'Llena las 9 casillas con jugadores que cumplan su fila y su columna al mismo tiempo.',
      pasos: ['Toca una casilla y fíjate qué pide su fila y qué pide su columna.', 'Escribe un jugador que cumpla las dos cosas y elígelo de la lista.', 'No puedes repetir jugador. Cuenta toda su carrera, no solo su equipo actual.'],
      ejemplo: function () { return fila(f('no', 'Real Madrid') + '×' + f('no', 'Ganó el Mundial')) + fila(f('bien', 'Zidane'), 'Cumple las dos cosas.') + fila(f('bien', 'Khedira'), 'También cumple y menos gente lo elige: vale más.'); },
      puntos: 'De 10 a 100 por casilla: entre menos gente elija a tu jugador, más vale.',
      fin: function () { return 'Tienes ' + (typeof TRIES !== 'undefined' ? TRIES : 9) + ' intentos en total. Cada nombre que envías gasta uno, aunque sea correcto.'; } },

    'higher-lower': { v: 1, nombre: 'Higher or Lower', bot: 'pensativo',
      meta: '¿El segundo jugador tuvo más o menos que el primero?',
      pasos: ['Mira la estadística del día y la cifra del jugador de referencia.', 'Decide si el retador tuvo ▲ Más o ▼ Menos.', 'El que tenga más se queda como referencia y llega otro retador.'],
      ejemplo: function () { return nota('Jonrones en una temporada') + fila(f('no', 'Judge 2022'), '62 jonrones.') + fila(f('casi', 'Ohtani 2024'), '¿Más o menos? <b>▼ Menos</b>: fueron 54.'); },
      puntos: function () { return '100 por cada acierto, en ' + (typeof RONDAS !== 'undefined' ? RONDAS : 10) + ' rondas.'; },
      fin: function () { return 'Tienes ' + (typeof VIDAS !== 'undefined' ? VIDAS : 3) + ' vidas: cada error gasta una.'; } },

    'score-guesser': { v: 1, nombre: 'Score Guesser', bot: 'pensativo',
      meta: 'Adivina cómo quedaron 3 partidos históricos.',
      pasos: ['Lee qué partido fue y pon tu marcador. En la NBA eliges ganador y diferencia; en F1, el podio.', 'Envíalo y revisa la pista de cada lado.', 'Corrige y vuelve a intentar: tienes 3 intentos por partido.'],
      ejemplo: function () { return nota('Final del Mundial 2022. Tu intento: 2–3') + fila(f('casi', 'Argentina 2 ▲'), 'Metió más goles.') + fila(f('bien', 'Francia 3 ✓'), 'Exacto. El marcador fue 3–3.'); },
      puntos: 'Por partido: 300 si atinas al primer intento, 200 al segundo y 120 al tercero. Si no atinas, hasta 90 por acercarte.' },

    'messi': { v: 1, nombre: 'Sistema solar de Messi', bot: 'fut1',
      meta: 'Lleva el balón de un jugador a otro, pasando solo entre compañeros de equipo.',
      pasos: ['Mira quién tiene el balón y a qué estrella tienes que llegar.', 'Escribe a alguien que haya jugado con él y elígelo: ahora él tiene el balón.', 'Repite hasta llegar a la estrella. Si te atoras, usa Regresar o pide una pista.'],
      ejemplo: function () { return fila(f('no', 'Messi') + '→' + f('bien', 'Suárez') + '→' + f('casi', 'Gerrard')) + nota('Messi y Suárez jugaron en el Barcelona; Suárez y Gerrard, en el Liverpool.'); },
      puntos: function () {
        return 'Entre menos pases y más tiempo te sobre, más puntos.' +
          (document.getElementById('archivo') ? ' En «Jugar otro día» puedes jugar retos pasados: no cuentan para el marcador ni la racha.' : '');
      },
      fin: 'Tienes 2 minutos. Un pase equivocado quita 10 segundos y una pista quita 20.' }
  };
  var A = AYUDAS[pg];
  if (!A) return;
  function val(x) { return typeof x === 'function' ? x() : x; }

  /* var(--…) = estética de 8 bits (y Messi); lo que sigue a la coma es el diseño normal */
  var CSS = '#isac-ayuda{--t:var(--titulo,var(--sol,#00593f));--h:var(--hueco,var(--noche,#eef4f0));--x:var(--texto,#0f172a);--s:var(--suave,#475569);--a:var(--acento,#00593f);--b:var(--apoyo,#a7c9bb);' +
    'position:fixed;inset:0;margin:auto;padding:0;border:0;width:min(460px,calc(100vw - 26px));height:fit-content;max-height:calc(100dvh - 26px);overflow:hidden;box-sizing:border-box;' +
    'background:var(--placa,#fff);color:var(--x);box-shadow:0 -3px var(--a),0 3px var(--a),-3px 0 var(--a),3px 0 var(--a);font:400 15px/1.42 Sora,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;}' +
    '#isac-ayuda[open]{display:flex;flex-direction:column;}' +
    '#isac-ayuda::backdrop{background:rgba(4,12,9,.72);}' +
    '#isac-ayuda *{box-sizing:border-box;}' +
    '#isac-ayuda .ay-cab{flex:none;display:flex;align-items:center;gap:12px;padding:14px 60px 8px 18px;position:relative;}' +
    '#isac-ayuda .ay-cab img{height:56px;width:auto;flex:none;}' +
    '#isac-ayuda .ay-cab small{display:block;font-size:13px;color:var(--s);}' +
    '#isac-ayuda h2{margin:0;font:500 25px/1.1 var(--pixel,Sora,system-ui,sans-serif);color:var(--t);}' +
    '#isac-ayuda .ay-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;color:var(--s);font:400 20px/1 system-ui,sans-serif;cursor:pointer;padding:0;box-shadow:none;}' +
    '#isac-ayuda .ay-cuerpo{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 18px 14px;}' +
    '#isac-ayuda p{margin:0;}' +
    '#isac-ayuda .ay-meta{font-size:17px;font-weight:700;line-height:1.35;}' +
    '#isac-ayuda ol{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:9px;}' +
    '#isac-ayuda ol li{display:grid;grid-template-columns:26px 1fr;gap:10px;margin:0;}' +
    '#isac-ayuda ol li>b{width:26px;height:26px;display:grid;place-items:center;background:var(--a);color:var(--sobre,var(--noche,#fff));font:700 14px/1 ui-monospace,Menlo,Consolas,monospace;}' +
    '#isac-ayuda .ay-ej{margin-top:14px;padding:10px 12px 12px;background:var(--h);display:grid;gap:8px;font-size:14px;}' +
    '#isac-ayuda .ay-ej h3,#isac-ayuda .ay-pts b{margin:0;font:500 16px/1.2 var(--pixel,Sora,system-ui,sans-serif);color:var(--t);}' +
    '#isac-ayuda .ay-fila{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;}' +
    '#isac-ayuda .ay-t{flex:1 1 120px;min-width:0;}' +
    '#isac-ayuda .ay-f{padding:4px 9px;font-weight:700;font-size:13.5px;line-height:1.3;white-space:nowrap;background:#cbd5d0;color:#10231c;}' +
    '#isac-ayuda .ay-f.bien{background:#137a3a;color:#fff;}#isac-ayuda .ay-f.casi{background:#f4c95d;color:#1b1300;}' +
    '#isac-ayuda .ay-nota{color:var(--s);}' +
    '#isac-ayuda .ay-pts{margin-top:14px;display:grid;gap:8px;}' +
    '#isac-ayuda .ay-pts b{display:block;margin-bottom:1px;}' +
    '#isac-ayuda details{margin-top:14px;font-size:14px;color:var(--s);}#isac-ayuda summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700;color:var(--a);}' +
    '#isac-ayuda details ul{padding-left:1.1rem;margin:.3rem 0;}' +
    '#isac-ayuda .ay-pie{flex:none;padding:12px 18px calc(14px + env(safe-area-inset-bottom));border-top:2px solid var(--b);}' +
    '#isac-ayuda .ay-ok{width:100%;min-height:50px;border:0;cursor:pointer;background:var(--a);color:var(--sobre,var(--noche,#fff));font:500 19px/1.1 var(--pixel,Sora,system-ui,sans-serif);box-shadow:none;}' +
    '#isac-ayuda :focus-visible{outline:3px solid var(--t);outline-offset:2px;}' +
    '#isac-ayuda .ay-reloj{font-size:13px;color:var(--s);text-align:center;margin-bottom:8px;}' +
    '.isac-ayuda-btn{font:600 14px/1 Sora,system-ui,sans-serif;min-height:40px;padding:0 12px;border:0;cursor:pointer;background:var(--placa,#e6f2ee);color:var(--texto,#00593f);white-space:nowrap;box-shadow:var(--marco,0 0 0 1px #a7c9bb);}' +
    '.top-nav .isac-ayuda-btn,.isac-top-nav .isac-ayuda-btn{margin-left:14px;}' +
    'body.ia-on .isac-ayuda-btn{display:none;}' +
    '@media (max-height:640px){#isac-ayuda .ay-cab img{height:40px;}#isac-ayuda h2{font-size:21px;}}';

  function leidas() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function marcar() { try { var l = leidas(); l[pg] = A.v; localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} }
  /* true si ahora mismo corre un reloj (para avisarlo cuando se abre a media partida) */
  function enJuego() {
    try {
      if (pg === 'krillion') return st.phase === 'play';
      if (pg === 'messi') return document.body.classList.contains('jugando');
      if (pg === 'missing-xi') return !gameOver && !isArchive;
      return typeof timer !== 'undefined' && !!timer;
    } catch (e) { return false; }
  }

  /* op.solo = salió solo, antes de jugar · op.completas = reglas largas del menú del celular (HTML del propio juego) */
  function abrir(op) {
    op = op || {};
    if (document.getElementById('isac-ayuda')) return;
    if (!document.getElementById('isac-ayuda-css')) {
      var st0 = document.createElement('style'); st0.id = 'isac-ayuda-css'; st0.textContent = CSS; document.head.appendChild(st0);
    }
    var segs = null;
    try { if (op.solo && pg === 'missing-xi' && !gameOver) segs = timerSecs; } catch (e) {}
    var fin = val(A.fin), d = document.createElement('dialog');
    d.id = 'isac-ayuda'; d.setAttribute('aria-labelledby', 'ay-titulo');
    d.innerHTML =
      '<div class="ay-cab"><img src="' + P.cuenta.ROOT + 'assets/ISACLOGOS/' + A.bot + '.webp" alt=""><div><small>Cómo se juega</small><h2 id="ay-titulo">' + A.nombre + '</h2></div>' +
        '<button type="button" class="ay-x" aria-label="Cerrar">✕</button></div>' +
      '<div class="ay-cuerpo" tabindex="-1"><p class="ay-meta">' + val(A.meta) + '</p>' +
        '<ol>' + val(A.pasos).map(function (p, i) { return '<li><b>' + (i + 1) + '</b><span>' + p + '</span></li>'; }).join('') + '</ol>' +
        '<div class="ay-ej"><h3>Ejemplo</h3>' + val(A.ejemplo) + '</div>' +
        '<div class="ay-pts"><p><b>Puntos</b>' + val(A.puntos) + '</p>' + (fin ? '<p><b>Cuidado</b>' + fin + '</p>' : '') + '</div>' +
        (op.completas ? '<details><summary>Ver todas las reglas</summary>' + op.completas + '</details>' : '') +
      '</div>' +
      '<div class="ay-pie">' + (!op.solo && enJuego() ? '<p class="ay-reloj">⏱ Tu reloj sigue corriendo.</p>' : '') +
        '<button type="button" class="ay-ok">' + (op.solo ? '¡Entendido, a jugar!' : 'Seguir jugando') + '</button></div>';
    d.querySelector('img').onerror = function () { this.remove(); };
    d.querySelector('.ay-ok').onclick = d.querySelector('.ay-x').onclick = function () { d.close(); };
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('keydown', function (e) { e.stopPropagation(); });   // que las teclas no lleguen al juego
    d.addEventListener('close', function () {
      d.remove(); marcar();
      if (segs !== null) try { timerSecs = segs; updateTimerDisplay(); } catch (e) {}
    });
    document.body.appendChild(d);
    d.showModal();
    d.querySelector('.ay-ok').focus({ preventScroll: true });
  }

  function boton() {
    if (document.querySelector('.isac-ayuda-btn')) return true;
    var lugar = document.querySelector(pg === 'messi' ? '.cabecera .intro' : '.top-nav, .isac-top-nav');
    if (!lugar) return false;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'isac-ayuda-btn'; b.textContent = '❓ Cómo se juega';
    b.onclick = function () { abrir(); };
    if (pg === 'messi') { b.style.cssText = 'margin:-10px 0 18px;justify-self:start;'; lugar.insertAdjacentElement('afterend', b); }
    else { var tema = lugar.querySelector('.isac8-tema'); lugar.insertBefore(b, tema); }
    return true;
  }

  function iniciar() {
    if (!document.getElementById('isac-ayuda-css')) {
      var s = document.createElement('style'); s.id = 'isac-ayuda-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var n = 0; (function poner() { if (!boton() && n++ < 20) setTimeout(poner, 300); })();
    var q = (/[?&]ayuda=([01])\b/.exec(location.search) || [])[1];
    if (q === '0' || (q !== '1' && leidas()[pg] === A.v)) return;
    var root = document.documentElement, t0 = Date.now();
    (function esperar() {   // hasta que el juego se vea (estética, capa del celular o el viaje de la nave de Messi)
      var tapado = ['isac8-cargando', 'isac-app-cargando', 'viajando'].some(function (c) { return root.classList.contains(c); });
      if (tapado && Date.now() - t0 < 8000) return setTimeout(esperar, 120);
      if (pg !== 'missing-xi' && enJuego()) return marcar();   // ya va a media partida: no interrumpir
      abrir({ solo: true });
    })();
  }
  window.ISAC_AYUDA = { abrir: abrir };
  if (document.readyState === 'complete') iniciar(); else window.addEventListener('load', iniciar);
})();
