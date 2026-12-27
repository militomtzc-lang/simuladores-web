// Reglas del juego diario, sin tocar el DOM. Quién jugó con quién lo contesta el servidor. El tiempo va en segundos; `ahora`, en milisegundos.
(() => {
  const TIEMPO = 120;
  const FALLO = 10;
  const PISTA = 20;
  const POR_LLEGAR = 400;
  const POR_PASE_DE_MAS = 100;
  const POR_SEGUNDO = 5;

  // La partida nunca se modifica: cada jugada devuelve otra.
  const nueva = ({ dia, inicio, meta, minimo }) => ({
    dia, meta, minimo, ruta: [inicio], pasos: [], empezo: null, castigo: 0, fallos: 0, pistas: 0, pista: null, fin: null,
  });

  const empezar = (partida, ahora) => ({ ...partida, empezo: ahora });

  function restante({ empezo, castigo, fin }, ahora) {
    if (fin) return fin.restante;
    if (empezo === null) return TIEMPO;
    return Math.max(TIEMPO - castigo - Math.max(ahora - empezo, 0) / 1000, 0);
  }

  const tieneElBalon = ({ ruta }) => ruta[ruta.length - 1];
  const pases = ({ ruta }) => ruta.length - 1;

  function puntuar(partida, segundos) {
    const deMas = pases(partida) - partida.minimo;
    return Math.max(POR_LLEGAR - POR_PASE_DE_MAS * deMas, 0) + POR_SEGUNDO * Math.floor(segundos);
  }

  function terminar(partida, gano, ahora) {
    const queda = gano ? restante(partida, ahora) : 0;
    return { ...partida, fin: { gano, restante: queda, puntos: gano ? puntuar(partida, queda) : 0 } };
  }

  // Si ya no queda tiempo, la partida termina.
  function revisar(partida, ahora) {
    const enCurso = partida.empezo !== null && partida.fin === null;
    return enCurso && restante(partida, ahora) <= 0 ? terminar(partida, false, ahora) : partida;
  }

  const castigar = (partida, segundos, ahora) =>
    revisar({ ...partida, castigo: partida.castigo + segundos }, ahora);

  // Lo que se sabe sin preguntar: "tiempo", "repetido" (ya está en la ruta, sin castigo) o null.
  function antesDePasar(antes, jugador, ahora) {
    const partida = revisar(antes, ahora);
    if (partida.fin) return { partida, tipo: "tiempo" };
    return { partida, tipo: partida.ruta.includes(jugador) ? "repetido" : null };
  }

  // paso es la conexión que dio el servidor, o null si no jugaron juntos. Qué pasó: "pase", "llego",
  // "fallo" o "tiempo".
  function pasar(partida, jugador, paso, ahora) {
    if (!paso) {
      const castigada = castigar({ ...partida, fallos: partida.fallos + 1 }, FALLO, ahora);
      return { partida: castigada, tipo: castigada.fin ? "tiempo" : "fallo" };
    }
    const siguiente = { ...partida, ruta: [...partida.ruta, jugador], pasos: [...partida.pasos, paso], pista: null };
    if (jugador === partida.meta) return { partida: terminar(siguiente, true, ahora), tipo: "llego" };
    return { partida: siguiente, tipo: "pase" };
  }

  // El tiempo que tardó el servidor no le cuenta a quien juega.
  const descontar = (partida, ms) => ({ ...partida, empezo: partida.empezo + ms });

  function regresar(antes, ahora) {
    const partida = revisar(antes, ahora);
    if (partida.fin || partida.ruta.length === 1) return partida;
    return { ...partida, ruta: partida.ruta.slice(0, -1), pasos: partida.pasos.slice(0, -1), pista: null };
  }

  const hayPista = (partida, ahora) =>
    partida.empezo !== null && !partida.fin && partida.pista === null && restante(partida, ahora) > PISTA;

  // La pista es una plantilla ("Club, temporada"): ahí hay un compañero que acerca a la meta.
  const ponerPista = (partida, pista, ahora) =>
    castigar({ ...partida, pistas: partida.pistas + 1, pista }, PISTA, ahora);

  // --- Lo que se guarda ---

  // La partida guardada de ese reto; null si es de otro reto o está dañada.
  function restaurar(reto, guardada) {
    if (!guardada || guardada.dia !== reto.dia || guardada.meta !== reto.meta) return null;
    if (typeof guardada.empezo !== "number" || typeof guardada.castigo !== "number") return null;
    const { ruta, pasos } = guardada;
    if (!Array.isArray(ruta) || !Array.isArray(pasos)) return null;
    if (ruta[0] !== reto.inicio || pasos.length !== ruta.length - 1) return null;
    if (pasos.some((p, i) => p?.de !== ruta[i] || p.a !== ruta[i + 1] || !Array.isArray(p.partes))) return null;
    return { ...nueva(reto), ...guardada, minimo: reto.minimo };
  }

  // Días ganados seguidos hasta hoy; si hoy no se ha jugado, hasta ayer.
  function racha(ganados, dia) {
    const dias = new Set(ganados);
    let cuenta = 0;
    for (let d = dias.has(dia) ? dia : dia - 1; dias.has(d); d--) cuenta++;
    return cuenta;
  }

  // Resultado para compartir: nunca lleva nombres.
  function compartir(partida, diasSeguidos) {
    const { fin, dia, minimo, fallos, pistas } = partida;
    const cuenta = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
    const lineas = [`ISAC GAMES · Sistema solar de Messi · Reto #${dia + 1}`];
    if (fin.gano) {
      const usados = TIEMPO - Math.floor(fin.restante);
      lineas.push(`⚽ ${cuenta(pases(partida), "pase", "pases")} (mínimo ${minimo}) en ${usados} s`);
    } else lineas.push("⏱️ Se acabó el tiempo");
    lineas.push(`❌ ${cuenta(fallos, "fallo", "fallos")} · 💡 ${cuenta(pistas, "pista", "pistas")}`);
    lineas.push(`⭐ ${fin.puntos} puntos${diasSeguidos > 1 ? ` · racha de ${diasSeguidos}` : ""}`);
    return lineas.join("\n");
  }

  globalThis.Juego = {
    TIEMPO, FALLO, PISTA, nueva, empezar, restante, tieneElBalon, pases, revisar, antesDePasar, pasar, descontar,
    regresar, hayPista, ponerPista, restaurar, racha, compartir,
  };
})();
