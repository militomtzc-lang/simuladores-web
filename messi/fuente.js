// Habla con el servidor del juego. La base de plantillas (Transfermarkt) es privada: aquí solo llega
// lo que se preguntó. Los jugadores se nombran por su ID.
(() => {
  const URL_SERVIDOR = "https://jssdaxtpmonhilbyugsw.supabase.co/functions/v1/messi";
  const CLAVE = "sb_publishable_jqW3J8NzJH7rEGRht4L49Q_V9oTDcRo"; // pública, la misma de los demás juegos
  const ESPERA_MS = 9000;

  const unaVez = async (accion, datos) => {
    const corte = new AbortController();
    const alarma = setTimeout(() => corte.abort(), ESPERA_MS);
    try {
      const res = await fetch(URL_SERVIDOR, {
        method: "POST", signal: corte.signal,
        headers: { apikey: CLAVE, "Content-Type": "application/json" },
        body: JSON.stringify({ accion, ...datos }),
      });
      const cuerpo = await res.json();
      if (!res.ok) throw Object.assign(new Error(cuerpo.error ?? res.status), { definitivo: res.status < 500 });
      return cuerpo;
    } finally {
      clearTimeout(alarma);
    }
  };

  // Si falla la red, lo intenta una segunda vez; si la pregunta estaba mal, no.
  async function pedir(accion, datos = {}) {
    try {
      return await unaVez(accion, datos);
    } catch (error) {
      if (error.definitivo) throw error;
      return unaVez(accion, datos);
    }
  }

  // Lo que se sabe hasta ahora de un sistema: quién está al centro y la gente que ha ido saliendo.
  function crear({ centro, totales, destacados, gente }) {
    const g = { messi: 28003, centro, totales, destacados, distancia: {}, club: {}, nombre: {} };
    sumar(g, gente);
    return g;
  }

  function sumar(g, gente) {
    for (const { id, nombre, club, distancia } of gente) {
      g.nombre[id] = nombre;
      g.club[id] = club;
      g.distancia[id] = distancia;
    }
  }

  globalThis.Fuente = { pedir, crear, sumar };
})();
