// La página del reto del día: une las reglas (juego.js) con la escena, el buscador y el servidor.
(async () => {
  const porId = (id) => document.getElementById(id);
  const busqueda = porId("busqueda");
  const suceso = porId("suceso");
  const tactil = matchMedia("(pointer: coarse)");

  // --- El reto: lo da el servidor, con la fecha de CDMX. Con ?dia=N, uno pasado (archivo) ---

  const pedido = /^\d{1,5}$/.test(new URLSearchParams(location.search).get("dia") ?? "")
    ? Number(new URLSearchParams(location.search).get("dia")) : null;
  let reto;
  try {
    reto = await Fuente.pedir("reto", pedido === null ? {} : { dia: pedido });
  } catch (error) {
    if (pedido !== null && error.definitivo) { // ese día no existe o todavía no sale
      location.replace("juego.html");
      return;
    }
    Nave.cancelar();
    porId("minimo").textContent = Textos.SIN_CONEXION;
    porId("jugar").textContent = "Intentar de nuevo";
    porId("jugar").disabled = false;
    porId("jugar").addEventListener("click", () => location.reload());
    return;
  }
  const { dia, fecha } = reto;
  const g = Fuente.crear(reto.sistema); // la estrella es el centro
  const nombre = (jugador) => g.nombre[jugador];
  const hoy = reto.hoy ?? dia;
  // Archivo: un día pasado se juega igual, pero no va al marcador, ni a la racha, ni al «jugado hoy».
  const archivo = dia < hoy;
  // La clave y la forma de lo guardado las lee ../isac-progreso.js para la racha y el «jugado hoy»;
  // las partidas de archivo usan otra clave para que no cuenten.
  const CLAVE = `isac_messi_${archivo ? "archivo" : "v1"}_${fecha}`;
  const CLAVE_GANADOS = "isac_messi_ganados";

  // --- Memoria del navegador: si no está disponible, el juego sigue sin guardar ---

  let ultimo = null; // lo último que esta pestaña leyó o guardó

  function leer() {
    try {
      ultimo = localStorage.getItem(CLAVE);
      const guardado = JSON.parse(ultimo);
      const dias = JSON.parse(localStorage.getItem(CLAVE_GANADOS));
      if (Array.isArray(guardado?.gente)) Fuente.sumar(g, guardado.gente);
      return {
        partida: guardado?.partida ?? null, enviado: Boolean(guardado?.enviado),
        ganados: Array.isArray(dias) ? dias : [],
      };
    } catch {
      return { partida: null, enviado: false, ganados: [] };
    }
  }

  function guardar() {
    try {
      const gente = partida.ruta.map((id) => ({ id, nombre: g.nombre[id], club: g.club[id], distancia: g.distancia[id] }));
      const { fin } = partida;
      const texto = JSON.stringify({ done: Boolean(fin), score: fin ? fin.puntos : null, enviado, partida, gente });
      if (!archivo) localStorage.setItem(CLAVE_GANADOS, JSON.stringify(ganados));
      localStorage.setItem(CLAVE, texto);
      ultimo = texto;
    } catch { /* sin memoria no hay racha, pero se puede jugar */ }
  }

  const memoria = leer();
  let { ganados, enviado } = memoria;
  let partida = Juego.restaurar(reto, memoria.partida) ?? Juego.nueva(reto);
  let tictac = 0;
  let pausa = null; // desde cuándo se espera al servidor: mientras, el reloj no corre
  const ahora = () => pausa ?? Date.now();

  // Pregunta algo con el reloj detenido. Devuelve null si no hubo respuesta.
  async function preguntar(accion, datos) {
    pausa = Date.now();
    document.body.classList.add("esperando");
    try {
      return await Fuente.pedir(accion, { dia, ...datos });
    } catch {
      return null;
    } finally {
      partida = Juego.descontar(partida, Date.now() - pausa);
      pausa = null;
      document.body.classList.remove("esperando");
    }
  }

  const anunciar = (texto) => { porId("anuncio").textContent = texto; };
  const escena = Escena.crear(porId("escena"), g, {
    alPasar: resaltarPaso,
    nave: { texto: "Sistema solar", alPicar: () => nave.ir() },
  });
  // La nave te deja y se va; cuando acabas, regresa por ti.
  const nave = Nave.conectar({
    escena, enlace: porId("sistema"), url: "index.html", ida: false, hayNave: () => Boolean(partida.fin),
  });
  const combo = Combo.crear({
    busqueda,
    lista: porId("sugerencias"),
    aviso: porId("aviso"),
    anunciar,
    // Con reto, más opciones y primero los exactos: aquí hay que poder elegir a cualquiera.
    buscar: async (texto) => (await Fuente.pedir("buscar", { q: texto, reto: true })).opciones,
    alElegir: pasarA,
  });

  function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    elemento.className = clase;
    elemento.textContent = texto;
    return elemento;
  }

  function resaltarPaso(activo) {
    [...porId("pasos").children].forEach((paso, i) => paso.classList.toggle("activo", i === activo));
  }

  function contar(texto, clase = "") {
    suceso.textContent = texto;
    suceso.className = clase;
    anunciar(texto);
  }

  // --- Pantalla ---

  function mostrarPasos(pasos, rotulo, abierta) {
    porId("ruta").hidden = pasos.length === 0;
    porId("rotulo-ruta").textContent = rotulo;
    porId("pasos").classList.toggle("abierta", abierta);
    porId("pasos").replaceChildren(...pasos.map((conexion) => {
      const [de, union, a, lugar] = conexion.partes;
      const paso = document.createElement("li");
      paso.append(crearElemento("strong", "", de), union,
        crearElemento("strong", conexion.a === g.centro ? "centro" : "", a), lugar);
      return paso;
    }));
  }

  function mostrarReloj() {
    const queda = Juego.restante(partida, ahora());
    const segundos = Math.ceil(queda);
    porId("tiempo").textContent = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
    porId("barra").style.width = `${(queda / Juego.TIEMPO) * 100}%`;
    porId("jugando").classList.toggle("apurado", queda <= 30);
    porId("pista").disabled = pausa !== null || !Juego.hayPista(partida, ahora());
  }

  function mostrar(acaba = false) {
    const { fin } = partida;
    const jugando = partida.empezo !== null && !fin;
    const enPortada = partida.empezo === null;
    document.body.classList.toggle("jugando", jugando);
    porId("jugando").hidden = !jugando;
    porId("portada").hidden = !enPortada;
    porId("reglas").hidden = !enPortada;
    porId("final").hidden = !fin;
    porId("jugar").hidden = !enPortada;
    porId("pista").hidden = !jugando;
    porId("regresar").hidden = !jugando;
    porId("regresar").disabled = partida.ruta.length === 1;
    porId("copiar").hidden = !fin;
    porId("archivo").hidden = jugando || hoy === 0;
    porId("aviso-archivo").hidden = !archivo || jugando;
    porId("repetir").hidden = !archivo || !fin;
    porId("ranking").hidden = archivo;
    // Los clubes solo se muestran del jugador de inicio, mientras tiene el balón.
    porId("carrera").hidden = Boolean(fin) || partida.ruta.length > 1;
    porId("rotulo-clubes").textContent =
      `Clubes de ${nombre(partida.ruta[0])}${jugando ? ` · Meta: ${nombre(partida.meta)}` : ""}`;
    porId("panel").scrollTop = 0;
    if (fin) mostrarFinal();
    else {
      const tiene = nombre(Juego.tieneElBalon(partida));
      busqueda.placeholder = `¿Con quién jugó ${tiene}?`;
      busqueda.setAttribute("aria-label", `¿Con quién jugó ${tiene}?`);
      mostrarPasos(partida.pasos, `El balón lo tiene ${tiene} · Meta: ${nombre(partida.meta)}`, true);
      escena.mostrarJuego(partida.ruta);
    }
    if (jugando) mostrarReloj();
    nave.repasar(acaba);
  }

  function mostrarFinal() {
    const { gano, puntos, restante } = partida.fin;
    const racha = archivo ? 0 : Juego.racha(ganados, dia);
    const pases = Juego.pases(partida);
    porId("puntos").textContent = String(puntos);
    porId("titulo-final").textContent = gano ? `¡Llegaste a ${nombre(partida.meta)}!` : "Se acabó el tiempo";
    porId("detalle-final").textContent = [
      gano && `${pases} ${pases === 1 ? "pase" : "pases"}, el mínimo era ${partida.minimo}`,
      gano && `te sobraron ${Math.floor(restante)} s`,
      racha > 1 && `racha de ${racha} días`,
      archivo ? "partida de archivo, no cuenta para el marcador" : "mañana hay otro reto",
    ].filter(Boolean).join(" · ");
    if (gano) mostrarJugada(partida.pasos, "Tu jugada");
    else {
      mostrarJugada([], "");
      Fuente.pedir("solucion", { dia }).then(({ pasos, gente }) => {
        Fuente.sumar(g, gente);
        mostrarJugada(pasos, "Se podía llegar así");
      }).catch(() => {}); // sin conexión no se ve la solución, pero sí el resultado
    }
    if (!archivo) ranking.mostrar();
  }

  function mostrarJugada(pasos, rotulo) {
    mostrarPasos(pasos, rotulo, false);
    escena.mostrarRuta(partida.ruta[0], pasos);
  }

  // --- Jugadas ---

  function actualizar(nueva) {
    const termina = nueva.fin && !partida.fin;
    partida = nueva;
    if (termina) {
      clearInterval(tictac);
      if (!archivo && nueva.fin.gano && !ganados.includes(nueva.dia)) ganados = [...ganados, nueva.dia];
      combo.cerrar();
      busqueda.blur();
    }
    guardar();
    mostrar(Boolean(termina));
    if (termina) {
      porId("titulo-final").focus();
      anunciar(`${porId("titulo-final").textContent} ${nueva.fin.puntos} puntos.`);
    }
  }

  // Si otra pestaña siguió con este reto, toma su partida en vez de borrarla. Devuelve si cambió.
  function ponerseAlDia() {
    const previo = ultimo;
    const memoria = leer();
    if (ultimo === null || ultimo === previo) return false;
    ({ ganados, enviado } = memoria);
    const suya = Juego.restaurar(reto, memoria.partida);
    if (!suya) return false;
    partida = suya;
    combo.cerrar();
    busqueda.value = "";
    contar("");
    mostrar();
    if (partida.fin) clearInterval(tictac);
    else correrReloj();
    return true;
  }

  function correrReloj() {
    clearInterval(tictac);
    tictac = setInterval(() => {
      if (pausa !== null || ponerseAlDia()) return;
      const revisada = Juego.revisar(partida, Date.now());
      if (revisada.fin) actualizar(revisada);
      else mostrarReloj();
    }, 200);
  }

  async function pasarA(jugador) {
    if (pausa !== null || ponerseAlDia()) return;
    const de = Juego.tieneElBalon(partida);
    const antes = Juego.antesDePasar(partida, jugador, Date.now());
    combo.cerrar();
    busqueda.value = "";
    if (antes.tipo === "tiempo") {
      actualizar(antes.partida);
      return;
    }
    if (antes.tipo === "repetido") {
      contar(`${nombre(jugador)} ya está en tu ruta`);
      return;
    }
    const respuesta = await preguntar("pase", { de, a: jugador });
    if (!respuesta) {
      contar("No hubo conexión. Intenta el pase de nuevo; no perdiste tiempo.");
      return;
    }
    Fuente.sumar(g, respuesta.gente);
    const { partida: nueva, tipo } = Juego.pasar(partida, jugador, respuesta.paso, Date.now());
    if (tipo === "fallo") {
      partida = nueva;
      guardar();
      mostrarReloj();
      contar(`${nombre(de)} y ${nombre(jugador)} no jugaron juntos: −${Juego.FALLO} s`, "mal");
    } else {
      actualizar(nueva);
      if (tipo === "pase") contar(`¡Bien! Ahora el balón lo tiene ${nombre(jugador)}`);
    }
  }

  const contarPista = () => contar(`Pista: busca en ${partida.pista}`, "pista");

  porId("jugar").addEventListener("click", () => {
    if (yaEsOtroDia()) { // pasó la medianoche con la página abierta
      location.reload();
      return;
    }
    if (ponerseAlDia()) return;
    contar("");
    actualizar(Juego.empezar(partida, Date.now()));
    correrReloj();
    busqueda.focus();
  });
  porId("pista").addEventListener("click", async () => {
    if (pausa !== null || ponerseAlDia() || !Juego.hayPista(partida, Date.now())) return;
    const respuesta = await preguntar("pista", { de: Juego.tieneElBalon(partida) });
    if (!respuesta) {
      contar("No hubo conexión. Pide la pista de nuevo; no perdiste tiempo.");
      return;
    }
    actualizar(Juego.ponerPista(partida, respuesta.pista, Date.now()));
    if (partida.pista !== null) contarPista();
    if (!partida.fin && !tactil.matches) busqueda.focus();
  });
  porId("regresar").addEventListener("click", () => {
    if (pausa !== null || ponerseAlDia()) return;
    actualizar(Juego.regresar(partida, Date.now()));
    if (partida.fin) return;
    contar(`El balón regresó a ${nombre(Juego.tieneElBalon(partida))}`);
    if (!tactil.matches) busqueda.focus();
  });

  porId("copiar").addEventListener("click", async () => {
    const texto = Juego.compartir(partida, archivo ? 0 : Juego.racha(ganados, dia));
    const listo = await copiar(texto);
    porId("copiar").textContent = listo ? "¡Copiado!" : "No se pudo copiar";
    anunciar(porId("copiar").textContent);
    setTimeout(() => { porId("copiar").textContent = "Copiar resultado"; }, 2000);
  });

  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Algunos navegadores no dan el portapapeles a los archivos locales.
      const campo = crearElemento("textarea", "solo-lector", "");
      campo.value = texto;
      document.body.append(campo);
      campo.select();
      const listo = document.execCommand("copy");
      campo.remove();
      return listo;
    }
  }

  // Si la página quedó abierta desde ayer y no se está jugando, carga el reto nuevo.
  const yaEsOtroDia = () => !archivo && new Date().toLocaleDateString("en-CA", { timeZone: "America/Mexico_City" }) !== fecha;
  document.addEventListener("visibilitychange", () => {
    const jugando = partida.empezo !== null && !partida.fin;
    if (!document.hidden && !jugando && yaEsOtroDia()) location.reload();
  });

  const ranking = Ranking.crear({
    fecha,
    yaEsOtroDia,
    resultado: () => ({
      score: partida.fin.puntos,
      attempts: Math.max(Juego.pases(partida) + partida.fallos, 1),
      time_seconds: Math.max(Juego.TIEMPO - Math.floor(partida.fin.restante), 1),
    }),
    enviado: () => enviado,
    alEnviar: () => { enviado = true; guardar(); },
  });

  // --- Archivo: elegir otro día ---

  const fechaDe = (n) => new Date(Date.parse(fecha) + (n - dia) * 86400000)
    .toLocaleDateString("es-MX", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
  porId("otro-dia").replaceChildren(...Array.from({ length: hoy + 1 }, (_, i) => {
    const n = hoy - i;
    const opcion = crearElemento("option", "", `#${n + 1} · ${n === hoy ? "hoy" : fechaDe(n)}`);
    opcion.value = String(n);
    opcion.selected = n === dia;
    return opcion;
  }));
  porId("otro-dia").addEventListener("change", ({ target }) => {
    location.href = Number(target.value) === hoy ? "juego.html" : `juego.html?dia=${target.value}`;
  });
  if (archivo) {
    const alDeHoy = crearElemento("a", "", "Ir al de hoy");
    alDeHoy.href = "juego.html";
    porId("aviso-archivo").replaceChildren(`Reto del ${fechaDe(dia)}: no cuenta para el marcador ni la racha. `, alDeHoy);
  }
  porId("repetir").addEventListener("click", () => {
    try { localStorage.removeItem(CLAVE); } catch { /* sin memoria */ }
    location.reload();
  });

  // --- Inicio ---

  porId("dia").textContent = `#${dia + 1}`;
  porId("inicio-nombre").textContent = nombre(reto.inicio);
  porId("meta-nombre").textContent = nombre(reto.meta);
  porId("minimo").textContent = `Se puede en ${reto.minimo} pases`;
  porId("clubes").replaceChildren(...reto.clubes.map((club) => crearElemento("li", "", club)));

  const revisada = Juego.revisar(partida, Date.now());
  if (revisada !== partida) { // se acabó el tiempo con la página cerrada
    partida = revisada;
    guardar();
  }
  mostrar();
  if (partida.empezo !== null && !partida.fin) {
    correrReloj();
    if (partida.pista !== null) contarPista();
  }

  escena.animar();
  nave.lista();
  porId("jugar").disabled = false;
  porId("jugar").textContent = "Jugar";
})();
