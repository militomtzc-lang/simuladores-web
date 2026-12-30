/* ISAC GAMES · capa "app" para celular (etapa 1 del plan aprobado 2026-12-02; detalle en JuegosISAC/HANDOFF_hub.md).
   La carga isac-progreso.js solo en pantallas de 600 px o menos y solo en los juegos con adaptador
   (hub/isac-app/<juego>.js). No toca el HTML de los juegos: pone encima un esqueleto común y el adaptador
   reacomoda el juego dentro de él.
   - Barra fija arriba (44 pt): ← al hub, ISACBOT, nombre · deporte, contador y menú ⋯ (Archivo, Cómo jugar,
     Ranking, Compartir y el sello de versión).
   - Franja de aviso opcional bajo la barra (modo archivo o el tema del día).
   - Alto real visible = visualViewport (lo que se ve encima del teclado del celular), como krillion_layout.js:
     variables CSS --ia-vt (dónde empieza lo visible), --ia-vh (alto visible), --ia-top (barra + franja) y
     --ia-dock (alto del dock que fija el adaptador).
   - Tarjeta de resultado en una pantalla: la tarjeta del juego (#summary-card) se muestra encima del tablero con
     pestañas: "Resultado" (puntos, Compartir, guardar score, los 3 mejores y TU posición) y otra de detalles.
   - Si faltan las anclas del adaptador, no hace nada (el juego se ve como hoy) y lo avisa en consola.
   - Teclado ISAC (v2026-12-02c, experimento de la etapa 6; Krillion y desde v2026-12-02e ISAC-Grid): en aparatos táctiles, el adaptador que lo pide
     (APP.teclado) cambia el teclado del iPhone por uno propio de alto fijo (--ia-tec), así la pantalla no brinca
     y queda más espacio para el tablero. Las teclas escriben en el MISMO campo del juego (input + Enter), así
     que la lógica y el puntaje no cambian. En el menú ⋯ se cambia entre «ISAC» e «iPhone» (localStorage isac_teclado).
   - v2026-12-02f: el adaptador puede nombrar otros ids del juego (tarjeta, fechas, bot, irHoy; Missing XI).
   - v2026-12-03d: cfg.menu() agrega opciones propias al menú ⋯, arriba de las comunes: { k, icono, texto, accion }
     (cierra el menú y corre accion) o { k, icono, texto, panel } (panel() devuelve el HTML que se despliega). ISACBOT Adivina.
   Reglas, puntajes y partidas guardadas NO cambian: solo se reacomoda lo que ya existe. */
