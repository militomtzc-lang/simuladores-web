/* ISAC GAMES · pantalla de entrada del hub (2026-12-04).
   Al abrir el hub, si la persona NO tiene sesión de cuenta, aparece una pantalla con "Entrar con correo" y
   "Jugar como invitado", y una explicación de para qué sirve registrarse (guardar racha y ranking).
   - Con sesión abierta (isac_sesion_v1, ver isac-progreso.js) nunca aparece.
   - "Jugar como invitado" la cierra durante esta visita (sessionStorage): al volver de un juego no
     reaparece, pero sí en la siguiente visita o al volver a abrir la app.
   - "Entrar con correo" lleva a perfil.html con el correo ya escrito (se pasa por sessionStorage, nunca
     en la URL). Ahí se acepta el aviso de privacidad, llega el código de 6 dígitos y se crea la cuenta.
   - ?entrada=0 en la URL la apaga (para pruebas).
   - En los juegos (2026-12-30) la carga isac-progreso.js y sale al TERMINAR el reto de hoy, sin sesión: «guarda tu
     racha». Hacía falta porque quien entra directo a un juego nunca ve el hub. Máximo una vez al día; después de
     3 «Ahora no», una vez por semana (localStorage isac_entrada_fin). Tras registrarse, perfil.html ofrece volver al juego.
   En el hub se carga con <script src="isac-entrada.js" defer></script> en index.html, junto con CUENTAS_ACTIVAS = true. */
