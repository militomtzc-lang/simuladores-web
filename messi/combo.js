// Campo de búsqueda con sugerencias: teclado, ratón, toque y lector de pantalla.
(() => {
  const PAUSA_MS = 140; // espera a que se deje de teclear antes de preguntar

  // buscar(texto) promete [{ jugador, nombre, detalle }]; falla si no hay conexión.
  function crear({ busqueda, lista, aviso, buscar, alElegir, alEscapar = () => {}, anunciar }) {
    let opciones = [];
    let activa = -1;
    let turno = 0; // cada búsqueda nueva anula a las anteriores
    let pendiente = false;
    let elegirAlLlegar = false; // se apretó Enter antes de que llegara la lista
    let reloj = 0;

    function parte(clase, texto) {
      const elemento = document.createElement("span");
      elemento.className = clase;
      elemento.textContent = texto;
      return elemento;
    }

    function marcar(posicion) {
      lista.children[activa]?.setAttribute("aria-selected", "false");
      activa = posicion;
      const opcion = lista.children[activa];
      if (!opcion) {
        busqueda.removeAttribute("aria-activedescendant");
        return;
      }
      opcion.setAttribute("aria-selected", "true");
      busqueda.setAttribute("aria-activedescendant", opcion.id);
      opcion.scrollIntoView({ block: "nearest" });
    }

    function mostrar(nuevas, mensaje = "") {
      opciones = nuevas;
      lista.replaceChildren(...opciones.map(({ nombre, detalle }, posicion) => {
        const opcion = document.createElement("li");
        opcion.id = `opcion-${posicion}`;
        opcion.setAttribute("role", "option");
        opcion.setAttribute("aria-selected", "false");
        opcion.append(parte("opcion-nombre", nombre), " ", parte("opcion-detalle", detalle));
        return opcion;
      }));
      marcar(-1);
      lista.hidden = opciones.length === 0;
      lista.scrollTop = 0;
      busqueda.setAttribute("aria-expanded", String(opciones.length > 0));
      aviso.textContent = mensaje;
      aviso.hidden = mensaje === "";
    }

    function cerrar() {
      turno++;
      pendiente = elegirAlLlegar = false;
      clearTimeout(reloj);
      mostrar([]);
    }

    function sugerir() {
      const texto = busqueda.value.trim();
      if (texto.length < 2) {
        cerrar();
        anunciar("");
        return;
      }
      const mio = ++turno;
      pendiente = true;
      elegirAlLlegar = false;
      clearTimeout(reloj);
      reloj = setTimeout(async () => {
        let nuevas = [];
        let mensaje = "";
        try {
          nuevas = await buscar(texto);
          if (nuevas.length === 0) mensaje = Textos.SIN_RESULTADOS;
        } catch {
          mensaje = Textos.SIN_CONEXION;
        }
        if (mio !== turno) return;
        const elegir = elegirAlLlegar && nuevas.length > 0;
        pendiente = elegirAlLlegar = false;
        mostrar(nuevas, mensaje);
        anunciar(mensaje || Textos.cuentaDeSugerencias(nuevas.length));
        if (elegir) alElegir(nuevas[0].jugador);
      }, PAUSA_MS);
    }

    busqueda.addEventListener("input", sugerir);
    busqueda.addEventListener("focus", () => busqueda.select());
    busqueda.addEventListener("blur", cerrar);
    busqueda.addEventListener("keydown", (evento) => {
      if (evento.isComposing) return;
      if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
        evento.preventDefault();
        const baja = evento.key === "ArrowDown";
        if (opciones.length === 0) sugerir();
        if (opciones.length === 0) return;
        const siguiente = baja ? activa + 1 : (activa === -1 ? opciones.length : activa) - 1;
        marcar((siguiente + opciones.length) % opciones.length);
      } else if (evento.key === "Enter" && pendiente) {
        evento.preventDefault();
        elegirAlLlegar = true; // la lista a la vista es de lo que se había escrito antes
      } else if (evento.key === "Enter" && opciones.length > 0) {
        evento.preventDefault();
        alElegir(opciones[Math.max(activa, 0)].jugador); // sin marcar ninguna, la primera
      } else if (evento.key === "Escape") {
        evento.preventDefault();
        if (opciones.length > 0 || !aviso.hidden) cerrar();
        else if (busqueda.value === "") alEscapar();
        else busqueda.value = "";
        anunciar("");
      }
    });

    // Sin esto, el campo pierde el foco y la lista se cierra antes del clic.
    lista.addEventListener("mousedown", (evento) => evento.preventDefault());
    lista.addEventListener("click", (evento) => {
      const opcion = evento.target.closest("[role=option]");
      if (opcion) alElegir(opciones[[...lista.children].indexOf(opcion)].jugador);
    });

    return { cerrar, sugerir };
  }

  globalThis.Combo = { crear };
})();
