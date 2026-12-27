// Une la página con el servidor y la escena. Todo dato entra con textContent.
(async () => {
  const porId = (id) => document.getElementById(id);
  const busqueda = porId("busqueda");
  const aviso = porId("aviso");
  const panel = porId("panel");
  const otra = porId("otra");

  const tactil = matchMedia("(pointer: coarse)");
  let g; // cambia con cada centro
  try {
    g = Fuente.crear(await Fuente.pedir("sistema"));
  } catch {
    Nave.cancelar();
    aviso.textContent = Textos.SIN_CONEXION;
    aviso.hidden = false;
    return;
  }
  let centrando = false; // la próxima elección va al centro
  let turno = 0; // cada toque nuevo anula la respuesta que venía en camino
  let resultado = null; // lo que contestó el servidor sobre el jugador elegido
  let actual = 0;

  function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    elemento.className = clase;
    elemento.textContent = texto;
    return elemento;
  }

  const anunciar = (texto) => { porId("anuncio").textContent = texto; };

  // --- Sugerencias ---

  const { cerrar, sugerir } = Combo.crear({
    busqueda,
    lista: porId("sugerencias"),
    aviso,
    anunciar,
    buscar: async (texto) => (await Fuente.pedir("buscar", { q: texto })).opciones,
    alElegir: elegirOpcion,
    alEscapar: () => pedirCentro(false),
  });

  // --- Escena ---

  // Resalta el paso que se está jugando. No desplaza el panel: ahí manda quien lo lee.
  function resaltarPaso(indice) {
    [...porId("pasos").children].forEach((paso, i) => paso.classList.toggle("activo", i === indice));
  }

  const escena = Escena.crear(porId("escena"), g, {
    alTocar: elegir,
    alPasar: resaltarPaso,
    nave: { texto: "Reto del día", alPicar: () => nave.ir() },
  });
  const nave = Nave.conectar({ escena, enlace: porId("reto"), url: "juego.html", ida: true });
  nave.repasar();

  // --- Resultado ---

  function mostrarRuta(jugador) {
    const { nombre, detalle, numero, mensaje, rutas } = resultado;
    const { pasos: ruta, anuncio } = rutas[actual];
    porId("numero").textContent = numero;
    porId("numero").hidden = numero === "";
    porId("nombre").textContent = nombre;
    porId("detalle").textContent = detalle;
    porId("mensaje").textContent = mensaje;
    porId("pasos").replaceChildren(...ruta.map((conexion) => {
      const [de, union, a, lugar] = conexion.partes;
      const paso = document.createElement("li");
      paso.append(crearElemento("strong", "", de), union,
        crearElemento("strong", conexion.a === g.centro ? "centro" : "", a), lugar);
      return paso;
    }));
    escena.mostrarRuta(jugador, ruta);
    porId("ruta").hidden = ruta.length === 0;
    panel.scrollTop = 0;
    porId("alcentro").hidden = jugador === g.centro;
    otra.hidden = rutas.length < 2;
    porId("cuenta").textContent = Textos.cuentaDeRutas(actual, rutas.length);
    anunciar(anuncio);
  }

  // Pregunta al servidor y avisa si no contesta. null si falló o si ya se tocó otra cosa.
  async function preguntar(accion, datos) {
    const mio = ++turno;
    cerrar();
    document.body.classList.add("esperando");
    let respuesta = null;
    try {
      respuesta = await Fuente.pedir(accion, datos);
    } catch {
      if (mio === turno) {
        aviso.textContent = Textos.SIN_CONEXION;
        aviso.hidden = false;
        anunciar(Textos.SIN_CONEXION);
      }
    }
    if (mio !== turno) return null;
    document.body.classList.remove("esperando");
    return respuesta;
  }

  async function elegir(jugador) {
    const respuesta = await preguntar("rutas", { centro: g.centro, jugador });
    if (!respuesta) return;
    Fuente.sumar(g, respuesta.gente);
    resultado = respuesta;
    actual = 0;
    otra.onclick = () => {
      actual = (actual + 1) % resultado.rutas.length;
      mostrarRuta(jugador);
    };
    porId("alcentro").onclick = () => ponerAlCentro(jugador);
    pedirCentro(false);
    busqueda.value = g.nombre[jugador];
    cerrar();
    panel.hidden = false;
    document.body.classList.add("con-resultado");
    mostrarRuta(jugador);
  }

  function inicio() {
    turno++;
    document.body.classList.remove("esperando");
    // El botón se va a ocultar: el foco no debe perderse. En pantallas táctiles abriría el teclado.
    if (panel.contains(document.activeElement) && !tactil.matches) busqueda.focus();
    pedirCentro(false);
    busqueda.value = "";
    cerrar();
    panel.hidden = true;
    document.body.classList.remove("con-resultado");
    escena.mostrarInicio();
    anunciar("");
  }

  // --- Centro ---

  // Mientras se pide, el buscador sirve para elegir quién va al centro.
  function pedirCentro(pedir) {
    centrando = pedir;
    document.body.classList.toggle("centrando", pedir);
    busqueda.placeholder = pedir ? "¿Quién va al centro?" : "Ej. Julián Quiñones";
    busqueda.setAttribute("aria-label", pedir ? "Buscar quién va al centro" : "Buscar futbolista");
    porId("cambiar").textContent = pedir ? "Cancelar" : "Cambiar el centro";
  }

  async function ponerAlCentro(jugador) {
    const respuesta = await preguntar("sistema", { centro: jugador });
    if (!respuesta) return;
    g = Fuente.crear(respuesta);
    const nombre = Textos.nombreDelCentro(g);
    porId("centro").textContent = nombre;
    porId("centro").classList.toggle("largo", nombre.length > 9);
    porId("centro-intro").textContent = nombre;
    porId("ruta").setAttribute("aria-label", `Ruta hasta ${nombre}`);
    document.title = `Sistema solar de ${nombre}`;
    if (document.activeElement === porId("volver") && !tactil.matches) busqueda.focus();
    porId("volver").hidden = g.centro === g.messi;
    escena.cambiarCentro(g);
    inicio();
    anunciar(`Ahora el centro es ${g.nombre[jugador]}`);
  }

  function elegirOpcion(jugador) {
    if (centrando) ponerAlCentro(jugador);
    else elegir(jugador);
    // En pantallas táctiles, quitar el foco esconde el teclado y deja ver la ruta.
    if (tactil.matches) busqueda.blur();
    else busqueda.select();
  }

  // --- Eventos ---

  porId("inicio").addEventListener("click", inicio);
  porId("cambiar").addEventListener("click", () => {
    const pedir = !centrando;
    inicio();
    pedirCentro(pedir);
    if (pedir) busqueda.focus();
  });
  porId("volver").addEventListener("click", () => ponerAlCentro(g.messi));

  globalThis.App = { elegir, inicio, ponerAlCentro };

  escena.animar();
  nave.lista();
  // Lo que se haya escrito mientras tanto no se pierde.
  if (busqueda.value && document.activeElement === busqueda) sugerir();
})();
