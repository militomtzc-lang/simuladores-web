// La nave de ISAC: sus dibujos y el viaje entre el sistema solar y el reto.
// Va primero en la página, antes que los datos, para pintar el cielo mientras cargan.
(() => {
  // --- Dibujos ---

  // n borde, w letras y luces blancas; a, m, v, s y k van de la luz a la sombra; g, G, c y h son el cristal.
  const COLORES = {
    n: "#08100e", a: "#c4e6da", m: "#7fb5a3", v: "#4b6d5f", s: "#33584c", k: "#1f3a31",
    w: "#ffffff", g: "#dffafb", G: "#8fd6dc", c: "#53b3ba", h: "#286a70",
  };

  const CABEZA = [
    ".................##.......",
    "................####......",
    "............###.####.##...",
    "...........####..##.####..",
    "..###############..####...",
    ".################.##......",
    "##########...####.#######.",
    "#########..#..###.########",
    "##########...####.#######.",
    "#.##.##.##########........",
    "..........####...#.#####..",
    "........#.###..#..#.#####.",
    ".#.##.#######...##...###..",
    "################.##.......",
    ".##############...###.....",
    "...##########......##.....",
  ];
  const LETRAS = [
    Array(12).fill("###"),
    [".#######.", "#########", "###...###", "###......", "########.", "#########",
      ".########", "......###", "###...###", "#########", "#########", ".#######."],
    ["...####...", "...####...", "..######..", "..##..##..", ".###..###.", ".###..###.",
      ".########.", "##########", "###....###", "###....###", "###....###", "###....###"],
    [".#######.", "#########", "###...###", ...Array(6).fill("###......"), "###...###", "#########", ".#######."],
  ];
  const LETRAS_CHICAS = ["#.###..#..###", "#.#...#.#.#..", "#.###.###.#..", "#...#.#.#.#..", "#.###.#.#.###"];

  // Las cuatro letras juntas, inclinadas como en el logo.
  const letrero = Array.from({ length: 12 }, (_, y) => {
    const corre = Math.floor((11 - y) / 4);
    return ".".repeat(corre) + LETRAS.map((letra) => letra[y]).join("..") + ".".repeat(2 - corre);
  });

  // De la que orbita a la del viaje. Cada tamaño se dibuja completo: estirar un dibujo deforma el logo.
  const TAMANOS = [0.23, 0.34, 0.48, 0.74, 1];

  function dibujo(escala) {
    const e = escala;
    const grande = e > 0.6;
    const ancho = 2 * Math.floor(Math.round(118 * e) / 2);
    const medio = ancho / 2;
    const casco = Math.max(Math.round(22 * e), 6);
    const canto = grande ? 4 : 2;
    const panza = Math.max(Math.round(6 * e), 2);
    const cupula = Math.round(20 * e); // el casco empieza en este renglón
    const alto = cupula + casco + 1 + canto + panza;

    function enCupula(dx, y) {
      const u = dx / (21 * e);
      const v = (y - cupula - 1) / (20 * e);
      const r = u * u + v * v;
      if (v > 0 || r > 1) return null;
      const luz = u + v * 0.8;
      if (grande && r > 0.5 && r < 0.68 && u + v * 0.75 > -1.02 && u < -0.3 && v < -0.3) return "g";
      if (r > 0.86 && luz < -0.5) return "g";
      if (luz > 0.38) return "h";
      return luz > -0.55 ? "c" : "G";
    }

    function enCasco(dx, y) {
      const fila = y - cupula;
      const t = fila / casco;
      if (t < 0 || t > 1) return null;
      const orilla = medio * (0.457 + 0.543 * Math.sin((t * Math.PI) / 2) ** 0.9) - Math.abs(dx);
      if (orilla < 0) return null;
      if (fila < Math.max(1, Math.round(2 * e))) return dx < 6 * e ? "a" : "m";
      if (e > 0.9 && fila < 4) return "k";
      if (dx > 0 && orilla < (4 + 4 * (1 - t)) * e) return "s";
      return dx < 0 && orilla < (3 + 3 * (1 - t)) * e ? "m" : "v";
    }

    function enCanto(dx, x, y) {
      const fila = y - cupula - casco - 1;
      if (fila < 0 || fila >= canto || Math.abs(dx) > medio - [0, 0, 1, 3][fila]) return null;
      const cada = Math.max(Math.round(10 * e), 4);
      const luces = (x - Math.round(3 * e) + cada) % cada;
      if ((fila === 1 || (grande && fila === 2)) && luces < (grande ? 2 : 1)) return "g";
      if (fila === 0) return dx < 10 * e ? "a" : "m";
      if (fila === 3) return "k";
      return dx < -20 * e ? "m" : "s";
    }

    function enPanza(dx, y) {
      const fila = y - cupula - casco - 1 - canto;
      if (fila < 0 || fila >= panza) return null;
      if (fila >= panza - (grande ? 2 : 1) && Math.abs(dx) <= 13 * e) return fila === panza - 1 ? "G" : "c";
      const mitad = 48 * e - (fila * fila * 0.9) / e - fila * 3;
      if (Math.abs(dx) > mitad) return null;
      return dx < -mitad / 4 ? "s" : "k";
    }

    const filas = Array.from({ length: alto }, (_, y) => Array.from({ length: ancho }, (_, x) => {
      const dx = x - (ancho - 1) / 2;
      return enPanza(dx, y) ?? enCanto(dx, x, y) ?? enCasco(dx, y) ?? enCupula(dx, y);
    }));
    const poner = (marca, x0, y0) => marca.forEach((fila, y) => [...fila].forEach((punto, x) => {
      if (punto === "#") filas[y0 + y][x0 + x] = "w";
    }));
    if (e > 0.95) {
      poner(CABEZA, 24, cupula + 5);
      poner(letrero, 54, cupula + 7);
    } else if (grande) poner(letrero, Math.floor((ancho - 39) / 2), cupula + Math.floor((casco - 12) / 2) + 1);
    else {
      poner(LETRAS_CHICAS, Math.floor((ancho - 13) / 2),
        cupula + Math.max(1, Math.floor((casco - 5) / 2)) + (e > 0.3 ? 1 : 0));
    }

    // Un píxel de borde oscuro, como los futbolistas.
    const en = (x, y) => filas[y]?.[x];
    return Array.from({ length: alto + 2 }, (_, y) => Array.from({ length: ancho + 2 }, (_, x) => en(x - 1, y - 1)
      ?? (en(x - 2, y - 1) || en(x, y - 1) || en(x - 1, y - 2) || en(x - 1, y) ? "n" : ".")).join(""))
      .filter((fila) => /[^.]/.test(fila));
  }

  // El dibujo más grande que cabe en ese ancho.
  const queMida = (ancho, anchos) => Math.max(anchos.findLastIndex((a) => a <= ancho), 0);

  let lienzos = null;
  function dibujos() {
    lienzos ??= TAMANOS.map((escala) => {
      const filas = dibujo(escala);
      const lienzo = document.createElement("canvas");
      lienzo.width = filas[0].length;
      lienzo.height = filas.length;
      const x2d = lienzo.getContext("2d");
      filas.forEach((fila, y) => [...fila].forEach((letra, x) => {
        if (letra === ".") return;
        x2d.fillStyle = COLORES[letra];
        x2d.fillRect(x, y, 1, 1);
      }));
      return lienzo;
    });
    return lienzos;
  }

  // --- El viaje ---

  const CORTE = 1300; // cambia la página
  const BAJADA = 1800; // empieza a llegar; antes espera a que la página esté lista
  const TOTAL = 2700;
  const MARCA = "#viaje=";

  const tramo = (t, inicio, fin) => Math.min(Math.max((t - inicio) / (fin - inicio), 0), 1);
  const suave = (t) => t * t * (3 - 2 * t);

  // En qué va el viaje: cuánto ha salido, cuánto ha llegado, qué tan cerrado está el cielo y qué tan rápido va.
  function momento(t) {
    const sale = suave(tramo(t, 0, 850));
    const llega = suave(tramo(t, BAJADA, TOTAL));
    return {
      sale,
      llega,
      cielo: tramo(t, 300, 800) * (1 - tramo(t, BAJADA, 2200)),
      rapidez: suave(tramo(t, 300, 1100)) * (1 - suave(tramo(t, BAJADA, 2300))),
      tamano: Math.min(sale * 1.15, 1) * Math.min((1 - llega) * 1.15, 1),
    };
  }

  const ESTRELLAS = Array.from({ length: 90 }, (_, i) => {
    const azar = (n) => {
      const v = Math.sin((i + 1) * n) * 43758.5453;
      return v - Math.floor(v);
    };
    return { x: azar(12.9898), y: azar(78.233), capa: i % 3 };
  });
  // Las estrellas van en tres capas: las lejanas son más oscuras, cortas y lentas.
  const CAPAS = [{ z: 0.4, color: "#33584c" }, { z: 0.65, color: "#5d7f74" }, { z: 0.95, color: "#a9c0b8" }];
  const SOBRA = 64; // las líneas empiezan antes de la orilla
  const vueltaDe = (ancho) => ancho + SOBRA + 6; // al salir por un lado, vuelven a entrar por el otro

  function lugarDeEstrella({ x, capa }, vuelta, camino, ida) {
    const lugar = x * vuelta - ((ida ? 1 : -1) * camino * CAPAS[capa].z) / 3;
    return Math.round(((lugar % vuelta) + vuelta) % vuelta);
  }

  let viaje = null; // el que está en curso
  const viajando = () => viaje !== null;

  function empezar(datos) {
    const caja = document.createElement("div");
    const lienzo = document.createElement("canvas");
    caja.className = "viaje";
    caja.setAttribute("aria-hidden", "true");
    caja.addEventListener("click", saltar); // el toque se queda aquí: no aprieta lo que hay debajo
    caja.append(lienzo);
    document.addEventListener("keydown", alTeclear);
    viaje = { caja, lienzo, arte: document.createElement("canvas"), camino: datos.t, antes: null, ...datos };
    document.body.append(caja);
    if (!datos.url) ponerCapas();
    pintar();
    viaje.cuadro = requestAnimationFrame(latir);
  }

  // Leer los datos ocupa a la página cerca de un segundo y nada que dibuje ella se mueve.
  // Mientras tanto, las estrellas son capas que el navegador desliza por su cuenta.
  function ponerCapas() {
    const { caja, lienzo, px, camino, ida } = viaje;
    const vuelta = vueltaDe(Math.ceil(caja.clientWidth / px));
    const alto = Math.ceil(caja.clientHeight / px);
    const quieta = "translateX(0)";
    const corrida = `translateX(${-vuelta * px}px)`;
    const capas = CAPAS.map(({ z, color }, n) => {
      const capa = document.createElement("canvas");
      capa.width = vuelta * 2;
      capa.height = alto;
      Object.assign(capa.style, { left: `${-SOBRA * px}px`, width: `${vuelta * 2 * px}px`, height: `${alto * px}px` });
      const x2d = capa.getContext("2d");
      x2d.fillStyle = color;
      for (const estrella of ESTRELLAS.filter((e) => e.capa === n)) {
        const x = lugarDeEstrella(estrella, vuelta, camino, ida);
        for (const copia of [x - vuelta, x, x + vuelta]) {
          x2d.fillRect(copia, Math.round(estrella.y * alto), 1 + Math.round(45 * z), 1);
        }
      }
      lienzo.before(capa);
      return { capa, animacion: capa.animate({ transform: ida ? [quieta, corrida] : [corrida, quieta] },
        { duration: (vuelta * 3) / z, iterations: Infinity }) };
    });
    const vaiven = lienzo.animate({ transform: ["translateY(0)", `translateY(${px}px)`] },
      { duration: 360, iterations: Infinity, easing: "steps(2, jump-none)" });
    caja.classList.add("crucero");
    Object.assign(viaje, { capas, vaiven, sale: camino });
  }

  function quitarCapas() {
    for (const { capa } of viaje.capas) capa.remove();
    viaje.vaiven.cancel();
    viaje.caja.classList.remove("crucero");
    viaje.capas = null;
  }

  function terminar() {
    if (!viaje) return;
    const { caja, cuadro, alTerminar } = viaje;
    cancelAnimationFrame(cuadro);
    document.removeEventListener("keydown", alTeclear);
    caja.remove();
    viaje = null;
    document.documentElement.classList.remove("viajando");
    const principal = document.querySelector("main");
    if (principal) principal.inert = false;
    alTerminar?.();
  }

  function alTeclear(evento) {
    if (evento.repeat || evento.metaKey || evento.ctrlKey || evento.altKey || evento.key === "Shift") return;
    evento.preventDefault();
    saltar();
  }

  function saltar() {
    if (viaje.url) {
      if (!viaje.cambiando) location.href = viaje.url;
      viaje.cambiando = true;
    } else if (viaje.lista) terminar();
    else viaje.saltado = true; // en cuanto cargue la página
  }

  function latir(ahora) {
    viaje.cuadro = requestAnimationFrame(latir);
    const paso = viaje.antes === null ? 0 : Math.min(ahora - viaje.antes, 50); // sin brincos si algo se traba
    viaje.antes = ahora;
    viaje.camino += paso;
    viaje.t += paso;
    if (viaje.url) {
      viaje.t = Math.min(viaje.t, CORTE);
      if (viaje.t === CORTE && !viaje.cambiando) {
        viaje.cambiando = true;
        location.href = viaje.url + MARCA + viaje.px;
      }
    } else if (!viaje.lista) viaje.t = Math.min(viaje.t, BAJADA);
    if (viaje.capas) {
      viaje.camino = viaje.sale + Number(viaje.capas[0].animacion.currentTime); // siguen donde se quedaron
      if (viaje.lista && viaje.t >= BAJADA) quitarCapas();
      else return;
    }
    if (viaje.t >= TOTAL) terminar();
    else pintar();
  }

  function pintar() {
    const { lienzo, arte, px, t, camino, ida, capas } = viaje;
    const ancho = lienzo.clientWidth;
    const alto = lienzo.clientHeight;
    if (!ancho || !alto) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = Math.round(ancho * dpr); // cambiar el tamaño también lo limpia
    lienzo.height = Math.round(alto * dpr);
    arte.width = Math.ceil(ancho / px);
    arte.height = Math.ceil(alto / px);
    const a2d = arte.getContext("2d");
    const { sale, llega, cielo, rapidez, tamano } = momento(t);

    if (!capas) {
      a2d.globalAlpha = cielo;
      a2d.fillStyle = COLORES.n;
      a2d.fillRect(0, 0, arte.width, arte.height);
      for (const estrella of ESTRELLAS) {
        const { z, color } = CAPAS[estrella.capa];
        a2d.fillStyle = color;
        a2d.fillRect(lugarDeEstrella(estrella, vueltaDe(arte.width), camino, ida) - SOBRA,
          Math.round(estrella.y * arte.height), 1 + Math.round(rapidez * 45 * z), 1);
      }
      a2d.globalAlpha = 1;
    }

    const todas = dibujos();
    const anchos = todas.map((d) => d.width);
    const mayor = Math.min(anchos.at(-1), arte.width * 0.9);
    const nave = todas[queMida(anchos[0] + (mayor - anchos[0]) * tamano + 1, anchos)];
    // Sin lugar propio en esa página, entra o sale por la derecha: allá se queda esperando.
    const orilla = { x: ancho + 20 * px, y: alto * 0.3 };
    const desde = viaje.desde ?? orilla;
    const hasta = viaje.meta?.() ?? orilla;
    const x = desde.x + (ancho / 2 - desde.x) * sale + (hasta.x - ancho / 2) * llega;
    const y = desde.y + (alto / 2 - desde.y) * sale + (hasta.y - alto / 2) * llega;
    const vaiven = !capas && sale === 1 && llega === 0 ? Math.floor(camino / 180) % 2 : 0;
    a2d.drawImage(nave, Math.round(x / px - nave.width / 2), Math.round(y / px - nave.height / 2) + vaiven);

    const x2d = lienzo.getContext("2d");
    x2d.imageSmoothingEnabled = false;
    x2d.drawImage(arte, 0, 0, arte.width * px * dpr, arte.height * px * dpr);
  }

  // Sale hacia otra página. Quien pide menos movimiento cambia sin viaje.
  function partir({ url, ida, desde, px, alTerminar }) {
    if (viaje) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      location.href = url;
      return;
    }
    document.querySelector("main").inert = true;
    empezar({ t: 0, url, ida, desde, px, alTerminar });
  }

  // La página ya cargó: la nave puede llegar a su lugar, o seguirse de largo si meta() no da ninguno.
  function lista({ meta, alTerminar }) {
    if (!viaje || viaje.url) return;
    Object.assign(viaje, { lista: true, meta, alTerminar });
    document.documentElement.classList.remove("viajando");
    if (viaje.saltado) terminar();
  }

  // Une la nave de la escena, su enlace y el viaje. hayNave dice si en esa página se ve ahora.
  function conectar({ escena, enlace, url, ida, hayNave = () => true }) {
    const repasar = (entra = false) => escena.mostrarNave(!viajando() && hayNave(), entra);
    const ir = () => {
      const { x, y, px } = escena.dondeNave();
      partir({ url, ida, px, desde: hayNave() ? { x, y } : null, alTerminar: () => repasar() });
      repasar();
    };
    enlace.addEventListener("click", (evento) => {
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return; // otra pestaña o ventana
      evento.preventDefault();
      ir();
    });
    return {
      ir,
      repasar,
      lista: () => lista({ meta: () => (hayNave() ? escena.dondeNave() : null), alTerminar: () => repasar() }),
    };
  }

  globalThis.Nave = { COLORES, TAMANOS, dibujo, dibujos, queMida, momento, CORTE, BAJADA, TOTAL, viajando, cancelar: terminar, conectar };

  if (!globalThis.document?.body) return; // en las pruebas no hay página

  // Con el botón Atrás, la página vuelve como se dejó: a medio viaje.
  addEventListener("pageshow", (evento) => { if (evento.persisted) terminar(); });

  if (location.hash.startsWith(MARCA)) {
    const px = Math.min(Math.max(Math.round(Number(location.hash.slice(MARCA.length))) || 3, 2), 4);
    // Sin la marca, recargar no repite el viaje.
    try { history.replaceState(null, "", location.href.split("#")[0]); } catch { /* se queda la marca */ }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.add("viajando");
      empezar({ t: CORTE, ida: document.body.classList.contains("reto"), px });
      // Si la página falla al cargar, que se vea lo que haya.
      addEventListener("load", () => setTimeout(() => { if (viaje && !viaje.lista && !viaje.url) terminar(); }, 4000));
    }
  }
})();