(function () {
  'use strict';
  var VISTA = 'isac_entrada_vista', CORREO = 'isac_entrada_correo';
  function ss(get, k, v) { try { return get ? sessionStorage.getItem(k) : (v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v)); } catch (e) { return null; } }
  function conSesion() {
    try { var P = window.ISAC_PROGRESO; var s = P && P.cuenta && P.cuenta.leerSesion(); return !!(s && s.access_token); } catch (e) { return false; }
  }
  var P0 = window.ISAC_PROGRESO || {}, pagina = P0.paginaActual ? P0.paginaActual() : 'hub', enJuego = pagina !== 'hub';
  var ROOT = enJuego && P0.cuenta ? P0.cuenta.ROOT : '', FIN = 'isac_entrada_fin';
  if (/[?&]entrada=0\b/.test(location.search) || conSesion() || (!enJuego && ss(true, VISTA) === '1')) return;

  var css =
    '#isac-entrada{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;' +
    'background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);font-family:Sora,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;}' +
    '#isac-entrada .ie-card{width:100%;max-width:420px;max-height:100%;overflow:auto;background:#fff;border-radius:20px;border-top:5px solid #00593f;' +
    'box-shadow:0 20px 50px rgba(0,0,0,.25);padding:20px 20px 16px;color:#0f172a;text-align:center;}' +
    '#isac-entrada img{height:84px;width:auto;margin:0 auto 4px;display:block;}' +
    '#isac-entrada h2{margin:0 0 4px;font-size:1.35rem;line-height:1.2;color:#00593f;font-weight:800;}' +
    '#isac-entrada .ie-lead{margin:0 0 12px;font-size:.92rem;color:#475569;line-height:1.4;}' +
    '#isac-entrada ul{list-style:none;margin:0 0 14px;padding:10px 12px;background:#e6f2ee;border-radius:14px;text-align:left;display:grid;gap:6px;}' +
    '#isac-entrada li{font-size:.86rem;line-height:1.35;color:#0f172a;display:flex;gap:8px;}' +
    '#isac-entrada li span{flex:none;}' +
    '#isac-entrada form{display:grid;gap:8px;margin:0;}' +
    '#isac-entrada input{font:inherit;font-size:16px;min-height:48px;border:1px solid #cbd5e1;border-radius:12px;padding:0 14px;width:100%;color:#0f172a;background:#fff;}' +
    '#isac-entrada input:focus{outline:2px solid #00593f;outline-offset:1px;border-color:#00593f;}' +
    '#isac-entrada button{font:inherit;font-size:1rem;font-weight:700;min-height:48px;border-radius:999px;border:0;cursor:pointer;width:100%;}' +
    '#isac-entrada .ie-si{background:#00593f;color:#fff;}' +
    '#isac-entrada .ie-si:hover{background:#007554;}' +
    '#isac-entrada .ie-no{background:transparent;color:#00593f;border:2px solid #00593f;margin-top:8px;}' +
    '#isac-entrada .ie-err{color:#991b1b;font-size:.82rem;font-weight:700;min-height:0;margin:0;}' +
    '#isac-entrada .ie-legal{margin:10px 0 0;font-size:.72rem;color:#64748b;line-height:1.4;}' +
    '#isac-entrada .ie-legal a{color:#00593f;}' +
    '@media (max-height:720px){#isac-entrada img{display:none;}#isac-entrada .ie-card{padding:16px;}#isac-entrada ul{margin-bottom:10px;}}' +
    '@media (max-height:560px){#isac-entrada ul{display:none;}}' +
    'html.isac-entrada-abierta,html.isac-entrada-abierta body{overflow:hidden;}';

  function finLeer() { try { return JSON.parse(localStorage.getItem(FIN) || '{}') || {}; } catch (e) { return {}; } }
  function finToca() {
    var v = finLeer(), dias = v.d ? Math.round((Date.parse(P0.hoy()) - Date.parse(v.d)) / 864e5) : 99;
    return dias >= ((v.n || 0) >= 3 ? 7 : 1);
  }

  function abrir() {
    if (document.getElementById('isac-entrada') || conSesion()) return;
    var st = document.createElement('style'); st.id = 'isac-entrada-css'; st.textContent = css; document.head.appendChild(st);
    var raiz = document.createElement('div');
    raiz.id = 'isac-entrada';
    raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-labelledby', 'ie-titulo');
    var racha = enJuego ? P0.rachaLocal() : 0;
    raiz.innerHTML =
      '<div class="ie-card">' +
        '<img src="' + ROOT + 'assets/' + (enJuego ? 'ISACLOGOS/celebracion.webp' : 'ISACLOGOS/saluda.webp') + '" alt="" onerror="this.remove()">' +
        '<h2 id="ie-titulo">' + (!enJuego ? '¡Bienvenido a ISAC GAMES!' : racha > 1 ? '🔥 ¡Llevas ' + racha + ' días seguidos!' : '🔥 ¡Empezaste tu racha!') + '</h2>' +
        '<p class="ie-lead">' + (enJuego ? 'Regístrate gratis con tu correo para no perderla.' : 'Un reto deportivo nuevo cada día. Puedes jugar como invitado o crear tu cuenta gratis con tu correo.') + '</p>' +
        '<ul>' +
          '<li><span>🔥</span>Tu racha y tus scores quedan guardados, aunque cambies de celular o de computadora.</li>' +
          '<li><span>🏆</span>Apareces con tu apodo en el ranking de rachas.</li>' +
          '<li><span>✉️</span>Sin contraseña: te mandamos un código de 6 dígitos a tu correo.</li>' +
        '</ul>' +
        '<form novalidate>' +
          '<input type="email" id="ie-correo" inputmode="email" autocomplete="email" placeholder="tu@correo.com" aria-label="Tu correo">' +
          '<p class="ie-err" id="ie-err" aria-live="polite"></p>' +
          '<button type="submit" class="ie-si">✉️ ' + (enJuego ? 'Guardar mi racha' : 'Entrar con correo') + '</button>' +
        '</form>' +
        '<button type="button" class="ie-no" id="ie-invitado">' + (enJuego ? 'Ahora no' : 'Jugar como invitado') + '</button>' +
        '<p class="ie-legal">Tu correo nunca aparece en los rankings. <a href="' + ROOT + 'privacidad.html">Aviso de privacidad</a>.</p>' +
      '</div>';
    document.body.appendChild(raiz);
    document.documentElement.classList.add('isac-entrada-abierta');

    var input = raiz.querySelector('#ie-correo'), err = raiz.querySelector('#ie-err');
    function cerrar() {
      if (!enJuego) ss(false, VISTA, '1');
      document.documentElement.classList.remove('isac-entrada-abierta');
      raiz.remove(); st.remove();
      document.removeEventListener('keydown', teclas);
    }
    function teclas(ev) {
      if (ev.key === 'Escape') { cerrar(); return; }
      if (ev.key !== 'Tab') return;
      var f = raiz.querySelectorAll('input, button, a[href]'), a = f[0], z = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
      else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
    }
    document.addEventListener('keydown', teclas);
    raiz.querySelector('#ie-invitado').addEventListener('click', function () { cerrar(); });
    raiz.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var c = (input.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) { err.textContent = 'Escribe un correo válido.'; input.focus(); return; }
      ss(false, CORREO, c);
      if (enJuego) ss(false, 'isac_entrada_volver', pagina);
      location.href = ROOT + 'perfil.html';
    });
    /* en computadora el cursor va directo al correo; en celular no, para no abrir el teclado sin que lo pidan */
    if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
  }

  if (enJuego) {
    var pendiente = false;
    window.addEventListener('isac-fin', function () {
      if (pendiente || conSesion() || !finToca()) return;
      pendiente = true;
      setTimeout(function esperar() {   // primero que vea su resultado, y nunca mientras escribe su apodo
        var a = document.activeElement;
        if ((a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) || document.querySelector('dialog[open]') || document.hidden) return setTimeout(esperar, 2000);
        var v = finLeer();
        try { localStorage.setItem(FIN, JSON.stringify({ d: P0.hoy(), n: (v.n || 0) + 1 })); } catch (e) {}
        abrir();
      }, 4000);
    });
    return;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', abrir); else abrir();
})();
