/* ISAC GAMES: lista de juegos, secciones por deporte y copia del calendario de rotación.
   La usan el hub (index.html) y la página de rotación (rotacion.html), para no duplicar la lógica.
   El deporte REAL de cada día sale de estado/status.json (lo escribe JuegosISAC/status_report.py con
   calendario.py y calendario_plan.json); la copia del calendario de abajo es solo respaldo. */
(function () {
  /* Para agregar un juego: agrega un objeto a este arreglo.
     estado: "activo" (con enlace) o "pronto" (tarjeta gris, sin enlace). seccion: fija la sección (si no, la del deporte del día). */
  const GAMES = [
    { id: "franchise-guesser", nombre: "Franchise Guesser", emoji: "🏆",
      desc: "Adivina la franquicia del día con pistas en cada intento.",
      url: "franchise-guesser/", estado: "activo" },
    { id: "isactrivia", nombre: "ISACtrivia", emoji: "🎯",
      desc: "Trivia deportiva estilo Jeopardy: elige categoría y suma puntos.",
      url: "isactrivia/", estado: "activo" },
    { id: "strands", nombre: "StatStrands", emoji: "🔤",
      desc: "Encuentra las palabras ocultas del día en la cuadrícula.",
      url: "strands/", estado: "activo" },
    { id: "connections", nombre: "ISAC-Connections", emoji: "🧩",
      desc: "Agrupa los elementos que comparten una conexión.",
      url: "connections/", estado: "activo" },
    { id: "missing-xi", nombre: "Missing XI", emoji: "🏟️",
      desc: "Completa la alineación titular del día, un jugador a la vez.",
      url: "missing-xi/", estado: "activo" },
    { id: "krillion", nombre: "ISAC-Krillion", emoji: "🦑",   // calamar: Krillion rota de deporte
      desc: "Responde lo más nicho posible: entre más rara tu respuesta, más profundo baja tu drive.",
      url: "krillion/", estado: "activo" },
    { id: "adivina", nombre: "ISACBOT Adivina", emoji: "🤖",
      desc: "Adivina al jugador del día con preguntas de Sí o No, o piensa en uno y deja que el ISACBOT lo adivine.",
      url: "adivina/", estado: "activo", seccion: "multi" },   // siempre en Multideporte: su deporte sería pista del jugador del día
    { id: "grid", nombre: "ISAC-Grid", emoji: "🔢",
      desc: "Cuadrícula 3x3: encuentra jugadores que crucen equipos y logros. Entre más raro, más puntos.",
      url: "grid/", estado: "activo" },
    { id: "higher-lower", nombre: "Higher or Lower", emoji: "📈",
      desc: "¿Más o menos? Compara temporadas de jugadores: 10 rondas, 3 vidas.",
      url: "higher-lower/", estado: "activo" },   // activo desde v2026-12-04a (carpeta publicada por juegos-weekly)
    { id: "score-guesser", nombre: "Score Guesser", emoji: "🎯",
      desc: "Adivina el marcador de 3 partidos históricos con 3 intentos y pistas.",
      url: "score-guesser/", estado: "activo" },
    { id: "messi", nombre: "Sistema solar de Messi", emoji: "🪐",
      desc: "Lleva el balón de compañero en compañero hasta la estrella del día, en 2 minutos.",
      url: "messi/juego.html", estado: "activo", seccion: "fut" }   // siempre fútbol; sus datos viven en Supabase (JuegosISAC/messi_servidor)
  ];
  const SECCIONES = [
    { id: "mlb", nombre: "MLB", emoji: "⚾", sub: "Béisbol de Grandes Ligas" },
    { id: "nfl", nombre: "NFL", emoji: "🏈", sub: "Futbol americano" },
    { id: "fut", nombre: "Fútbol", emoji: "⚽", sub: "Clubes, selecciones y Mundiales" },
    { id: "nba", nombre: "NBA", emoji: "🏀", sub: "Básquetbol de la NBA" },
    { id: "multi", nombre: "Multideporte", emoji: "🌐", sub: "Un poco de todo" }
  ];
  /* Copia de JuegosISAC/calendario.py (solo respaldo si estado/status.json no carga o no trae ese día) */
  const CAL_INICIO = Date.UTC(2026, 10, 26);
  // ciclo de 6 días: deporte de [grid, krillion, connections, missing-xi] (fase 2: MLB, NFL, fútbol y NBA)
  const CAL_CICLO = [["nba","fut","mlb","nfl"],["mlb","nba","nfl","fut"],["fut","mlb","nba","nfl"],["nba","nfl","fut","mlb"],["nfl","nba","mlb","fut"],["fut","nfl","nba","mlb"]];
  const CAL_ADIVINA = ["fut","multi","nba","mlb","fut","nfl"];
  // Franchise Guesser (fase 3): un deporte por día; "nhl" no tiene sección y va en Multideporte; "multi" = todas las ligas
  const CAL_FRANCHISE = ["mlb","nfl","fut","nba","nhl","multi"];
  // juegos nuevos (2026-12-03): ciclo propio; "nhl" y "f1" no tienen sección y van en Multideporte
  const CAL_HL = ["nba","fut","nfl","mlb","nhl","f1"];
  const CAL_SG = ["nfl","fut","nba","mlb","f1","fut"];
  function deporteCalendario(id, fecha) {
    const i = ((Math.round((Date.parse(fecha + 'T00:00:00Z') - CAL_INICIO) / 86400000) % 6) + 6) % 6;
    if (id === 'adivina') return CAL_ADIVINA[i];
    if (id === 'franchise-guesser') return CAL_FRANCHISE[i];
    if (id === 'higher-lower') return CAL_HL[i];
    if (id === 'score-guesser') return CAL_SG[i];
    if (id === 'messi') return 'fut';
    const j = ['grid','krillion','connections','missing-xi'].indexOf(id);
    if (j >= 0) return CAL_CICLO[i][j];
    return 'multi';
  }
  /* Deporte de cada juego en una fecha, leído de status.json (st puede ser null).
     Devuelve {id: deporte}; `estimado` lista los juegos que salieron de la copia del calendario. */
  function deportesDelDia(st, fecha) {
    const m = {}, estimado = [];
    const porId = {};
    ((st && st.games) || []).forEach(g => { porId[g.id] = g; });
    GAMES.forEach(g => {
      const s = porId[g.id];
      const real = s && ((s.sports && s.sports[fecha]) || (st.today === fecha ? s.sport : null));
      if (real) m[g.id] = real;
      else { m[g.id] = deporteCalendario(g.id, fecha); estimado.push(g.id); }
    });
    return { deportes: m, estimado: estimado };
  }
  /* Sección del hub donde aparece un juego (respeta `seccion` fija, p. ej. Adivina) */
  function seccionDe(g, deporte) {
    if (g.seccion) return g.seccion;
    return SECCIONES.some(s => s.id === deporte) ? deporte : 'multi';
  }
  window.ISAC_JUEGOS = { GAMES, SECCIONES, deporteCalendario, deportesDelDia, seccionDe };
})();
