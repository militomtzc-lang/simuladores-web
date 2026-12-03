/* ISAC GAMES · capa de celular del HUB (etapa 2 del plan de la app; v2026-12-03c).
   La carga isac-progreso.js solo en el hub (index.html) y solo en pantallas de 600 px o menos; con ?app=0 se ve el
   hub de siempre. No toca index.html: arma la app encima con los mismos datos que usa el hub (lista de juegos de
   isac-juegos.js, deporte del día de estado/status.json, "jugado hoy" y racha de isac-progreso.js) y esconde el hub
   de escritorio. El botón de cuenta sigue las reglas de index.html (CUENTAS_ACTIVAS): aquí solo se lee si está visible.
   Pestañas (barra fija abajo):
   - Hoy: racha y apodo arriba, cuenta regresiva y las tarjetas de los juegos (cuadrícula de 2) con el deporte de
     hoy como etiqueta; jugado = palomita y puntos.
   - Semana: tabla juegos × 7 días con el deporte en texto corto (MLB, NFL, FÚT, NBA, NHL, MULTI). Estimado = punteado.
   - Ranking: tu racha y el ranking de rachas (los rankings de cada juego salen al terminar la partida).
   - Perfil: apodo, racha, lo jugado hoy, cuenta (si está activa), instalar como app, cómo funciona, enlaces,
     fuentes de datos y privacidad (el mismo texto del pie del hub), y el sello de versión.
   Los menús sí se deslizan (regla 1 de la app); los juegos no. */
