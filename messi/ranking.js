// El ranking del día: la misma tabla (game_scores) que usan los demás juegos del hub.
(() => {
  const TABLA = "https://jssdaxtpmonhilbyugsw.supabase.co/rest/v1/game_scores";
  const CABECERAS = {
    apikey: "sb_publishable_jqW3J8NzJH7rEGRht4L49Q_V9oTDcRo", "Content-Type": "application/json",
  };
  const JUEGO = "messi";

  function crear({ fecha, yaEsOtroDia, resultado, enviado, alEnviar }) {
    const porId = (id) => document.getElementById(id);
    const apodo = porId("apodo");
    const enviar = porId("enviar");
    const avisar = (texto) => { porId("aviso-ranking").textContent = texto; };

    const leer = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };

    function pintar(filas) {
      const mio = leer("isac_device_id");
      porId("lugares").replaceChildren(...filas.map(({ nickname, score, time_seconds: s, device_id: de }) => {
        const fila = document.createElement("li");
        fila.classList.toggle("yo", de === mio);
        for (const texto of [nickname, `${score} pts · ${s} s`]) {
          const parte = document.createElement("span");
          parte.textContent = texto;
          fila.append(parte);
        }
        return fila;
      }));
      if (filas.length === 0) avisar("Todavía nadie ha guardado su resultado hoy.");
    }

    async function traer() {
      try {
        const res = await fetch(`${TABLA}?select=nickname,score,time_seconds,device_id&game_id=eq.${JUEGO}`
          + `&puzzle_date=eq.${fecha}&order=score.desc,time_seconds.asc&limit=10`, { headers: CABECERAS, cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        pintar(await res.json());
      } catch {
        avisar("No se pudo cargar el ranking.");
      }
    }

    function mostrar() {
      porId("guardar-score").hidden = enviado();
      if (!apodo.value) apodo.value = leer("isac_player_nickname") ?? "";
      avisar("");
      traer();
    }

    async function guardar(evento) {
      evento.preventDefault();
      const nickname = apodo.value.trim();
      if (nickname.length < 2) return avisar("Escribe un apodo de al menos 2 letras.");
      if (yaEsOtroDia()) return avisar("Este reto ya no es el de hoy: tu puntaje no se registró.");
      enviar.disabled = true;
      avisar("Guardando…");
      try {
        const res = await fetch(TABLA, {
          method: "POST", headers: { ...CABECERAS, Prefer: "return=minimal" },
          body: JSON.stringify({ game_id: JUEGO, puzzle_date: fecha, nickname, device_id: leer("isac_device_id"), ...resultado() }),
        });
        const error = res.ok ? null : await res.json().catch(() => ({}));
        if (error && error.code !== "23505") throw new Error(error.message ?? "No se pudo guardar.");
        try { localStorage.setItem("isac_player_nickname", nickname); } catch { /* sin memoria */ }
        alEnviar();
        mostrar();
        avisar(error ? "Ya habías guardado tu resultado de hoy." : "¡Listo! Tu resultado ya está en el ranking.");
      } catch (error) {
        avisar(error instanceof TypeError ? Textos.SIN_CONEXION : error.message);
      } finally {
        enviar.disabled = false;
      }
      return undefined;
    }

    porId("guardar-score").addEventListener("submit", guardar);
    return { mostrar };
  }

  globalThis.Ranking = { crear };
})();