(function () {
  if (window.ISAC_APP) return;
  var P = window.ISAC_PROGRESO || {};
  var VERSION = P.version || '';
  var ROOT = ((document.currentScript && document.currentScript.src) || '').replace(/isac-app\.js.*$/, '');
  var root = document.documentElement;
  var DEPORTES = { mlb: 'MLB', nfl: 'NFL', nba: 'NBA', nhl: 'NHL', fut: 'Fútbol', multi: 'Multideporte', f1: 'Fórmula 1', tenis: 'Tenis' };
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  function listo() { root.classList.remove('isac-app-cargando'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fechaCorta(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    if (!m) return d || '';
    var dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return DIAS[dt.getUTCDay()] + ' ' + (+m[3]) + ' ' + MESES[+m[2] - 1];
  }

  var CSS = `
  body.ia-on { overflow: hidden; overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }
  body.ia-on .top-nav, body.ia-on .game-header, body.ia-on #archive-banner { display: none !important; }
  body.ia-on #isac-aviso-apodo { position: fixed !important; left: 0; right: 0; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px)) !important; z-index: 65 !important; }
  .ia-head { display: none; }
  body.ia-on .ia-head { display: block; position: fixed; left: 0; right: 0; top: var(--ia-vt, 0px); z-index: 60;
    background: #ffffffee; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid #e2e8f0;
    padding-top: env(safe-area-inset-top); font-family: 'Sora', system-ui, sans-serif; color: #0f172a; }
  .ia-bar { height: 44px; display: flex; align-items: center; gap: 6px; padding: 0 4px; max-width: 600px; margin: 0 auto; }
  .ia-btn { flex: none; width: 44px; height: 44px; display: grid; place-items: center; border: 0; background: none; color: #00593f;
    font: 800 22px/1 'Sora', system-ui, sans-serif; text-decoration: none; border-radius: 12px; cursor: pointer; padding: 0; }
  .ia-btn:active { background: #ecfdf5; }
  .ia-bot { flex: none; width: 30px; height: 30px; object-fit: contain; }
  .ia-tit { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; line-height: 1.2; }
  .ia-tit b { font-family: 'Darker Grotesque', sans-serif; font-weight: 800; font-size: 19px; line-height: 1.15; color: #00593f; letter-spacing: .01em; }
  .ia-tit small { font-size: 11px; font-weight: 700; color: #475569; letter-spacing: .04em; }
  .ia-cont { flex: none; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; line-height: 1.2; padding-right: 2px; }
  .ia-cont b { font-family: 'Darker Grotesque', sans-serif; font-weight: 800; font-size: 19px; line-height: 1.15; color: #00593f; white-space: nowrap; }
  .ia-cont small { font-size: 10px; font-weight: 700; color: #64748b; letter-spacing: .06em; white-space: nowrap; }
  .ia-info { display: none; max-width: 600px; margin: 0 auto; padding: 4px 12px 6px; font-size: 12.5px; line-height: 1.3; font-weight: 600; color: #00593f; text-align: center; }
  .ia-info.on { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
  .ia-info.arch { color: #9a3412; flex-wrap: nowrap; font-size: 11.5px; line-height: 1.25; padding: 3px 10px 5px; text-align: left; }
  .ia-info.arch button { flex: none; min-height: 30px; padding: 0 10px; font-size: 12px; }   /* v2026-12-02f: un renglón (más alto para el tablero) */
  .ia-info button { font: 700 12.5px 'Sora', system-ui, sans-serif; color: #fff; background: #00593f; border: 0; border-radius: 999px; min-height: 32px; padding: 0 12px; }
  .ia-info .ia-pr { background: #fff; color: #00593f; border: 1px solid #a7f3d0; }   /* v2026-12-05b: práctica en el archivo */
  /* menú ⋯ */
  .ia-velo { position: fixed; inset: 0; z-index: 80; background: rgba(15, 23, 42, .42); opacity: 0; pointer-events: none; transition: opacity .2s; }
  .ia-velo.on { opacity: 1; pointer-events: auto; }
  .ia-menu { position: fixed; left: 0; right: 0; bottom: 0; z-index: 81; max-width: 600px; margin: 0 auto; background: #fff; border-radius: 20px 20px 0 0;
    max-height: 86vh; overflow-y: auto; overscroll-behavior: contain; padding: 6px 14px calc(14px + env(safe-area-inset-bottom));
    font-family: 'Sora', system-ui, sans-serif; color: #0f172a; transform: translateY(105%); transition: transform .25s cubic-bezier(.2,.8,.3,1); }
  .ia-menu.on { transform: none; }
  .ia-menu .ia-asa { width: 40px; height: 5px; border-radius: 9px; background: #cbd5e1; margin: 4px auto 8px; }
  .ia-item { width: 100%; min-height: 52px; display: flex; align-items: center; gap: 12px; border: 0; border-bottom: 1px solid #eef2f6; background: none;
    font: 700 16px 'Sora', system-ui, sans-serif; color: #0f172a; text-align: left; padding: 0 4px; cursor: pointer; }
  .ia-item span { width: 28px; text-align: center; font-size: 20px; }
  .ia-item i { margin-left: auto; font-style: normal; color: #94a3b8; font-size: 14px; }
  .ia-panel { display: none; padding: 6px 4px 12px; font-size: 14.5px; line-height: 1.5; color: #334155; }
  .ia-panel.on { display: block; }
  .ia-panel ul { padding-left: 1.1rem; margin: .3rem 0; } .ia-panel li { margin: .25rem 0; }
  .ia-dias { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  .ia-dia { min-height: 44px; border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; font: 600 14px 'Sora', system-ui, sans-serif; color: #0f172a; }
  .ia-dia.hoy { border-color: #00593f; color: #00593f; font-weight: 800; }
  .ia-dia.sel { background: #00593f; border-color: #00593f; color: #fff; }
  .ia-sello { text-align: center; font-size: 11.5px; color: #64748b; padding: 12px 0 2px; letter-spacing: .04em; }
  /* crédito del juego: en celular va al pie del menú ⋯ (la pantalla del juego es fija y taparía el del final de la página) */
  body > .isac-credito { display: none !important; }
  /* ranking compacto (menú y tarjeta de resultado) */
  .ia-rank { font-size: 14px; }
  .ia-rank ol { list-style: none; margin: 0; padding: 0; }
  .ia-rank li { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 9px; min-height: 30px; }
  .ia-rank li:nth-child(odd) { background: #f8fafc; }
  .ia-rank li.yo { background: #ecfdf5; outline: 1.5px solid #a7f3d0; font-weight: 800; }
  .ia-rank .p { width: 34px; font-weight: 800; color: #00593f; }
  .ia-rank .n { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .ia-rank .s { font-weight: 800; }
  .ia-rank .nota { color: #64748b; font-size: 12.5px; margin: 6px 2px 0; }
  .ia-rank .sep { text-align: center; color: #94a3b8; min-height: 0; padding: 0; background: none !important; }
  /* tarjeta de resultado en una pantalla */
  body.ia-on #summary-card:not(.hidden) { position: fixed; left: 0; right: 0; z-index: 50; top: calc(var(--ia-vt, 0px) + var(--ia-top, 44px));
    height: calc(var(--ia-vh, 100dvh) - var(--ia-top, 44px)); max-width: 600px; margin: 0 auto !important; box-sizing: border-box;
    border-radius: 0; border-width: 0; border-top: 4px solid #00593f; padding: 0 14px calc(10px + env(safe-area-inset-bottom)) !important;
    display: flex; flex-direction: column; overflow: hidden; background: #fff; animation: ia-sube .3s cubic-bezier(.2,.8,.3,1); }
  @keyframes ia-sube { from { transform: translateY(24px); opacity: 0; } }
  body.ia-on #summary-card .ia-tabs { flex: none; display: flex; gap: 6px; padding: 8px 0; }
  body.ia-on #summary-card .ia-tab { flex: 1; min-height: 40px; border: 1px solid #a7f3d0; background: #ecfdf5; color: #00593f; border-radius: 999px;
    font: 700 14px 'Sora', system-ui, sans-serif; cursor: pointer; }
  body.ia-on #summary-card .ia-tab.on { background: #00593f; border-color: #00593f; color: #fff; }
  body.ia-on #summary-card .ia-cuerpo { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 6px; }
  body.ia-on #summary-card .ia-cuerpo > * { margin-top: 0 !important; margin-bottom: 0 !important; }
  body.ia-on #summary-card .ia-cuerpo.scroll { overflow-y: auto; overscroll-behavior: contain; }
  body.ia-on #summary-card .ia-cuerpo:not([data-tab="det"]) > [data-ia-p="det"],
  body.ia-on #summary-card .ia-cuerpo[data-tab="det"] > :not([data-ia-p="det"]),
  body.ia-on #summary-card [data-ia-p="no"] { display: none !important; }
  body.ia-on #summary-card h2 { font-size: 1.35rem; margin: 2px 0 0; line-height: 1.1; }
  body.ia-on #summary-card .ia-cuerpo > p { font-size: .9rem; line-height: 1.35; }
  body.ia-on #summary-card .emoji-recap { font-size: 1.05rem; line-height: 1.15; letter-spacing: 1px; }
  body.ia-on #summary-card .btn-share { width: 100%; min-height: 46px; }
  body.ia-on #summary-card .nick-input { width: 100%; box-sizing: border-box; margin-bottom: 6px; min-height: 44px; }
  body.ia-on #summary-card #submit-btn { width: 100%; min-height: 46px; }
  body.ia-on #summary-card .ia-rank { flex: none; border-top: 1px solid #e2e8f0; padding-top: 6px; }
  body.ia-on #summary-card .ia-rank h4 { margin: 0 0 4px; font-size: .85rem; letter-spacing: .04em; color: #00593f; display: flex; justify-content: space-between; align-items: center; }
  body.ia-on #summary-card .ia-rank h4 button { font: 700 12px 'Sora', system-ui, sans-serif; color: #00593f; background: none; border: 0; min-height: 32px; padding: 0 4px; }
  body.ia-on #summary-card .ia-cuerpo.apretado h2 { font-size: 1.15rem; }
  body.ia-on #summary-card .ia-cuerpo.apretado > p { font-size: .82rem; }
  body.ia-on #summary-card .ia-cuerpo.apretado .emoji-recap { font-size: .9rem; line-height: 1.05; }
  body.ia-on #summary-card .ia-cuerpo.apretado .ia-rank li { min-height: 26px; padding: 3px 8px; }
  @media (prefers-reduced-motion: reduce) { body.ia-on #summary-card:not(.hidden), .ia-menu, .ia-velo { animation: none; transition: none; } }
  /* teclado ISAC */
  .ia-tec { position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; max-width: 600px; margin: 0 auto; box-sizing: border-box;
    padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); background: #dfe7e3; border-top: 1px solid #c7d3cd;
    display: none; flex-direction: column; gap: 7px; touch-action: none; -webkit-user-select: none; user-select: none; }
  .ia-tec.on { display: flex; }
  .ia-tec .fila { display: flex; gap: 5px; justify-content: center; }
  .ia-tec button { flex: 1 1 0; min-width: 0; height: 44px; border: 0; border-radius: 8px; background: #fff; color: #0f172a; padding: 0;
    font: 600 19px/1 'Sora', system-ui, sans-serif; box-shadow: 0 1px 0 rgba(15, 23, 42, .28); -webkit-tap-highlight-color: transparent; }
  .ia-tec button.esp { background: #b9c9c1; font-size: 14px; font-weight: 700; color: #00593f; flex-grow: 1.5; }
  .ia-tec button.barra { flex-grow: 5; font-size: 13px; color: #64748b; }
  .ia-tec button.ok { background: #00593f; color: #fff; flex-grow: 2; font-size: 15px; }
  .ia-tec button.on { background: #00593f; color: #fff; transform: translateY(-2px); }
  .ia-tec button.ok.on { background: #007554; }
  input.ia-tec-campo { caret-color: transparent; }
  input.ia-tec-campo:focus, input.ia-tec-campo.ia-tec-vivo { outline: none; border-color: #00593f !important; box-shadow: 0 0 0 3px rgba(0, 117, 84, .18) !important; }
  `;

  var cfg = null, head, bar, info, menu, velo, bot, titB, titS, contB, contS;
  var vv = window.visualViewport;
  var deporteStatus = null, deporteFecha = null;

  function setVar(k, v) { if (root.style.getPropertyValue(k) !== v) root.style.setProperty(k, v); }
  function medir() {
    var h = vv ? vv.height : window.innerHeight, t = vv ? vv.offsetTop : 0;
    setVar('--ia-vh', Math.round(h) + 'px');
    setVar('--ia-vt', Math.round(t) + 'px');
    if (head) setVar('--ia-top', Math.round(head.getBoundingClientRect().height) + 'px');
    if (cfg && cfg.dock) {
      var d = cfg.dock();
      var visible = d && d.getClientRects().length && getComputedStyle(d).display !== 'none';
      setVar('--ia-dock', (visible ? Math.round(d.getBoundingClientRect().height) : 0) + 'px');
    }
  }

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* v2026-12-02f: juegos cuya tarjeta de resultado no es #summary-card con .hidden (Missing XI: #summaryCard con
     style.display). cfg.tarjeta = { id, visible: selector CSS de la tarjeta a la vista }: se copian las mismas reglas. */
  function cssTarjeta() {
    var t = cfg.tarjeta;
    if (!t) return '';
    var a = CSS.indexOf('/* tarjeta de resultado en una pantalla */'), b = CSS.indexOf('/* teclado ISAC */');
    return CSS.slice(a, b).split('#summary-card:not(.hidden)').join(t.visible).split('#summary-card').join('#' + t.id);
  }
  function idDe(k, def) { return (cfg && cfg[k]) || def; }

  function construir() {
    var st = el('style', { id: 'isac-app-css' }); st.textContent = CSS + cssTarjeta() + (cfg.css || '');
    document.head.appendChild(st);
    head = el('div', { class: 'ia-head', id: 'ia-head' });
    bar = el('div', { class: 'ia-bar' },
      '<a class="ia-btn" href="' + ROOT + '" aria-label="Volver al hub de ISAC GAMES">←</a>' +
      '<img class="ia-bot" alt="" hidden>' +
      '<div class="ia-tit"><b></b><small></small></div>' +
      '<div class="ia-cont" aria-live="polite"><b></b><small></small></div>' +
      '<button class="ia-btn" type="button" aria-label="Menú" aria-haspopup="dialog">⋯</button>');
    info = el('div', { class: 'ia-info' });
    head.appendChild(bar); head.appendChild(info);
    document.body.appendChild(head);
    bot = bar.querySelector('.ia-bot'); bot.onerror = function () { bot.hidden = true; };
    titB = bar.querySelector('.ia-tit b'); titS = bar.querySelector('.ia-tit small');
    contB = bar.querySelector('.ia-cont b'); contS = bar.querySelector('.ia-cont small');
    titB.textContent = cfg.nombre;
    bar.querySelector('button.ia-btn').onclick = abrirMenu;

    velo = el('div', { class: 'ia-velo' }); velo.onclick = cerrarMenu;
    menu = el('div', { class: 'ia-menu', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menú del juego' });
    document.body.appendChild(velo); document.body.appendChild(menu);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });
  }

  /* ---------- menú ⋯ ---------- */
  function credito() { var c = document.querySelector('.isac-credito'); return c ? '<div class="ia-sello ia-credito">' + esc(c.textContent.trim()) + '</div>' : ''; }
  function abrirMenu() {
    var items = [
      ['arch', '📅', 'Archivo'],
      ['ayuda', '❓', 'Cómo jugar'],
      ['rank', '🏆', 'Ranking'],
      ['comp', '📤', 'Compartir']
    ];
    if (tec) items.push(['tec', '⌨️', 'Teclado: ' + (modoTeclado() === 'isac' ? 'ISAC (cambiar al del iPhone)' : 'iPhone (cambiar al de ISAC)')]);
    if (window.ISAC_TEMA) items.push(['tema', '🎨', esc(window.ISAC_TEMA.texto())]);   // claro u oscuro (estética de 8 bits)
    var extras = {};
    try { ((cfg.menu && cfg.menu()) || []).slice().reverse().forEach(function (x) { extras[x.k] = x; items.unshift([x.k, x.icono, esc(x.texto)]); }); } catch (e) { console.warn('[isac-app] menú', e); }
    menu.innerHTML = '<div class="ia-asa"></div>' + items.map(function (it) {
      var sinFlecha = it[0] === 'comp' || it[0] === 'tec' || it[0] === 'tema' || (it[0] === 'ayuda' && window.ISAC_AYUDA) || (extras[it[0]] && extras[it[0]].accion);
      return '<button type="button" class="ia-item" data-k="' + it[0] + '"><span>' + it[1] + '</span>' + it[2] + '<i>' + (sinFlecha ? '' : '▾') + '</i></button>' +
        '<div class="ia-panel" data-p="' + it[0] + '"></div>';
    }).join('') + credito() + '<div class="ia-sello">ISAC GAMES ' + esc(VERSION) + '</div>';
    menu.querySelectorAll('.ia-item').forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.k, p = menu.querySelector('.ia-panel[data-p="' + k + '"]');
        if (extras[k] && extras[k].accion) { cerrarMenu(); try { extras[k].accion(); } catch (e) { console.warn('[isac-app] menú', e); } return; }
        if (k === 'comp') { compartir(); return; }
        if (k === 'tec') { cambiarTeclado(); return; }
        if (k === 'ayuda' && window.ISAC_AYUDA) { cerrarMenu(); window.ISAC_AYUDA.abrir({ completas: (cfg.ayuda && cfg.ayuda()) || '' }); return; }
        if (k === 'tema') { window.ISAC_TEMA.cambiar(); cerrarMenu(); return; }
        var abierto = p.classList.contains('on');
        menu.querySelectorAll('.ia-panel').forEach(function (x) { x.classList.remove('on'); });
        if (abierto) return;
        p.classList.add('on');
        if (k === 'arch') panelArchivo(p);
        else if (k === 'ayuda') p.innerHTML = (cfg.ayuda && cfg.ayuda()) || '';
        else if (extras[k] && extras[k].panel) p.innerHTML = extras[k].panel();
        else if (k === 'rank') { p.innerHTML = '<div class="ia-rank"><p class="nota">Cargando ranking…</p></div>'; pintarRanking(p.firstChild, 10, true); }
      };
    });
    velo.classList.add('on'); menu.classList.add('on');
  }
  function cerrarMenu() { if (menu) { menu.classList.remove('on'); velo.classList.remove('on'); } }

  function panelArchivo(p) {
    var sel = document.getElementById(idDe('fechas', 'date-select'));
    if (!sel) { p.textContent = 'Este juego no tiene archivo.'; return; }
    var hoy = P.hoy ? P.hoy() : '';
    p.innerHTML = '<p style="margin:0 0 8px;font-size:13px;color:#64748b;">Los días pasados se juegan sin sumar al ranking.</p><div class="ia-dias"></div>';
    var box = p.querySelector('.ia-dias');
    Array.prototype.forEach.call(sel.options, function (o) {
      var b = el('button', { type: 'button', class: 'ia-dia' + (o.value === hoy ? ' hoy' : '') + (o.value === sel.value ? ' sel' : '') },
        esc(fechaCorta(o.value)) + (o.value === hoy ? ' · Hoy' : ''));
      b.onclick = function () {
        cerrarMenu();
        if (sel.value === o.value) return;
        sel.value = o.value;
        sel.dispatchEvent(new Event('change'));
      };
      box.appendChild(b);
    });
  }

  function compartir() {
    if (cfg.terminado && !cfg.terminado()) { aviso('Termina el reto para compartir tu resultado.'); return; }
    cerrarMenu();
    try { if (typeof window.shareResult === 'function') window.shareResult(); } catch (e) { console.warn('[isac-app] compartir', e); }
  }
  function aviso(msg) {
    try { if (typeof window.showToast === 'function') { cerrarMenu(); window.showToast(msg, 'warn'); return; } } catch (e) {}
    alert(msg);
  }

  /* ---------- ranking: los mejores + TU posición ---------- */
  var rankCache = {};
  function traerRanking(forzar) {
    var fecha = cfg.fecha && cfg.fecha(), k = cfg.gameId + '|' + fecha, c = rankCache[k];
    if (!fecha) return Promise.resolve(null);
    if (c && !forzar && Date.now() - c.t < 4000) return c.p;
    var cu = P.cuenta || {};
    var url = (cu.SB_URL || '') + '/rest/v1/game_scores?select=nickname,score,time_seconds,device_id&game_id=eq.' + encodeURIComponent(cfg.gameId) +
      '&puzzle_date=eq.' + fecha + '&order=' + (cfg.orden || 'score.desc,time_seconds.asc') + '&limit=1000';
    var f = cu.fetch || window.fetch;
    var p = f(url, { headers: { apikey: cu.SB_KEY }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function (e) { console.warn('[isac-app] ranking', e); return null; });
    rankCache[k] = { t: Date.now(), p: p };
    return p;
  }
  function pintarRanking(box, top, forzar) {
    return traerRanking(forzar).then(function (rows) {
      if (!box.isConnected && box.parentNode == null) return;
      var yo = (function () { try { return localStorage.getItem('isac_device_id'); } catch (e) { return null; } })();
      var arch = cfg.esArchivo && cfg.esArchivo();
      if (!rows) { box.innerHTML = '<p class="nota">No se pudo cargar el ranking. Revisa tu conexión.</p>'; return; }
      var mia = -1;
      rows.forEach(function (r, i) { if (mia < 0 && yo && r.device_id === yo) mia = i; });
      var fila = function (r, i) {
        return '<li class="' + (i === mia ? 'yo' : '') + '"><span class="p">#' + (i + 1) + '</span><span class="n">' + esc(r.nickname) +
          (i === mia ? ' (Tú)' : '') + '</span><span class="s">' + esc(r.score) + '</span></li>';
      };
      var html = rows.length ? '<ol>' + rows.slice(0, top).map(fila).join('') +
        (mia >= top ? (mia > top ? '<li class="sep">⋮</li>' : '') + fila(rows[mia], mia) : '') + '</ol>' : '';
      var nota = '';
      if (!rows.length) nota = arch ? 'Nadie guardó score ese día.' : 'Aún no hay scores hoy. ¡Sé el primero!';
      else if (mia >= 0) nota = 'Tu posición: #' + (mia + 1) + ' de ' + rows.length + '.';
      else if (arch) nota = 'Modo archivo: tu partida no suma al ranking. ' + rows.length + ' jugadores ese día.';
      else nota = rows.length + ' ' + (rows.length === 1 ? 'jugador' : 'jugadores') + ' en el ranking de hoy.' +
        (cfg.terminado && cfg.terminado() ? '' : ' Termina tu reto para entrar.');
      box.innerHTML = html + '<p class="nota">' + esc(nota) + ' El ranking completo vive en el hub de escritorio.</p>';
    });
  }

  /* ---------- tarjeta de resultado (la llama el adaptador cada vez que el juego pinta su resumen) ---------- */
  var tabActual = 'res';
  function resultado(opts) {
    opts = opts || {};
    var card = document.getElementById(cfg.tarjeta ? cfg.tarjeta.id : 'summary-card');
    if (!card || card.classList.contains('hidden') || card.style.display === 'none') return;
    if (card.querySelector(':scope > .ia-cuerpo')) return;   // ya acomodada (el juego no la volvió a pintar)
    var hijos = Array.prototype.slice.call(card.children), cuerpo = el('div', { class: 'ia-cuerpo' }), enRanking = false;
    hijos.forEach(function (h) {
      if (h.matches(opts.ranking || '.board-header')) enRanking = true;   // de aquí en adelante: el ranking largo del juego
      if (enRanking) h.setAttribute('data-ia-p', 'no');
      else if (opts.detalles && h.matches(opts.detalles)) h.setAttribute('data-ia-p', 'det');
      cuerpo.appendChild(h);
    });
    var rank = el('div', { class: 'ia-rank' }, '<h4>LOS MEJORES <button type="button">Actualizar</button></h4><div></div>');
    var lista = rank.querySelector('div');
    rank.querySelector('button').onclick = function () {
      lista.innerHTML = '<p class="nota">Actualizando…</p>';
      try { if (typeof window.refreshBoard === 'function') window.refreshBoard(); } catch (e) {}
      pintarRanking(lista, 3, true).then(ajustarCuerpo);
    };
    var antesDe = cuerpo.querySelector('[data-ia-p="no"]');
    cuerpo.insertBefore(rank, antesDe);
    if (opts.extraDet) { var x = el('div', { 'data-ia-p': 'det' }); x.appendChild(opts.extraDet); cuerpo.appendChild(x); }
    var tabs = el('div', { class: 'ia-tabs', role: 'tablist' },
      '<button type="button" class="ia-tab" data-t="res">Resultado</button><button type="button" class="ia-tab" data-t="det">' + esc(opts.tituloDet || 'Detalles') + '</button>');
    card.appendChild(tabs); card.appendChild(cuerpo);
    var poner = function (t) {
      tabActual = t; cuerpo.setAttribute('data-tab', t);
      tabs.querySelectorAll('.ia-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-selected', b.dataset.t === t); });
      ajustarCuerpo();
    };
    tabs.querySelectorAll('.ia-tab').forEach(function (b) { b.onclick = function () { poner(b.dataset.t); }; });
    poner(tabActual);
    pintarRanking(lista, 3, true).then(ajustarCuerpo);
    function ajustarCuerpo() {
      cuerpo.classList.remove('apretado', 'scroll');
      if (cuerpo.scrollHeight > cuerpo.clientHeight + 1) cuerpo.classList.add('apretado');
      if (cuerpo.scrollHeight > cuerpo.clientHeight + 1) cuerpo.classList.add('scroll');   // último recurso (pantallas muy bajas)
    }
    setTimeout(ajustarCuerpo, 60);
  }

  /* ---------- barra: título, deporte, contador, ISACBOT y franja ---------- */
  function deporte() {
    var d = null;
    try { d = cfg.deporte ? cfg.deporte() : null; } catch (e) {}
    if (d) return d;
    var f = cfg.fecha && cfg.fecha();
    if (f && f !== deporteFecha && P.deporteDe) {
      deporteFecha = f; deporteStatus = null;
      P.deporteDe(cfg.juego, f).then(function (s) { if (deporteFecha === f) { deporteStatus = s; tick(); } });
    }
    return deporteStatus ? (DEPORTES[deporteStatus] || deporteStatus) : '';
  }
  function poner(n, txt) { if (n.textContent !== txt) n.textContent = txt; }
  /* las vidas llegan como ❤ y ♡; en el estilo de 8 bits se dibujan con el mismo corazón que usan los demás juegos */
  function ponerVidas(n, txt) {
    if (!/[❤♡]/.test(txt) || !document.documentElement.classList.contains('isac8')) { delete n.dataset.v; poner(n, txt); return; }
    if (n.dataset.v === txt) return;
    n.dataset.v = txt;
    n.innerHTML = esc(txt).replace(/[❤♡]+/g, function (v) {
      var q = v.split('❤').length - 1;
      return '<span class="vidas8" role="img" aria-label="' + q + (q === 1 ? ' vida' : ' vidas') + '">' + v.replace(/❤/g, '<i class="life-dot"></i>').replace(/♡/g, '<i class="life-dot lost"></i>') + '</span>';
    });
  }
  function tick() {
    if (!cfg) return;
    try {
      poner(titS, deporte());
      var c = cfg.contador ? cfg.contador() : null;
      poner(contB, c ? String(c[0]) : ''); ponerVidas(contS, c ? String(c[1] || '') : '');
      var img = document.getElementById(idDe('bot', 'isacbot-img'));
      if (img && !img.hidden && img.getAttribute('src')) { if (bot.getAttribute('src') !== img.src) bot.src = img.src; bot.hidden = false; }
      var arch = cfg.esArchivo && cfg.esArchivo(), txt = '', key;
      var pr = arch && P.practica, prA = pr && P.practica.activa(), prP = pr && P.practica.puede();
      if (arch) { txt = (prA ? 'Práctica · ' : 'Archivo · ') + fechaCorta(cfg.fecha()) + ' · no suma al ranking'; key = 'a|' + txt + (prP ? '|p' : ''); }
      else { txt = (cfg.info && cfg.info()) || ''; key = 'i|' + txt; }
      if (info.dataset.k !== key) {
        info.dataset.k = key;
        info.className = 'ia-info' + (txt ? ' on' : '') + (arch ? ' arch' : '');
        /* v2026-12-05b: en un día pasado ya jugado, «Jugar de nuevo» abre una práctica (no suma, la partida guardada no cambia) */
        info.innerHTML = arch ? '<span>' + esc(txt) + '</span>' + (prP ? '<button type="button" class="ia-pr">' + (prA ? '↻ Reiniciar' : '↻ Jugar de nuevo') + '</button>' : '') + '<button type="button" class="ia-hoy">Ir a hoy</button>' : esc(txt);
        var b = info.querySelector('.ia-hoy');
        if (b) b.onclick = function () { try { if (cfg.irHoy) cfg.irHoy(); else window.goToday(); } catch (e) {} };
        var bp = info.querySelector('.ia-pr');
        if (bp) bp.onclick = function () { try { P.practica.empezar(); } catch (e) {} };
      }
    } catch (e) {}
    medir();
  }

  function registrar(c) {
    if (cfg) return;
    var falta = (c.anclas || []).filter(function (s) { return !document.querySelector(s); });
    /* los juegos declaran algunas funciones con const (no quedan en window): se revisan en el ámbito global */
    var faltaFn = (c.funciones || []).filter(function (f) {
      try { return !/^[A-Za-z_$][\w$]*$/.test(f) || new Function('return typeof ' + f)() !== 'function'; } catch (e) { return true; }
    });
    if (falta.length || faltaFn.length) {
      console.warn('[isac-app] ' + c.juego + ': faltan anclas ' + falta.concat(faltaFn).join(', ') + '; el juego se queda como está.');
      listo();
      return;
    }
    cfg = c;
    try {
      construir();
      if (vv) { vv.addEventListener('resize', medir); vv.addEventListener('scroll', medir); }
      window.addEventListener('resize', medir);
      window.addEventListener('orientationchange', medir);
      if (window.ResizeObserver) new ResizeObserver(medir).observe(head);
      document.body.classList.add('ia-on', 'ia-' + c.juego);
      if (c.instalar) c.instalar(API);
      tick();
      setInterval(tick, 500);
      window.scrollTo(0, 0);
    } catch (e) {
      console.warn('[isac-app] ' + c.juego + ': error al instalar la capa', e);
      try { document.body.classList.remove('ia-on', 'ia-' + c.juego); } catch (e2) {}
    }
    listo();
  }

  /* ---------- teclado ISAC ----------
     opts: { input: <input> del juego o fn() -> el <input> de ese momento (ISAC-Grid crea uno nuevo en cada casilla),
             activo: fn() -> true cuando el teclado debe verse }.
     Solo en táctil. Modo «iphone» (menú ⋯) = el campo vuelve a abrir el teclado del sistema, como antes. */
  var tec = null;
  var LETRAS = ['qwertyuiop', 'asdfghjklñ', '#zxcvbnm<', '_>'], NUMEROS = ['1234567890', "-'.&/", '#<', '_>'];
  function modoTeclado() { try { return localStorage.getItem('isac_teclado') === 'iphone' ? 'iphone' : 'isac'; } catch (e) { return 'isac'; } }
  function teclado(opts) {
    if (tec || !opts || !opts.input) return;
    if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
    var campo = typeof opts.input === 'function' ? opts.input : function () { return opts.input; };
    var caja = el('div', { class: 'ia-tec', role: 'group', 'aria-label': 'Teclado' }), capa = 'abc', repT = 0, repI = 0, ultimo = null;
    document.body.appendChild(caja);
    tec = { opts: opts, caja: caja, aplicar: aplicar, campo: campo };
    function pintar() {
      var filas = capa === 'abc' ? LETRAS : NUMEROS;
      caja.innerHTML = filas.map(function (f) {
        var t = (f === '_>' ? ['_', '>'] : f.split('')).map(function (c) {
          if (c === '#') return '<button type="button" class="esp" data-k="capa">' + (capa === 'abc' ? '123' : 'ABC') + '</button>';
          if (c === '<') return '<button type="button" class="esp" data-k="borrar" aria-label="Borrar">⌫</button>';
          if (c === '_') return '<button type="button" class="barra" data-k=" ">espacio</button>';
          if (c === '>') return '<button type="button" class="ok" data-k="enter">Enviar</button>';
          return '<button type="button" data-k="' + c + '">' + c + '</button>';
        }).join('');
        return '<div class="fila">' + t + '</div>';
      }).join('');
    }
    function escribir(k) {
      var inp = campo();
      if (!inp) return;
      var v = inp.value, max = inp.maxLength > 0 ? inp.maxLength : 200;
      if (k === 'borrar') v = v.slice(0, -1);
      else if (v.length < max) {
        if (k === ' ' && (!v || / $/.test(v))) return;
        /* mayúscula al empezar cada palabra (nombres), como el teclado del iPhone */
        v += (!v || / $/.test(v)) ? k.toUpperCase() : k;
      }
      if (v === inp.value) return;
      inp.value = v;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function tecla(b) {
      var k = b.dataset.k;
      if (k === 'capa') { capa = capa === 'abc' ? '123' : 'abc'; pintar(); return; }
      var inp = campo();
      if (k === 'enter') { if (inp) inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })); return; }
      escribir(k);
    }
    function soltar() { clearTimeout(repT); clearInterval(repI); repT = repI = 0; caja.querySelectorAll('button.on').forEach(function (x) { x.classList.remove('on'); }); }
    /* pointerdown (no click): responde al instante, no le quita el foco al campo y no hace zoom por doble toque */
    caja.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('button');
      e.preventDefault();
      if (!b) return;
      soltar(); b.classList.add('on'); tecla(b);
      if (b.dataset.k === 'borrar') repT = setTimeout(function () { repI = setInterval(function () { escribir('borrar'); }, 70); }, 420);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { caja.addEventListener(ev, soltar); });
    /* v2026-12-02d: con el teclado ISAC el campo nunca toma el foco; si lo toma, iOS pone encima su barra de
       autollenado (llave / flechas / OK) aunque su teclado no salga. El juego llama inp.focus(): se ignora en modo ISAC.
       v2026-12-02e: se hace a nivel de página (no por elemento) para que sirva también con campos que el juego crea
       al momento y enfoca en la misma instrucción (ISAC-Grid): el campo queda readonly ANTES de que iOS lo abra. */
    var esCampo = function (n) { var c = campo(); return !!c && n === c; };
    var enfocar = HTMLInputElement.prototype.focus;
    HTMLInputElement.prototype.focus = function () {
      if (modoTeclado() === 'isac' && esCampo(this)) { preparar(this, true); aplicar(); return; }
      return enfocar.apply(this, arguments);
    };
    function sinFoco(e) { if (modoTeclado() === 'isac' && esCampo(e.target)) { preparar(e.target, true); if (e.cancelable) e.preventDefault(); } }
    document.addEventListener('touchstart', sinFoco, { passive: false, capture: true });
    document.addEventListener('mousedown', sinFoco, true);
    document.addEventListener('focusin', function (e) { if (modoTeclado() === 'isac' && esCampo(e.target)) e.target.blur(); }, true);
    function preparar(inp, isac) {
      if (isac) { inp.setAttribute('inputmode', 'none'); inp.readOnly = true; inp.classList.add('ia-tec-campo'); if (document.activeElement === inp) inp.blur(); }
      else if (inp.classList.contains('ia-tec-campo')) { inp.removeAttribute('inputmode'); inp.readOnly = false; inp.classList.remove('ia-tec-campo', 'ia-tec-vivo'); }
    }
    function aplicar() {
      var isac = modoTeclado() === 'isac', inp = campo();
      if (inp) preparar(inp, isac);
      var ver = isac && !!opts.activo();   // sin campo (Grid sin casilla elegida) las teclas no escriben nada
      if (caja.classList.contains('on') !== ver) { caja.classList.toggle('on', ver); document.body.classList.toggle('ia-tec-on', ver); }
      if (ultimo && ultimo !== inp) ultimo.classList.remove('ia-tec-vivo');
      if (inp) inp.classList.toggle('ia-tec-vivo', ver);
      ultimo = inp;
      setVar('--ia-tec', (ver ? Math.round(caja.getBoundingClientRect().height) : 0) + 'px');
    }
    pintar(); aplicar();
    setInterval(aplicar, 250);
    if (window.ResizeObserver) new ResizeObserver(aplicar).observe(caja);
  }
  function cambiarTeclado() {
    var nuevo = modoTeclado() === 'isac' ? 'iphone' : 'isac';
    try { localStorage.setItem('isac_teclado', nuevo); } catch (e) {}
    if (tec) {
      tec.aplicar();
      /* al volver al del iPhone, el toque del menú lo abre de una vez */
      if (nuevo === 'iphone' && tec.opts.activo() && tec.campo()) { try { tec.campo().focus(); } catch (e) {} }
    }
    cerrarMenu();
    try { if (typeof window.showToast === 'function') window.showToast(nuevo === 'isac' ? 'Teclado ISAC activado' : 'Teclado del iPhone activado', 'ok'); } catch (e) {}
  }

  var API = { version: VERSION, registrar: registrar, resultado: resultado, refrescar: function () { tick(); }, medir: medir, esc: esc, fechaCorta: fechaCorta, teclado: teclado };
  window.ISAC_APP = API;

  /* carga el adaptador del juego */
  var juego = P.paginaActual ? P.paginaActual() : null;
  if (!juego) { listo(); return; }
  var s = document.createElement('script');
  s.src = ROOT + 'isac-app/' + juego + '.js?v=' + encodeURIComponent(VERSION);
  s.onerror = function () { console.warn('[isac-app] sin adaptador para ' + juego); listo(); };
  document.head.appendChild(s);
})();