(function () {
  if (window.ISAC_APP_HUB) return;
  var P = window.ISAC_PROGRESO, J = window.ISAC_JUEGOS, root = document.documentElement;
  var listo = function () { root.classList.remove('isac-app-cargando'); };
  if (!P || !J || !document.getElementById('games')) { console.warn('[isac-app-hub] faltan datos del hub; se queda como está.'); listo(); return; }
  window.ISAC_APP_HUB = true;

  var DEP = { mlb: ['⚾', 'MLB'], nfl: ['🏈', 'NFL'], fut: ['⚽', 'FÚT'], nba: ['🏀', 'NBA'], nhl: ['🏒', 'NHL'], multi: ['🌐', 'MULTI'] };
  var DEP_LARGO = { mlb: 'MLB', nfl: 'NFL', fut: 'Fútbol', nba: 'NBA', nhl: 'NHL', multi: 'Multideporte' };
  var HOY = P.hoy();
  var st = null;   // estado/status.json

  var css = `
  body.ia-hub { background: #f6f8f7; padding-bottom: calc(64px + env(safe-area-inset-bottom)); overflow-x: clip; -webkit-tap-highlight-color: transparent; }
  body.ia-hub > header.topbar, body.ia-hub > main, body.ia-hub > footer { display: none !important; }
  #ia-hub { font-family: 'Sora', system-ui, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; }
  #ia-hub .h-top { position: sticky; top: 0; z-index: 30; background: rgba(246, 248, 247, .94); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
    padding: calc(10px + env(safe-area-inset-top)) 16px 8px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid transparent; }
  #ia-hub .h-top.sombra { border-bottom-color: #e2e8f0; }
  #ia-hub .h-marca { font-family: 'Darker Grotesque', 'Sora', sans-serif; font-weight: 800; font-size: 27px; line-height: 1; color: #00593f; letter-spacing: .01em; white-space: nowrap; }
  #ia-hub .h-marca span { color: #0f172a; }
  #ia-hub .h-chips { margin-left: auto; display: flex; gap: 6px; min-width: 0; }
  #ia-hub .h-chip { display: inline-flex; align-items: center; gap: 4px; min-height: 32px; padding: 0 11px; border-radius: 999px; background: #fff; border: 1px solid #e2e8f0;
    font-size: 13px; font-weight: 700; white-space: nowrap; color: #0f172a; text-decoration: none; min-width: 0; }
  #ia-hub .h-chip.fuego { color: #b45309; }
  #ia-hub .h-chip .nom { white-space: normal; overflow-wrap: anywhere; line-height: 1.1; max-width: 150px; }   /* apodo largo: baja la letra, nunca se corta */
  #ia-hub .panel { display: none; padding: 4px 16px 24px; }
  #ia-hub .panel.on { display: block; animation: ia-hub-entra .22s ease-out; }
  @keyframes ia-hub-entra { from { opacity: 0; transform: translateY(6px); } }
  @media (prefers-reduced-motion: reduce) { #ia-hub .panel.on { animation: none; } }
  #ia-hub h2.t { font-family: 'Darker Grotesque', 'Sora', sans-serif; font-size: 30px; font-weight: 800; line-height: 1; margin: 10px 0 2px; color: #0f172a; }
  #ia-hub .sub { margin: 0 0 14px; font-size: 13px; color: #475569; line-height: 1.4; }
  #ia-hub .sub b { color: #00593f; font-variant-numeric: tabular-nums; }
  /* Hoy: tarjetas */
  #ia-hub .cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  #ia-hub .card { position: relative; display: flex; flex-direction: column; gap: 6px; min-height: 150px; padding: 12px; border-radius: 18px; background: #fff;
    border: 1.5px solid #e2e8f0; box-shadow: 0 1px 2px rgba(15, 23, 42, .04); text-decoration: none; color: inherit; transition: transform .12s ease; }
  #ia-hub .card:active { transform: scale(.97); }
  #ia-hub .card .fila { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  #ia-hub .card .emo { font-size: 30px; line-height: 1; }
  #ia-hub .card .dep { font-size: 11px; font-weight: 700; letter-spacing: .04em; padding: 4px 8px; border-radius: 999px; background: #e6f2ee; color: #00593f; white-space: nowrap; }
  #ia-hub .card h3 { margin: 2px 0 0; font-family: 'Darker Grotesque', 'Sora', sans-serif; font-size: 21px; font-weight: 800; line-height: 1.05; color: #0f172a; overflow-wrap: break-word; }
  #ia-hub .card p { margin: 0; font-size: 12px; line-height: 1.35; color: #475569; }
  #ia-hub .card .cta { margin-top: auto; align-self: flex-start; display: inline-flex; align-items: center; height: 32px; padding: 0 14px; border-radius: 999px;
    background: #00593f; color: #fff; font-size: 13px; font-weight: 700; }
  #ia-hub .card.jugado { border-color: #86c7ae; background: linear-gradient(180deg, #f1faf6, #fff 60%); }
  #ia-hub .card.jugado .cta { background: #fff; color: #00593f; border: 1.5px solid #00593f; }
  #ia-hub .card .ok { font-size: 12px; font-weight: 700; color: #00593f; }
  #ia-hub .card.pronto { opacity: .6; }
  #ia-hub .card.pronto .cta { background: #e2e8f0; color: #475569; }
  /* Semana: tabla juegos × días */
  #ia-hub .sem { width: 100%; border-collapse: separate; border-spacing: 2px; table-layout: fixed; margin: 0 -2px; }
  #ia-hub .sem th { font-size: 10.5px; font-weight: 700; color: #475569; padding: 2px 0 4px; text-align: center; line-height: 1.15; }
  #ia-hub .sem th.hoy { color: #00593f; }
  #ia-hub .sem th:first-child { width: 25%; }
  #ia-hub .sem td { height: 34px; padding: 0 1px; text-align: center; font-size: var(--ia-sem-f, 10.5px); font-weight: 700; letter-spacing: .02em; border-radius: 8px; white-space: nowrap; overflow: hidden; }
  #ia-hub .sem td.j { text-align: left; font-size: 11px; overflow-wrap: anywhere; font-weight: 700; color: #0f172a; white-space: normal; line-height: 1.15; padding-right: 4px; overflow: visible; }
  #ia-hub .sem td.d-mlb { background: #e7efff; color: #1d4ed8; }
  #ia-hub .sem td.d-nfl { background: #fdeee2; color: #b45309; }
  #ia-hub .sem td.d-fut { background: #e3f5ea; color: #15803d; }
  #ia-hub .sem td.d-nba { background: #fde7e7; color: #b91c1c; }
  #ia-hub .sem td.d-nhl { background: #e6f4f7; color: #0e7490; }
  #ia-hub .sem td.d-multi { background: #eef0f3; color: #475569; }
  #ia-hub .sem td.est { background: #fff; outline: 1.5px dashed currentColor; outline-offset: -2px; }
  #ia-hub .sem td.hoy { box-shadow: inset 0 0 0 2px #00593f; }
  #ia-hub .nota { font-size: 12px; color: #64748b; line-height: 1.45; margin: 12px 0 0; }
  #ia-hub .nota a, #ia-hub .lnk { color: #00593f; font-weight: 700; }
  /* Ranking */
  #ia-hub .yo { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 18px; background: #00593f; color: #fff; margin-bottom: 14px; }
  #ia-hub .yo .n { white-space: nowrap; font-family: 'Darker Grotesque', 'Sora', sans-serif; font-size: 44px; font-weight: 800; line-height: .9; }
  #ia-hub .yo .x { font-size: 13px; line-height: 1.4; }
  #ia-hub .rk { list-style: none; margin: 0; padding: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; }
  #ia-hub .rk li { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 14px; border-top: 1px solid #eef2f6; font-size: 14px; }
  #ia-hub .rk li:first-child { border-top: 0; }
  #ia-hub .rk li.yo-f { background: #e6f2ee; font-weight: 700; color: #00593f; }
  #ia-hub .rk .p { width: 30px; font-weight: 700; color: #64748b; font-variant-numeric: tabular-nums; }
  #ia-hub .rk .nm { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  #ia-hub .rk .r { font-weight: 800; color: #b45309; white-space: nowrap; }
  #ia-hub .btn2 { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1.5px solid #00593f;
    background: #fff; color: #00593f; font: 700 14px 'Sora', sans-serif; text-decoration: none; cursor: pointer; }
  #ia-hub .btn1 { background: #00593f; color: #fff; }
  /* Perfil */
  #ia-hub .caja { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 14px 16px; margin-bottom: 12px; }
  #ia-hub .caja h3 { margin: 0 0 8px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: #64748b; }
  #ia-hub .caja p { margin: 0 0 8px; font-size: 13px; line-height: 1.5; color: #334155; }
  #ia-hub .caja p:last-child { margin-bottom: 0; }
  #ia-hub .stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  #ia-hub .stat { background: #f6f8f7; border-radius: 12px; padding: 10px 12px; }
  #ia-hub .stat b { display: block; font-family: 'Darker Grotesque', 'Sora', sans-serif; font-size: 30px; font-weight: 800; line-height: 1; color: #00593f; }
  #ia-hub .stat span { font-size: 12px; color: #475569; }
  #ia-hub .hoyj { list-style: none; margin: 8px 0 0; padding: 0; font-size: 13px; }
  #ia-hub .hoyj li { display: flex; justify-content: space-between; gap: 8px; padding: 6px 0; border-top: 1px solid #eef2f6; }
  #ia-hub .enl { display: flex; flex-direction: column; }
  #ia-hub .enl a { display: flex; align-items: center; min-height: 46px; border-top: 1px solid #eef2f6; color: #0f172a; text-decoration: none; font-size: 14px; font-weight: 600; }
  #ia-hub .enl a:first-child { border-top: 0; }
  #ia-hub .enl a::after { content: '›'; margin-left: auto; color: #94a3b8; font-size: 20px; }
  #ia-hub .legal p { font-size: 11.5px; color: #64748b; }
  #ia-hub .sello { text-align: center; font-size: 11px; letter-spacing: .04em; color: #94a3b8; margin: 4px 0 0; }
  /* barra de pestañas */
  #ia-hub-tabs { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; max-width: 600px; margin: 0 auto; display: grid; grid-template-columns: repeat(4, 1fr);
    background: rgba(255, 255, 255, .96); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-top: 1px solid #e2e8f0;
    padding: 4px 4px calc(4px + env(safe-area-inset-bottom)); }
  #ia-hub-tabs button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 52px; border: 0; background: none;
    font: 600 11px 'Sora', sans-serif; color: #64748b; cursor: pointer; border-radius: 12px; }
  #ia-hub-tabs button svg { width: 24px; height: 24px; }
  #ia-hub-tabs button.on { color: #00593f; }
  #ia-hub-tabs button.on svg { stroke-width: 2.4; }
  `;
  var ICON = {
    hoy: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    semana: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>',
    ranking: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>'
  };
  var TABS = [['hoy', 'Hoy'], ['semana', 'Semana'], ['ranking', 'Ranking'], ['perfil', 'Perfil']];

  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function masDias(f, n) { return new Date(Date.parse(f + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
  function fechaLarga(f) { var t = new Date(f + 'T12:00:00Z').toLocaleDateString('es-MX', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); }
  function diaCorto(f) { var t = new Date(f + 'T12:00:00Z').toLocaleDateString('es-MX', { timeZone: 'UTC', weekday: 'short' }).replace('.', ''); return t.charAt(0).toUpperCase() + t.slice(1, 3); }
  function activos() { return J.GAMES.filter(function (g) { return g.estado === 'activo'; }); }
  function deportes(fecha) { return J.deportesDelDia(st, fecha); }
  function jugados() { try { return P.jugadoHoy() || {}; } catch (e) { return {}; } }
  function apodo() {
    try { var s = P.cuenta && P.cuenta.leerSesion(); if (s && s.nickname) return s.nickname; } catch (e) {}
    try { return (localStorage.getItem('isac_player_nickname') || '').trim(); } catch (e) { return ''; }
  }
  /* botón de cuenta del hub (lo prende/apaga index.html según CUENTAS_ACTIVAS, la sesión y la app instalada) */
  function cuentaVisible() { var b = document.getElementById('cuentaBtn'); return b && !b.hidden ? b : null; }
  var racha = 0, rachaHoy = false, rankRows = null, rankErr = false;

  /* ---------- armado ---------- */
  var st0 = document.createElement('style'); st0.id = 'ia-hub-css'; st0.textContent = css; document.head.appendChild(st0);
  if (!document.querySelector('link[href*="Darker+Grotesque"]')) {
    var lf = document.createElement('link'); lf.rel = 'stylesheet';
    lf.href = 'https://fonts.googleapis.com/css2?family=Darker+Grotesque:wght@800&display=swap';
    document.head.appendChild(lf);
  }
  var app = el('div'); app.id = 'ia-hub';
  var top = el('div', 'h-top', '<div class="h-marca">ISAC <span>GAMES</span></div><div class="h-chips"></div>');
  app.appendChild(top);
  var paneles = {};
  TABS.forEach(function (t) { var p = el('section', 'panel'); p.dataset.p = t[0]; p.setAttribute('aria-label', t[1]); paneles[t[0]] = p; app.appendChild(p); });
  var barra = el('nav'); barra.id = 'ia-hub-tabs'; barra.setAttribute('aria-label', 'Secciones');
  barra.innerHTML = TABS.map(function (t) {
    return '<button type="button" data-t="' + t[0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[t[0]] + '</svg>' + t[1] + '</button>';
  }).join('');
  document.body.appendChild(app); document.body.appendChild(barra);
  document.body.classList.add('ia-hub');

  var actual = 'hoy';
  try { var g0 = sessionStorage.getItem('isac_hub_tab'); if (g0 && paneles[g0]) actual = g0; } catch (e) {}
  function ir(t, arriba) {
    actual = t;
    try { sessionStorage.setItem('isac_hub_tab', t); } catch (e) {}
    Object.keys(paneles).forEach(function (k) { paneles[k].classList.toggle('on', k === t); });
    barra.querySelectorAll('button').forEach(function (b) { var on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    pintar();
    if (arriba) window.scrollTo(0, 0);
    if (t === 'ranking') cargarRanking();
  }
  barra.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) ir(b.dataset.t, true); });
  window.addEventListener('scroll', function () { top.classList.toggle('sombra', window.scrollY > 4); }, { passive: true });

  /* ---------- pintado ---------- */
  function chips() {
    var c = top.querySelector('.h-chips'), nick = apodo(), b = cuentaVisible();
    var html = '<a class="h-chip fuego" href="#" data-ir="ranking" aria-label="Tu racha: ' + racha + ' días">🔥 ' + racha + '</a>';
    if (nick) html += '<a class="h-chip" href="#" data-ir="perfil"><span class="nom" style="font-size:' + (nick.length > 18 ? 10 : nick.length > 12 ? 11.5 : 13) + 'px">' + esc(nick) + '</span></a>';
    else if (b) html += '<a class="h-chip" href="perfil.html">👤 Entrar</a>';
    if (c.innerHTML !== html) c.innerHTML = html;
  }
  top.addEventListener('click', function (e) { var a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); ir(a.dataset.ir, true); } });

  function cuentaRegresiva() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var s = 86400 - ((+p.hour % 24) * 3600 + (+p.minute) * 60 + (+p.second)), d = function (n) { return String(n).padStart(2, '0'); };
    return d(Math.floor(s / 3600)) + ':' + d(Math.floor(s % 3600 / 60)) + ':' + d(s % 60);
  }
  function pintarHoy() {
    var p = paneles.hoy, jg = jugados(), dd = deportes(HOY).deportes, n = 0;
    var cards = activos().concat(J.GAMES.filter(function (g) { return g.estado !== 'activo'; })).map(function (g) {
      var pts = jg[g.id], hecho = g.estado === 'activo' && pts !== undefined;
      if (hecho) n++;
      var d = g.seccion === 'multi' ? 'multi' : (DEP[dd[g.id]] ? dd[g.id] : 'multi'), tag = DEP[d];
      var tagTxt = d === 'multi' ? '🌐 Multi' : tag[0] + ' ' + DEP_LARGO[d];
      var tagAria = DEP_LARGO[d];
      var cta = g.estado !== 'activo' ? 'Pronto' : (hecho ? 'Ver resultado' : 'Jugar');
      var inner = '<div class="fila"><span class="emo" aria-hidden="true">' + g.emoji + '</span><span class="dep" aria-label="Deporte de hoy: ' + tagAria + '">' + tagTxt + '</span></div>' +
        '<h3>' + esc(g.nombre) + '</h3><p>' + esc(g.desc) + '</p>' +
        (hecho ? '<span class="ok">✓ Jugado hoy · ' + pts + ' pts</span>' : '') + '<span class="cta">' + cta + '</span>';
      return g.estado === 'activo'
        ? '<a class="card' + (hecho ? ' jugado' : '') + '" data-game="' + g.id + '" href="' + esc(g.url) + '">' + inner + '</a>'
        : '<div class="card pronto" data-game="' + g.id + '">' + inner + '</div>';
    }).join('');
    var total = activos().length;
    var html = '<h2 class="t">' + esc(fechaLarga(HOY)) + '</h2>' +
      '<p class="sub">' + (n ? 'Llevas <b>' + n + ' de ' + total + '</b> retos de hoy. ' : 'Un reto nuevo en cada juego, todos los días. ') +
      'Próximo reto en <b id="ia-hub-cr">' + cuentaRegresiva() + '</b></p><div class="cards">' + cards + '</div>';
    if (p.dataset.k !== html.replace(/id="ia-hub-cr">[^<]*/, '')) { p.innerHTML = html; p.dataset.k = html.replace(/id="ia-hub-cr">[^<]*/, ''); }
  }
  function pintarSemana() {
    var p = paneles.semana, dias = [], i;
    for (i = 0; i < 7; i++) dias.push(masDias(HOY, i));
    var dd = dias.map(deportes);
    var head = '<tr><th scope="col">Juego</th>' + dias.map(function (f, k) {
      return '<th scope="col" class="' + (k === 0 ? 'hoy' : '') + '">' + (k === 0 ? 'Hoy' : diaCorto(f)) + '<br>' + (+f.slice(8)) + '</th>';
    }).join('') + '</tr>';
    var filas = activos().map(function (g) {
      return '<tr><td class="j" scope="row">' + esc(g.nombre) + '</td>' + dd.map(function (r, k) {
        var d = g.seccion === 'multi' ? 'multi' : (DEP[r.deportes[g.id]] ? r.deportes[g.id] : 'multi');
        var est = r.estimado.indexOf(g.id) >= 0 && !g.seccion;
        return '<td class="d-' + d + (est ? ' est' : '') + (k === 0 ? ' hoy' : '') + '" title="' + DEP_LARGO[d] + (est ? ' (estimado)' : '') + '"><span>' + DEP[d][1] + '</span></td>';
      }).join('') + '</tr>';
    }).join('');
    var html = '<h2 class="t">Semana</h2><p class="sub">Qué deporte le toca a cada juego hoy y los próximos 6 días. Cada reto se abre a las 12:00 a. m. (hora CDMX).</p>' +
      '<table class="sem"><thead>' + head + '</thead><tbody>' + filas + '</tbody></table>' +
      '<p class="nota">Borde punteado = estimado (su contenido todavía no se genera y puede cambiar). ISACBOT Adivina siempre va como MULTI para no dar pistas del jugador del día.</p>';
    if (p.dataset.k !== html) { p.innerHTML = html; p.dataset.k = html; ajustarSemana(); }
  }
  /* si alguna etiqueta no cabe en su celda, baja la letra de todas (nunca se corta) */
  function ajustarSemana() {
    var t = paneles.semana.querySelector('.sem');
    if (!t || !t.offsetWidth) return;
    for (var f = 10.5; f >= 7; f -= 0.5) {
      root.style.setProperty('--ia-sem-f', f + 'px');
      if (Array.prototype.every.call(t.querySelectorAll('td:not(.j)'), function (c) { return c.firstChild.offsetWidth <= c.clientWidth - 6; })) break;
    }
  }
  function pintarRanking() {
    var p = paneles.ranking, nick = apodo();
    var x = racha === 0 ? 'Completa al menos un reto de hoy para empezar tu racha.'
      : (racha === 1 ? '1 día seguido jugando.' : racha + ' días seguidos jugando.') + (rachaHoy ? ' ¡Hoy ya cuenta!' : ' Juega un reto hoy para no perderla.');
    var lista;
    if (rankErr) lista = '<p class="nota">No se pudo cargar el ranking. Intenta más tarde.</p>';
    else if (!rankRows) lista = '<p class="nota">Cargando…</p>';
    else {
      var top10 = rankRows.filter(function (r) { return r.racha > 0 || r.es_yo; });
      lista = top10.length ? '<ol class="rk">' + top10.map(function (r) {
        return '<li class="' + (r.es_yo ? 'yo-f' : '') + '"><span class="p">' + (r.racha > 0 ? '#' + r.pos : '—') + '</span><span class="nm">' + esc(r.nickname) + (r.es_yo ? ' (tú)' : '') + '</span><span class="r">🔥 ' + r.racha + '</span></li>';
      }).join('') + '</ol>' : '<p class="nota">Nadie tiene racha todavía. ¡Sé el primero!</p>';
    }
    var html = '<h2 class="t">Ranking</h2><p class="sub">Racha = días seguidos con al menos un reto de hoy completado (cualquier juego).</p>' +
      '<div class="yo"><span class="n">🔥 ' + racha + '</span><span class="x">' + esc(x) + (nick ? '' : '<br>Tu apodo sale en el ranking cuando guardas un score en algún juego.') + '</span></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 8px"><h3 style="margin:0;font-size:13px;letter-spacing:.06em;color:#64748b">RANKING DE RACHAS</h3>' +
      '<button type="button" class="btn2" id="ia-hub-rk" style="min-height:36px;padding:0 14px;font-size:13px">Actualizar</button></div>' + lista +
      '<p class="nota">El ranking de cada juego sale al terminar tu partida (los mejores y tu lugar). El ranking completo de cada juego está en el hub de escritorio.</p>';
    if (p.dataset.k !== html) { p.innerHTML = html; p.dataset.k = html; }
  }
  function pintarPerfil() {
    var p = paneles.perfil, nick = apodo(), jg = jugados(), b = cuentaVisible();
    var hechos = activos().filter(function (g) { return jg[g.id] !== undefined; });
    var pwa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var notas = Array.prototype.map.call(document.querySelectorAll('main .notes .note'), function (n) {
      var h = n.querySelector('h3'), t = n.querySelector('p');
      return '<p><b>' + esc(h ? h.textContent : '') + '.</b> ' + esc(t ? t.textContent : '') + '</p>';
    }).join('');
    var legal = Array.prototype.map.call(document.querySelectorAll('footer .legal'), function (x) { return '<p>' + esc(x.textContent.replace(/\s+/g, ' ').trim()) + '</p>'; }).join('');
    var html = '<h2 class="t">' + (nick ? esc(nick) : 'Perfil') + '</h2><p class="sub">' + (nick ? 'Tu apodo en los rankings.' : 'Todavía no tienes apodo: lo eliges la primera vez que guardas un score en un juego.') + '</p>' +
      '<div class="caja"><div class="stats"><div class="stat"><b>🔥 ' + racha + '</b><span>' + (racha === 1 ? 'día de racha' : 'días de racha') + '</span></div>' +
      '<div class="stat"><b>' + hechos.length + '/' + activos().length + '</b><span>retos de hoy</span></div></div>' +
      (hechos.length ? '<ul class="hoyj">' + hechos.map(function (g) { return '<li><span>' + g.emoji + ' ' + esc(g.nombre) + '</span><b>' + jg[g.id] + ' pts</b></li>'; }).join('') + '</ul>' : '') + '</div>' +
      (b ? '<div class="caja"><h3>Cuenta</h3><p>Opcional: entra con tu correo (sin contraseña) para guardar tu racha y tus scores en todos tus dispositivos.</p>' +
        '<a class="btn2 btn1" href="perfil.html">' + esc(b.textContent) + '</a></div>' : '') +
      (!pwa ? '<div class="caja"><h3>Tenerlo como app</h3><p>' + (ios ? 'En Safari toca <b>Compartir</b> (el cuadro con flecha) y luego <b>Agregar a inicio</b>.' : 'En el menú del navegador elige <b>Instalar app</b> o <b>Agregar a pantalla de inicio</b>.') + '</p></div>' : '') +
      '<div class="caja"><h3>Cómo funciona</h3>' + notas + '</div>' +
      '<div class="caja enl"><a href="rotacion.html">📅 Rotación completa de la semana</a><a href="privacidad.html">🔒 Aviso de privacidad</a></div>' +
      '<div class="caja legal"><h3>Datos y privacidad</h3>' + legal + '</div>' +
      '<p class="sello" id="ia-hub-sello">ISAC GAMES ' + esc(P.version || '') + '</p>';
    if (p.dataset.k !== html) { p.innerHTML = html; p.dataset.k = html; }
  }
  function pintar() {
    try {
      chips();
      if (actual === 'hoy') pintarHoy(); else if (actual === 'semana') pintarSemana(); else if (actual === 'ranking') pintarRanking(); else pintarPerfil();
    } catch (e) { console.warn('[isac-app-hub]', e); }
  }

  /* ---------- datos ---------- */
  function leerRacha() {
    try { racha = P.rachaLocal(); rachaHoy = Object.keys(jugados()).length > 0; } catch (e) {}
    if (rankRows) { var yo = rankRows.filter(function (r) { return r.es_yo; })[0]; if (yo && yo.racha > racha) racha = yo.racha; }
  }
  var pidiendo = false;
  function cargarRanking(forzar) {
    if (pidiendo || (rankRows && !forzar)) return;
    pidiendo = true; rankErr = false;
    if (forzar) { rankRows = null; pintar(); }
    P.ranking(10).then(function (rows) { rankRows = rows || []; }).catch(function () { rankErr = true; })
      .then(function () { pidiendo = false; leerRacha(); pintar(); });
  }
  app.addEventListener('click', function (e) { if (e.target.id === 'ia-hub-rk') cargarRanking(true); });
  fetch('estado/status.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (j) { st = j; pintar(); }).catch(function () {});
  function refrescar() { HOY = P.hoy(); leerRacha(); pintar(); }
  window.addEventListener('pageshow', refrescar);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refrescar(); });
  window.addEventListener('resize', function () { if (actual === 'semana') ajustarSemana(); });
  setInterval(function () {
    var c = document.getElementById('ia-hub-cr'); if (c) c.textContent = cuentaRegresiva();
    if (P.hoy() !== HOY) refrescar();   // pasó la medianoche con la app abierta
  }, 1000);

  leerRacha();
  ir(actual, false);
  cargarRanking();   // para la racha del servidor (puede ser mayor que la local)
  listo();
})();
