/* ISAC GAMES · piezas de la estética de 8 bits que necesitan código: colores por modo, botón claro/oscuro, deportistas y canchas.
   La carga isac-progreso.js junto con isac-8bits.css e isac-figuras.js. No cambia reglas, puntajes ni partidas. */
(function () {
  'use strict';
  var F = window.ISAC_FIGURAS;
  if (!F) { document.documentElement.classList.remove('isac8-cargando'); return; }
  var DEP = { 'futbol': 'fut', 'nfl': 'nfl', 'nba': 'nba', 'mlb': 'mlb', 'nhl': 'nhl', 'f1': 'f1' };
  function sinAcento(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  /* cancha en pixeles: franjas de pasto o duela y las líneas del deporte, vista desde arriba (portería propia abajo) */
  function cancha(dep, w, h) {
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w; c.height = h;
    var tonos = dep === 'nba' ? ['#8a5a34', '#81522e'] : dep === 'nhl' ? ['#cfe3ea', '#c6dce4'] : ['#1f5a3c', '#1b5136'];
    for (var y = 0; y < h; y++) { g.fillStyle = tonos[Math.floor(y / 9) % 2]; g.fillRect(0, y, w, 1); }
    for (var i = 0; i < w * h / 90; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.10)'; g.fillRect((i * 37 + (i * i) % 11) % w, (i * 53) % h, 2, 1); }
    var L = dep === 'nhl' ? '#c0464f' : 'rgba(234,243,239,.5)', m = 3, cx = Math.round(w / 2);
    g.fillStyle = L;
    function caja(x, y, a, b) { g.fillRect(x, y, a, 1); g.fillRect(x, y + b, a + 1, 1); g.fillRect(x, y, 1, b); g.fillRect(x + a, y, 1, b); }
    function arco(x, y, r, desde, hasta) { for (var k = 0, n = Math.ceil(r * 7); k <= n; k++) { var t = (desde + (hasta - desde) * k / n) * Math.PI; g.fillRect(Math.round(x + Math.cos(t) * r), Math.round(y + Math.sin(t) * r), 1, 1); } }
    if (dep === 'mlb') {
      g.fillStyle = '#8f6238';
      var by = h - 10, R = Math.min(w * .42, h * .62);
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {   // diamante de tierra
        var dx = Math.abs(xx - cx), dy = by - yy;
        if (dy >= -4 && dx <= dy + 6 && Math.hypot(xx - cx, dy) < R && dx + Math.abs(dy - R * .45) > R * .36) g.fillRect(xx, yy, 1, 1);
      }
      g.fillStyle = L;
      for (var k2 = 0; k2 < w; k2++) { g.fillRect(cx + k2, by - k2, 1, 1); g.fillRect(cx - k2, by - k2, 1, 1); }
      g.fillStyle = '#f4f7f5'; g.fillRect(cx - 1, by - 1, 3, 3);
      return c;
    }
    caja(m, m, w - 2 * m - 1, h - 2 * m - 1);
    if (dep === 'nfl') {
      for (var yd = m + 8; yd < h - m; yd += 12) { g.fillRect(m, yd, w - 2 * m, 1); }
      for (var j = m + 2; j < h - m; j += 3) { g.fillRect(Math.round(w * .38), j, 2, 1); g.fillRect(Math.round(w * .62) - 2, j, 2, 1); }
      return c;
    }
    var medio = Math.round(h / 2), a = Math.round(w * .44), b = Math.round(h * .15);
    g.fillRect(m, medio, w - 2 * m, 1);
    arco(cx, medio, Math.round(Math.min(w, h) * .13), 0, 2);
    if (dep === 'nba') { a = Math.round(w * .24); b = Math.round(h * .28); arco(cx, h - m, Math.round(w * .36), 1, 2); arco(cx, m, Math.round(w * .36), 0, 1); }
    caja(cx - (a >> 1), h - m - b - 1, a, b); caja(cx - (a >> 1), m, a, b);
    if (dep === 'fut') { var a2 = a >> 1, b2 = b >> 1; caja(cx - (a2 >> 1), h - m - b2 - 1, a2, b2); caja(cx - (a2 >> 1), m, a2, b2); }
    return c;
  }

  function missingXI() {
    var grid = document.getElementById('fieldGrid'), campo = document.getElementById('fieldContainer');
    if (!grid || !campo) return;
    var fondo = null, clave = '';
    function pintarCampo(dep) {
      var w = Math.max(60, Math.round(campo.clientWidth / 4)), h = Math.max(60, Math.round(campo.clientHeight / 4)), k = [dep, w, h].join();
      if (k === clave) return;
      clave = k;
      var c = cancha(dep, w, h);
      c.className = 'field-svg-bg'; c.style.imageRendering = 'pixelated'; c.setAttribute('aria-hidden', 'true');
      if (fondo) fondo.remove();
      var svg = document.getElementById('fieldSvg'); if (svg) svg.style.display = 'none';
      campo.insertBefore(c, campo.firstChild); fondo = c;
    }
    /* en celular solo el apellido (cabe en un renglón y el jugador se ve más grande); el nombre completo queda para lectores de pantalla */
    function corto(el, nombre) {
      var resto = nombre.split(' ').slice(1).join(' ');
      if (!resto || /^(j[uú]nior|jr\.?|i+)$/i.test(resto)) return;
      el.textContent = resto; el.title = nombre; el.setAttribute('aria-label', nombre);
    }
    function vestir() {
      if (typeof puzzle === 'undefined' || !puzzle) return;
      var dep = DEP[sinAcento(puzzle.sport)] || 'fut';
      var equipo = F.equipoEn(dep, puzzle.context) || F.equipoEn(dep, puzzle.theme);
      pintarCampo(dep);
      grid.querySelectorAll('.player-slot').forEach(function (s, i) {
        var c = s.querySelector('.slot-circle');
        if (!c || c.querySelector('canvas')) return;
        var falta = c.classList.contains('blank'), nombre = s.querySelector('.slot-name').textContent;
        var fig = F.dibujar(falta ? { deporte: dep, jugador: '', pose: 'espera', silueta: '#0b1f18' }
          : { deporte: dep, jugador: nombre, equipo: equipo || ' ', pose: c.classList.contains('correct') ? 'accion' : 'espera', izquierda: i % 2 === 1 && (dep === 'fut' || dep === 'mlb') });   // sin voltear donde hay número
        c.textContent = '';
        c.appendChild(fig);
        if (!falta && window.innerWidth <= 600) corto(s.querySelector('.slot-name'), nombre);
        if (falta) { var q = document.createElement('b'); q.textContent = '?'; c.appendChild(q); }
      });
    }
    new MutationObserver(vestir).observe(grid, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(function () { vestir(); }).observe(campo);
    vestir();
    window.dispatchEvent(new Event('resize'));   // la capa de celular vuelve a medir con los jugadores puestos
  }

  /* ---------- colores: pasa los colores fijos del CSS de cada juego a las variables de isac-8bits.css ----------
     Así un solo cambio de data-tema cambia todo, también los juegos que se regeneran cada semana. */
  var FONDO = {
    '--placa': ['ffffff', 'faf6ea'], '--hueco': ['f8fafc', 'f1f5f9', 'f6f8f7', 'eef0f3', 'f1faf6'], '--boton': ['e2e8f0', 'cbd5e1', 'dfe7e3', 'b9c9c1', '94a3b8', '1e293b'],
    '--bien-fondo': ['e6f2ee', 'd3e9e1', 'ecfdf5', 'd1fae5', 'dcfce7', 'bbf7d0', 'a7f3d0', '86efac', 'd9f99d', 'e3f5ea'], '--acento': ['00593f', '007554'],
    '--aviso-fondo': ['fefce8', 'fef3c7', 'fff7ed', 'fed7aa', 'fde68a', 'fdeee2'], '--mal-fondo': ['fee2e2', 'fca5a5', 'fecaca', 'fde7e7'], '--info-fondo': ['e0f2fe', 'e7efff', 'e6f4f7']
  };
  var LETRA = {
    '--texto': ['0f172a', '1e293b'], '--suave': ['334155', '475569', '64748b'], '--tenue': ['94a3b8', 'cbd5e1', 'a8a29e'], '--acento': ['00593f', '007554'],
    '--bien': ['14532d', '166534', '15803d', '047857', '16a34a'], '--aviso': ['854d0e', '9a3412', '78350f', 'b45309', '713f12', '3b2300'],
    '--mal': ['b91c1c', '991b1b', '7f1d1d', 'dc2626'], '--info': ['0c4a6e', '0369a1', '1d4ed8', '0e7490']
  };
  var BORDE = {
    '--apoyo': ['e2e8f0', 'cbd5e1', 'eef2f6', 'f1f5f9', 'a7f3d0', 'c7d3cd', '94a3b8', '86c7ae'], '--acento': ['00593f', '007554', '22c55e', '16a34a', '15803d'],
    '--aviso-borde': ['fde047', 'fcd34d', 'f59e0b', 'fdba74', 'eab308', 'ca8a04'], '--alerta': ['fca5a5', 'f87171', 'dc2626', 'ef4444']
  };
  function indice(t) { var o = {}; Object.keys(t).forEach(function (v) { t[v].forEach(function (c) { o[c] = v; }); }); return o; }
  var iF = indice(FONDO), iL = indice(LETRA), iB = indice(BORDE);
  /* piezas con color propio que se queda: marcadores de época, grupos de Connections y el campo de Krillion */
  var FIJOS = /\.sg-mk|\.lvl-|\.t-|\.flag|\.depth|\.legend|\.field-svg|\.field-row|\.slot-|isac8|\.pop\b/;
  function clave(c) {
    var m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(c || '');
    if (!m || (m[4] !== undefined && +m[4] < 0.6)) return null;
    return [m[1], m[2], m[3]].map(function (n) { return ('0' + (+n).toString(16)).slice(-2); }).join('');
  }
  function poner(st, prop, v) { st.setProperty(prop, 'var(' + v + ')', st.getPropertyPriority(prop)); }
  function regla(r) {
    if (r.cssRules && r.cssRules.length) Array.prototype.forEach.call(r.cssRules, regla);
    var st = r.style;
    if (!st || !r.selectorText || FIJOS.test(r.selectorText)) return;
    var bg = clave(st.getPropertyValue('background-color')), co = clave(st.getPropertyValue('color')), crudo = st.getPropertyValue('background') || '';
    var acento = bg ? iF[bg] === '--acento' : /var\(--green(-dark|-main|-hover)?\)|#00593f|#007554/.test(crudo);
    var deg = st.getPropertyValue('background-image') || crudo;
    if (/gradient/.test(deg) && /255, 255, 255|#fff|var\(--(green-light|bg-card)/.test(deg) && !/url/.test(deg)) { st.setProperty('background', 'var(--placa)'); }
    if (bg && !iF[bg]) return cerco(st);   // fondo con color propio: su letra también se queda
    if (bg) poner(st, 'background-color', iF[bg]);
    if (co === 'ffffff' && acento) poner(st, 'color', '--sobre');
    else if (co === 'ffffff' && bg) poner(st, 'color', '--texto');
    else if (co && iL[co]) poner(st, 'color', iL[co]);
    cerco(st);
  }
  function cerco(st) {
    ['border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'outline-color'].forEach(function (p) {
      var k = clave(st.getPropertyValue(p)); if (k && iB[k]) poner(st, p, iB[k]);
    });
  }
  function traducir(nodo) {
    if (!nodo || nodo.tagName !== 'STYLE' || nodo.id === 'isac8-pre' || nodo.dataset.isac8 === String(nodo.textContent.length) || !nodo.sheet) return;
    nodo.dataset.isac8 = nodo.textContent.length;
    try { Array.prototype.forEach.call(nodo.sheet.cssRules, regla); } catch (e) { console.warn('[isac-8bits] colores', e); }
  }
  document.querySelectorAll('style').forEach(traducir);
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(traducir); }); }).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- modo claro y oscuro ---------- */
  var root = document.documentElement;
  function tema() { return root.dataset.tema === 'claro' ? 'claro' : 'oscuro'; }
  function textoTema() { return tema() === 'claro' ? '🌙 Modo oscuro' : '☀️ Modo claro'; }
  function aplicar(t, guardar) {
    root.dataset.tema = t;
    if (guardar) { try { localStorage.setItem('isac_tema', t); } catch (e) {} }
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'claro' ? '#fbfdfb' : '#101d19';
    document.querySelectorAll('.isac8-tema').forEach(function (b) { b.textContent = textoTema(); });
  }
  function boton(cls) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'isac8-tema' + (cls ? ' ' + cls : ''); b.textContent = textoTema();
    b.onclick = function () { aplicar(tema() === 'claro' ? 'oscuro' : 'claro', true); };
    return b;
  }
  window.ISAC_TEMA = { texto: textoTema, cambiar: function () { aplicar(tema() === 'claro' ? 'oscuro' : 'claro', true); } };
  try {
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
      var g = null; try { g = localStorage.getItem('isac_tema'); } catch (x) {}
      if (!g) aplicar(e.matches ? 'claro' : 'oscuro');
    });
  } catch (e) {}
  window.addEventListener('storage', function (e) { if (e.key === 'isac_tema' && e.newValue) aplicar(e.newValue); });
  function botones() {
    aplicar(tema());
    var barra = document.querySelector('.topbar-inner');
    if (barra) { var c = document.getElementById('cuentaBtn'); barra.insertBefore(boton(), c || null); }
    else if (document.body) {   // en celular la capa esconde esta barra: ahí el botón va en el menú ⋯
      var f = boton('fijo'), n = 0;
      document.body.appendChild(f);
      (function mudar() {   // unos juegos arman su barra de arriba después
        var nav = document.querySelector('.top-nav, .isac-top-nav');
        if (nav) { f.classList.remove('fijo'); f.classList.add('en-nav'); nav.appendChild(f); } else if (n++ < 10) setTimeout(mudar, 300);
      })();
    }
  }

  /* ---------- deportistas en los juegos y el hub ---------- */
  var P = window.ISAC_PROGRESO || {};
  function fig(o) { var c = F.dibujar(o); c.classList.add('isac8-fig'); c.setAttribute('aria-hidden', 'true'); return c; }
  function delDia(dep, extra) {   // un deportista distinto cada día y en cada lugar
    var dia = Math.floor(Date.parse((P.hoy ? P.hoy() : '2027-01-01') + 'T12:00:00Z') / 864e5) + (extra || 0);
    if (dep === 'fut') { var e = ['Argentina', 'México', 'Brasil', 'España', 'Barcelona', 'Alemania', 'Juventus', 'Liverpool'][dia % 8]; return { deporte: 'fut', jugador: e, equipo: e, pose: 'accion' }; }
    var l = F.conocidos.filter(function (x) { return x.deporte === dep; });
    if (!l.length) return delDia(['fut', 'nfl', 'nba', 'mlb', 'nhl', 'f1'][dia % 6], extra);
    var j = l[dia % l.length]; return { deporte: dep, jugador: j.nombre, equipo: j.equipo, pose: 'accion' };
  }
  function vigilar(el, fn) { if (!el) return; fn(); new MutationObserver(fn).observe(el, { childList: true, subtree: true }); }
  function depPuzzle() { var d = P.deporteDelReto && P.deporteDelReto(); return DEP[sinAcento(d)] || (d === 'fut' ? 'fut' : null); }

  function titulo() {
    var h = document.querySelector('.game-header h1'), pg = root.dataset.pagina;
    if (!h || !P.deporteDe) return;
    P.deporteDe(pg, P.hoy()).then(function (d) { h.appendChild(fig(delDia(d === 'multi' ? '' : d, 0))); });
  }
  function higherLower() {
    vigilar(document.getElementById('hl-board'), function () {
      document.querySelectorAll('.hl-card').forEach(function (c, i) {
        var n = c.querySelector('.hl-nombre'); if (!n || c.querySelector('.isac8-fig')) return;
        var dep = depPuzzle(), eq = c.querySelector('.hl-meta'); if (!dep) return;
        c.insertBefore(fig({ deporte: dep, jugador: n.textContent, equipo: F.equipoEn(dep, eq ? eq.textContent : '') || ' ', pose: i ? 'espera' : 'accion' }), n);
      });
    });
  }
  /* vidas de Higher or Lower en computadora: los mismos corazones de pixel que los demás juegos (en la app de celular los pone isac-app.js) */
  function vidas() {
    vigilar(document.getElementById('hud-lives'), function () {
      var n = document.getElementById('hud-lives'), v = n.textContent;
      if (!/^[❤♡]+$/.test(v)) return;
      n.setAttribute('role', 'img'); n.setAttribute('aria-label', (v.split('❤').length - 1) + ' de ' + v.length + ' vidas');
      n.innerHTML = v.replace(/❤/g, '<i class="life-dot"></i>').replace(/♡/g, '<i class="life-dot lost"></i>');
    });
  }
  function grid() {
    vigilar(document.getElementById('grid'), function () {
      document.querySelectorAll('.cell.ok').forEach(function (c) {
        if (c.querySelector('.isac8-fig') || typeof puzzle === 'undefined') return;
        var dep = depPuzzle(), k = +c.dataset.cell, t = (puzzle.rows[Math.floor(k / 3)] || '') + ' ' + (puzzle.cols[k % 3] || ''); if (!dep) return;
        c.insertBefore(fig({ deporte: dep, jugador: c.firstChild.textContent, equipo: F.equipoEn(dep, t) || ' ', pose: 'accion' }), c.firstChild);
      });
    });
  }
  function scoreGuesser() {
    vigilar(document.getElementById('sg-card'), function () {
      if (window.innerWidth <= 600) return;
      var dep = depPuzzle(), lados = Array.prototype.slice.call(document.querySelectorAll('.sg-mk .lado'));
      var eqs = lados.map(function (l) { var b = l.querySelector('b'); return b && dep && F.equipoEn(dep, b.textContent); });
      if (eqs.indexOf(null) >= 0) return;   // los dos o ninguno
      lados.forEach(function (l, i) {
        var eq = eqs[i];
        if (!eq || l.querySelector('.isac8-fig')) return;
        l.appendChild(fig({ deporte: dep, jugador: eq, equipo: eq, pose: 'accion', izquierda: i % 2 === 1 && (dep === 'fut' || dep === 'mlb') }));
      });
    });
  }
  function depTexto(t) { t = sinAcento(t); return /futbol|fut\b/.test(t) ? 'fut' : (/\b(nfl|nba|mlb|nhl|f1)\b/.exec(t) || [''])[0]; }
  function hub() {
    var tira = document.querySelector('.hero-text');
    if (tira) { var d = document.createElement('div'); d.className = 'isac8-equipo'; ['fut', 'nfl', 'nba', 'mlb', 'nhl', 'f1'].forEach(function (x, i) { d.appendChild(fig(delDia(x, i))); }); tira.appendChild(d); }
    vigilar(document.getElementById('games'), function () {
      document.querySelectorAll('#games .card').forEach(function (c, i) {
        if (c.querySelector('.isac8-fig')) return;
        var s = c.closest('.sport-sec'), n = c.querySelector('.tag-sport');
        c.appendChild(fig(delDia(c.dataset.game === 'messi' ? 'fut' : depTexto((n ? n.textContent : '') + ' ' + (s ? s.getAttribute('aria-label') : '')), i)));
      });
    });
    vigilar(document.body, function () {   // la app de celular se arma después
      document.querySelectorAll('#ia-hub .card').forEach(function (c, i) {
        if (c.querySelector('.isac8-fig')) return;
        var n = c.querySelector('.dep');
        c.appendChild(fig(delDia(c.dataset.game === 'messi' ? 'fut' : depTexto(n ? n.textContent : ''), i)));
      });
      var pf = document.querySelector('#ia-hub .panel[data-p="perfil"]');
      if (pf && pf.firstChild && !pf.querySelector('.isac8-tema')) pf.insertBefore(boton(), pf.firstChild);
    });
  }

  function iniciar() {
    document.querySelectorAll('style').forEach(traducir);
    [botones, titulo, missingXI, higherLower, vidas, grid, scoreGuesser].concat(root.dataset.pagina === 'hub' ? [hub] : [])
      .forEach(function (f) { try { f(); } catch (e) { console.warn('[isac-8bits]', e); } });
    root.classList.remove('isac8-cargando');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
