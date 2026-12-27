// El sistema solar en Canvas: un jugador al centro, sus órbitas y la ruta como una jugada.
(() => {
  // --- Lógica sin dibujo ---

  const PASE = 900;
  const CELEBRACION = 1200;
  const PAUSA = 1500;

  const NIVELES = 4; // siempre se ven al menos cuatro; desde algunos centros hacen falta más

  // Medidas en píxeles de CSS. px es el tamaño de cada píxel del dibujo.
  function disposicion(ancho, alto, niveles = NIVELES) {
    const lado = Math.min(ancho, alto);
    const px = lado >= 1000 ? 4 : lado >= 620 ? 3 : 2;
    const cx = ancho / 2;
    const cy = alto / 2;
    // Afuera queda lugar para la órbita de la nave, sin encoger el sistema hasta que no se lea.
    const entero = Math.max(lado / 2 - 5 * px, 40);
    const fuera = Math.max(Math.min(alto / 2 - 22 * px, ancho / 2 - 35 * px), Math.min(entero, 150));
    const dentro = Math.min(Math.max(29 * px, fuera * 0.37), fuera * 0.45);
    const radios = Array.from({ length: niveles }, (_, i) => dentro + ((fuera - dentro) * i) / (niveles - 1));
    const w = Figuras.ANCHO * px;
    const h = Figuras.ALTO * px;
    const centro = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
    const nave = { rx: Math.max(Math.min(fuera + 28 * px, cx - 14 * px), fuera), ry: fuera + 14 * px };
    return { ancho, alto, px, cx, cy, radios, centro, nave };
  }

  // Centro de la nave en su órbita. En pantallas justas se pega a la orilla: siempre se ve completa.
  function lugarDeNave({ ancho, alto, px, cx, cy, nave }, angulo) {
    const entre = (v, orilla, largo) => Math.min(Math.max(v, orilla), largo - orilla);
    return {
      x: entre(cx + Math.cos(angulo) * nave.rx, 14 * px, ancho),
      y: entre(cy + Math.sin(angulo) * nave.ry, 9 * px, alto),
    };
  }

  // En qué momento de la jugada estamos. Al terminar, vuelve a empezar.
  function jugada(ms, pases) {
    const vuelo = PASE * pases;
    const t = ms % (vuelo + CELEBRACION + PAUSA);
    if (t < vuelo) return { fase: "pase", pase: Math.floor(t / PASE), avance: (t % PASE) / PASE };
    const pase = pases - 1;
    if (t < vuelo + CELEBRACION) return { fase: "celebracion", pase, avance: (t - vuelo) / CELEBRACION };
    return { fase: "pausa", pase, avance: (t - vuelo - CELEBRACION) / PAUSA };
  }

  // Separación entre dos cajas; negativa si se enciman.
  const hueco = (a, b) => Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);
  const seTocan = (a, b) => hueco(a, b) < 0;
  const cabe = (c, ancho, alto) => c.x0 >= 0 && c.y0 >= 0 && c.x1 <= ancho && c.y1 <= alto;

  // Lugar de los pies de cada futbolista de la ruta, uno por órbita, lo más separados posible.
  // La semilla solo cambia por qué ángulo se empieza a buscar. Los primeros pueden venir ya fijos.
  function colocar(d, ancho, alto, niveles, semilla, fijos = []) {
    const VUELTAS = niveles.length > 4 ? 18 : 24;
    const w = Figuras.ANCHO * d.px;
    const h = Figuras.ALTO * d.px;
    const letrero = 16;
    const rotulos = d.radios.map((r) => ({ x0: d.cx - 34, x1: d.cx + 34, y0: d.cy - r - 9, y1: d.cy - r + 9 }));
    const TOPE = 40;
    const lugares = niveles.map((nivel, n) => {
      const lista = [];
      if (fijos[n]) {
        const { x, y } = fijos[n];
        return [{ x, y, caja: { x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y + letrero }, libre: TOPE }];
      }
      for (let i = 0; i < VUELTAS; i++) {
        const angulo = ((i + (semilla % VUELTAS)) * 2 * Math.PI) / VUELTAS;
        const x = d.cx + Math.cos(angulo) * d.radios[nivel - 1];
        const y = d.cy + Math.sin(angulo) * d.radios[nivel - 1];
        const cuerpo = { x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y };
        if (!cabe({ ...cuerpo, y0: cuerpo.y0 - 3 * d.px }, ancho, alto)) continue; // con lugar para el pelo
        const caja = { ...cuerpo, y1: y + letrero };
        const libre = Math.min(
          hueco(cuerpo, d.centro), hueco(caja, { ...d.centro, y1: d.centro.y1 + letrero }) + letrero,
          ...rotulos.map((r) => hueco(cuerpo, r) + 4), alto - caja.y1 + 4);
        lista.push({ x, y, caja, libre });
      }
      return lista;
    });
    let mejor = null;
    let nota = -Infinity;
    const POR_PASE = 250;
    (function probar(i, puestos, libre, camino) {
      if (i === lugares.length) {
        nota = libre * 1000 + Math.min(camino, 999); // solo llega aquí si mejora
        mejor = puestos;
        return;
      }
      const previo = puestos[i - 1];
      const faltan = POR_PASE * (lugares.length - 1 - i);
      const siguientes = [];
      for (const lugar of lugares[i]) {
        let l = Math.min(libre, lugar.libre);
        for (const otro of puestos) l = Math.min(l, hueco(lugar.caja, otro.caja));
        // Se prefieren pases de largo medio: ni pegados ni de lado a lado.
        const pase = previo
          ? POR_PASE - Math.abs(Math.hypot(previo.x - lugar.x, previo.y - lugar.y) - d.radios[1]) : 0;
        const c = camino + pase;
        siguientes.push({ lugar, l, c, techo: l * 1000 + Math.min(c + faltan, 999) });
      }
      // Primero lo más prometedor; lo que ya no puede ganar no se explora.
      siguientes.sort((a, b) => b.techo - a.techo);
      if (lugares.length > 5) siguientes.length = 1; // una ruta tan larga tardaría demasiado
      for (const { lugar, l, c, techo } of siguientes) {
        if (techo <= nota) break;
        probar(i + 1, [...puestos, lugar], l, c);
      }
    })(0, [], TOPE, 0);
    return mejor.map(({ x, y }) => ({ x, y }));
  }

  // Para cada etiqueta, la primera opción que no pisa nada; null si ninguna cabe.
  function elegirCajas(opciones, obstaculos, ancho, alto) {
    const ocupadas = [...obstaculos];
    return opciones.map((lista) => {
      const libre = lista.find((c) => cabe(c, ancho, alto) && !ocupadas.some((o) => seTocan(c, o)));
      if (libre) ocupadas.push(libre);
      return libre ?? null;
    });
  }

  function nombreCorto(nombre) {
    const espacio = nombre.indexOf(" ");
    return espacio === -1 ? nombre : `${nombre[0]}. ${nombre.slice(espacio + 1)}`;
  }

  // --- Dibujo ---

  const COLOR = { orbita: "#4d7f6f", viva: "#7fb5a3", texto: "#eaf3ef", suave: "#a9c0b8", sol: "#ffd873", placa: "#33584c", noche: "#08100e" };
  const ZONAS = ["#1c3a30", "#152c25", "#10221c", "#0c1a16", "#0a1512"];
  const VUELTA_MS = 260000; // lo que tarda la órbita 1; las demás, más
  const VUELTA_NAVE = 90000;
  const ENTRADA = 1400; // lo que tarda la nave en volver por ti

  // Sin alTocar, los planetas son solo adorno: no tienen nombre ni reaccionan (en el juego serían pistas).
  // nave: { texto, alPicar }. Empieza escondida; mostrarNave la pone en órbita.
  function crear(canvas, grafo, { alTocar = null, alPasar = () => {}, nave = null }) {
    const x2d = canvas.getContext("2d");
    const arte = document.createElement("canvas"); // el dibujo en baja resolución
    const a2d = arte.getContext("2d");
    const fondo = document.createElement("canvas"); // órbitas: solo cambian con el tamaño
    const quieto = matchMedia("(prefers-reduced-motion: reduce)");
    const MUDANZA = 1000; // lo que tardan los planetas en llegar a su lugar con otro centro
    let g = grafo;
    let totales = [];
    let planetas = [];
    let mudanza = -Infinity;
    // Messi también es un planeta cuando el centro es otro.
    const destacados = [...new Set([g.messi, ...g.destacados])];

    // Dos destacados pueden llamarse igual: entonces la etiqueta lleva también el club.
    const repetidos = new Map();
    for (const j of destacados) repetidos.set(g.nombre[j], (repetidos.get(g.nombre[j]) ?? 0) + 1);

    // Reparte a los destacados según su distancia al centro actual; los totales vienen del servidor.
    function poblar() {
      const lejos = Math.max(NIVELES, g.totales.length);
      totales = Array.from({ length: lejos }, (_, i) => g.totales[i] ?? 0);
      const enOrbita = totales.map(() => []);
      for (const j of destacados) if (g.distancia[j] > 0) enOrbita[g.distancia[j] - 1].push(j);
      const previos = new Map(planetas.map((p) => [p.jugador, p]));
      planetas = enOrbita.flatMap((lista, nivel) => lista.map((jugador, lugar) => ({
        jugador,
        nivel,
        inicio: (lugar / lista.length) * 2 * Math.PI + nivel * 0.7,
        dibujo: Figuras.planeta(jugador),
        nombre: repetidos.get(g.nombre[jugador]) > 1
          ? `${g.nombre[jugador]} (${g.club[jugador]})` : g.nombre[jugador],
        prioridad: lugar * 4 + nivel,
        luz: 0,
        viene: d && { x: previos.get(jugador)?.x ?? d.cx, y: previos.get(jugador)?.y ?? d.cy },
      }))).sort((a, b) => a.prioridad - b.prioridad);
    }

    const dibujos = new Map();
    function figura(pose, jugador, izquierda) {
      const clave = `${pose} ${jugador} ${izquierda}`;
      if (!dibujos.has(clave)) {
        const aspecto = Aspecto.de(jugador, g.club[jugador]);
        dibujos.set(clave, Figuras.futbolista(pose, aspecto, izquierda));
      }
      return dibujos.get(clave);
    }
    const balones = [Figuras.balon(0), Figuras.balon(1)];

    let d = null;
    let dpr = 1;
    let soles = [];
    let reloj = 0; // tiempo animado, sin contar pausas
    let antes = null;
    let cuadro = 0; // petición de animación pendiente
    let activa = false;
    let encima = null;
    let atenuado = 0;
    let revisar = 0;
    let naveVisible = false;
    let naveEncima = false;
    let naveEntra = -Infinity; // cuándo empezó a llegar
    let naveAngulo = -2.5;
    let naveLado = 0; // de qué lado va su letrero
    let naveAhora = null;
    let modo = { tipo: "inicio" };
    // En "ruta" la jugada completa se repite; en "juego" el balón espera con el último de la ruta.
    const hayFutbolistas = () => modo.tipo === "ruta" || modo.tipo === "juego";
    let avisado = -1;
    poblar();

    const letra = (tamano) => `400 ${tamano}px "Pixelify Sans", ui-monospace, monospace`;
    const tamanoLetra = () => (d.px === 2 ? 13 : d.px * 5 + 1);
    const tamanoChico = () => tamanoLetra() - (d.px === 2 ? 1 : 2);
    const medidas = new Map();
    function medir(texto, tamano, tipo = letra(tamano)) {
      const clave = `${tipo}|${texto}`;
      if (!medidas.has(clave)) {
        x2d.font = tipo;
        medidas.set(clave, x2d.measureText(texto).width);
      }
      return medidas.get(clave);
    }

    function avisar(paso) {
      if (paso === avisado) return;
      avisado = paso;
      alPasar(paso);
    }

    // --- Medidas ---

    function redimensionar() {
      const { clientWidth: ancho, clientHeight: alto } = canvas;
      if (ancho < 60 || alto < 60) return;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      const px = d?.px;
      d = disposicion(ancho, alto, totales.length);
      arte.width = Math.ceil(ancho / d.px);
      arte.height = Math.ceil(alto / d.px);
      if (px !== d.px || soles.length === 0) soles = [Figuras.sol(15, 0), Figuras.sol(15, 1)];
      dibujarFondo();
      if (hayFutbolistas()) ubicarRuta();
      revisar = 0;
      dibujar();
    }

    function dibujarFondo() {
      fondo.width = arte.width;
      fondo.height = arte.height;
      const f = fondo.getContext("2d");
      const viva = hayFutbolistas() ? modo.niveles : [];
      // Cada nivel es una zona con su propio tono: más clara cuanto más cerca del centro.
      for (let y = 0; y < fondo.height; y++) {
        for (let i = d.radios.length - 1; i >= 0; i--) {
          const r = d.radios[i] / d.px;
          const dy = y - d.cy / d.px;
          if (Math.abs(dy) > r) continue;
          const mitad = Math.sqrt(r * r - dy * dy);
          f.fillStyle = ZONAS[Math.min(i, ZONAS.length - 1)];
          f.fillRect(Math.round(d.cx / d.px - mitad), y, Math.round(mitad * 2), 1);
        }
      }
      d.radios.forEach((radio, i) => {
        const r = radio / d.px;
        const puntos = Math.round((2 * Math.PI * r) / 4);
        f.fillStyle = viva.includes(i + 1) ? COLOR.viva : COLOR.orbita;
        for (let k = 0; k < puntos; k++) {
          const a = (k / puntos) * 2 * Math.PI;
          f.fillRect(Math.round(d.cx / d.px + Math.cos(a) * r), Math.round(d.cy / d.px + Math.sin(a) * r), 1, 1);
        }
      });
      if (!naveVisible) return;
      // Más tenue y con los puntos más separados: no es una distancia.
      const puntos = Math.round((2 * Math.PI * d.nave.ry) / d.px / 8);
      f.fillStyle = COLOR.placa;
      for (let k = 0; k < puntos; k++) {
        const { x, y } = lugarDeNave(d, (k / puntos) * 2 * Math.PI);
        f.fillRect(Math.round(x / d.px), Math.round(y / d.px), 1, 1);
      }
    }

    // --- Nave ---

    // Dónde va la nave en este cuadro y dónde cabe su letrero sin pisar nada; null si no cabe.
    function ubicarNave() {
      if (!naveVisible) return null;
      const lugar = lugarDeNave(d, naveAngulo);
      const avance = quieto.matches ? 1 : Math.min((reloj - naveEntra) / ENTRADA, 1);
      const falta = (1 - avance) ** 3; // regresa por donde se fue: la derecha
      const x = lugar.x + (d.ancho + 20 * d.px - lugar.x) * falta;
      const { y } = lugar;
      const caja = { x0: x - 14 * d.px, x1: x + 14 * d.px, y0: y - 9 * d.px, y1: y + 9 * d.px };
      if (avance < 1) return { x, y, caja, letrero: null };
      const [abajo, arriba, derecha, izquierda] = alrededor(nave.texto, caja, tamanoChico());
      const afuera = x >= d.cx ? derecha : izquierda;
      const opciones = [afuera, ...(y < d.cy ? [arriba, abajo] : [abajo, arriba]).map(dentro)];
      const obstaculos = rotulosCajas();
      if (hayFutbolistas()) obstaculos.push(...modo.puestos.map(cuerpoEn), ...modo.letreros);
      const sirve = (c) => cabe(c, d.ancho, d.alto) && !seTocan(c, caja) && !obstaculos.some((o) => seTocan(c, o));
      // Se queda del mismo lado mientras quepa, para no brincar.
      if (!sirve(opciones[naveLado])) naveLado = Math.max(opciones.findIndex(sirve), 0);
      return { x, y, caja, letrero: sirve(opciones[naveLado]) ? opciones[naveLado] : null };
    }

    function lugarDe(p) {
      const a = p.inicio + (reloj / (VUELTA_MS * (1 + p.nivel * 0.45))) * 2 * Math.PI;
      const lugar = { x: d.cx + Math.cos(a) * d.radios[p.nivel], y: d.cy + Math.sin(a) * d.radios[p.nivel] };
      const v = quieto.matches ? 1 : Math.min((reloj - mudanza) / MUDANZA, 1);
      if (v >= 1 || !p.viene) return lugar;
      const falta = (1 - v) ** 3;
      return { x: lugar.x + (p.viene.x - lugar.x) * falta, y: lugar.y + (p.viene.y - lugar.y) * falta };
    }

    // --- Ruta ---

    function ubicarRuta() {
      const { ids, niveles } = modo;
      const pies = colocar(d, d.ancho, d.alto, niveles, modo.jugador, modo.fijos);
      modo.fijos = []; // al cambiar de tamaño se acomodan todos de nuevo
      modo.puestos = [...pies, { x: d.cx, y: d.centro.y1 }];
      const nombres = ids.map((j) => g.nombre[j]);
      const tamano = tamanoLetra();
      const cuerpos = modo.puestos.map((p) => cuerpoEn(p));
      const opciones = modo.puestos.map((p, i) => {
        const igual = nombres.some((n, k) => k !== i && n === nombres[i]);
        const largo = igual ? `${nombres[i]} (ID ${ids[i]})` : nombres[i];
        const corto = igual ? `${nombreCorto(nombres[i])} (ID ${ids[i]})` : nombreCorto(nombres[i]);
        return [largo, corto].flatMap((texto) => alrededor(texto, cuerpos[i], tamano));
      });
      // Primero los nombres largos con menos lugar: así ninguno se queda sin espacio.
      const orden = opciones.map((_, i) => i).sort((a, b) => opciones[b][0].x1 - opciones[b][0].x0 - (opciones[a][0].x1 - opciones[a][0].x0));
      const cajas = elegirCajas(orden.map((i) => opciones[i]), [...cuerpos, ...rotulosCajas()], d.ancho, d.alto);
      modo.letreros = [];
      // Si de verdad no cabe, se pone abajo y corto, dentro de la pantalla: el nombre siempre se ve.
      orden.forEach((i, k) => { modo.letreros[i] = cajas[k] ?? dentro(opciones[i].at(-4)); });
    }

    const dentro = (c) => {
      const dx = Math.max(2 - c.x0, 0) || Math.min(d.ancho - 2 - c.x1, 0);
      const dy = Math.max(2 - c.y0, 0) || Math.min(d.alto - 2 - c.y1, 0);
      return { ...c, x0: c.x0 + dx, x1: c.x1 + dx, y0: c.y0 + dy, y1: c.y1 + dy };
    };

    function cuerpoEn({ x, y }) {
      const w = (Figuras.ANCHO * d.px) / 2;
      return { x0: x - w, x1: x + w, y0: y - Figuras.ALTO * d.px, y1: y };
    }

    // Abajo, arriba, derecha e izquierda de una caja.
    function alrededor(texto, c, tamano) {
      const w = medir(texto, tamano) + 6;
      const h = tamano + 3;
      const mx = (c.x0 + c.x1) / 2;
      const my = (c.y0 + c.y1) / 2;
      const caja = (x0, y0) => ({ texto, x0, x1: x0 + w, y0, y1: y0 + h });
      return [caja(mx - w / 2, c.y1 + 2), caja(mx - w / 2, c.y0 - h - 2), caja(c.x1 + 2, my - h / 2), caja(c.x0 - w - 2, my - h / 2)];
    }

    // Cifras en letra normal: en la pixelada, el 5 y el 9 se confunden.
    const letraRotulo = () => `700 ${d.px === 2 ? 12 : d.px * 4 + 2}px ui-monospace, Menlo, Consolas, monospace`;
    const textoRotulo = (i) => `${i + 1} · ${totales[i].toLocaleString("en-US")}`;
    function rotulosCajas() {
      const tamano = tamanoLetra();
      return d.radios.map((r, i) => {
        const w = medir(textoRotulo(i), tamano, letraRotulo()) / 2 + 6;
        const y = Math.max(d.cy - r, tamano / 2 + 2);
        return { x0: d.cx - w, x1: d.cx + w, y0: y - tamano / 2 - 1, y1: y + tamano / 2 + 1 };
      });
    }

    // --- Pintar ---

    function ponerArte(dibujo, x, y) { // centro, en píxeles de CSS
      a2d.drawImage(dibujo, Math.round(x / d.px - dibujo.width / 2), Math.round(y / d.px - dibujo.height / 2));
    }

    function ponerFutbolista(pose, jugador, pies, mira, salto = 0) {
      const dibujo = figura(pose, jugador, mira < 0);
      a2d.drawImage(dibujo, Math.round(pies.x / d.px - dibujo.width / 2),
        Math.round(pies.y / d.px) - dibujo.height + 1 - Math.round(salto));
    }

    function escribir(caja, color, tamano, alfa = 1, tipo = letra(tamano), contorno = true) {
      x2d.globalAlpha = alfa;
      x2d.font = tipo;
      x2d.textAlign = "center";
      x2d.textBaseline = "middle";
      x2d.lineJoin = "round";
      x2d.lineWidth = 5;
      x2d.strokeStyle = COLOR.noche;
      const x = (caja.x0 + caja.x1) / 2;
      const y = (caja.y0 + caja.y1) / 2 + 1;
      if (contorno) x2d.strokeText(caja.texto, x, y);
      x2d.fillStyle = color;
      x2d.fillText(caja.texto, x, y);
      x2d.globalAlpha = 1;
    }

    const pieDelBalon = (pies, mira) => ({ x: pies.x + mira * 7 * d.px, y: pies.y - 2 * d.px });

    function momento(pases) {
      if (modo.tipo === "juego") {
        const t = (reloj - modo.desde) / PASE;
        if (modo.nuevo && t < 1 && !quieto.matches) return { fase: "pase", pase: pases - 2, avance: t };
        return { fase: "control", pase: pases - 1, avance: 0 };
      }
      if (quieto.matches) return { fase: "quieta", pase: pases - 1, avance: 0 };
      return jugada(reloj - modo.desde, pases);
    }

    // Un cuadro de la jugada: poses de cada quien y lugar del balón.
    function pintarJugada() {
      const { puestos } = modo;
      const pases = puestos.length - 1;
      const { fase, pase, avance } = momento(pases);
      avisar(modo.tipo === "ruta" && fase === "pase" ? pase : -1);
      const hacia = (i, k) => (puestos[k].x >= puestos[i].x ? 1 : -1);
      const latido = quieto.matches ? 0 : Math.floor(reloj / 420) % 2;

      const futbolistas = puestos.map((pies, i) => {
        const esCentro = i === pases;
        let pose = "espera";
        let mira = esCentro ? hacia(i, i - 1) : hacia(i, i + 1);
        let salto = (latido + i) % 2 && fase !== "quieta" ? 1 : 0;
        if (fase === "pase" && i === pase) {
          pose = avance < 0.16 ? "impulso" : avance < 0.5 ? "golpeo" : "espera";
          salto = 0;
        } else if (fase === "pase" && i === pase + 1) {
          mira = hacia(i, pase);
          if (avance > 0.55) { pose = "recibe"; salto = 0; }
        } else if (fase === "celebracion") {
          if (esCentro) {
            pose = "celebra";
            salto = Math.abs(Math.sin(avance * Math.PI * 3)) * 5;
          } else salto = Math.abs(Math.sin(avance * Math.PI * 4 + i)) * 2;
        }
        return { pose, jugador: modo.ids[i], pies, mira, salto };
      });
      for (const f of [...futbolistas].sort((a, b) => a.pies.y - b.pies.y)) {
        ponerFutbolista(f.pose, f.jugador, f.pies, f.mira, f.salto);
      }

      let balon;
      let giro = 0;
      if (fase === "pase") {
        const origen = pieDelBalon(puestos[pase], hacia(pase, pase + 1));
        const destino = pieDelBalon(puestos[pase + 1], hacia(pase + 1, pase));
        const alto = Math.min(90, 20 + Math.hypot(destino.x - origen.x, destino.y - origen.y) * 0.3);
        const en = (t) => {
          const v = Math.min(Math.max((t - 0.16) / 0.62, 0), 1);
          return { x: origen.x + (destino.x - origen.x) * v, y: origen.y + (destino.y - origen.y) * v - 4 * alto * v * (1 - v) };
        };
        // Al final el balón cruza al otro pie, listo para el siguiente pase.
        const relevo = Math.max((avance - 0.82) / 0.18, 0);
        balon = en(avance);
        if (pase + 1 < pases) balon.x += (pieDelBalon(puestos[pase + 1], hacia(pase + 1, pase + 2)).x - destino.x) * relevo;
        if (avance > 0.16 && avance < 0.8) {
          for (let k = 5; k >= 1; k--) {
            const huella = en(avance - k * 0.035);
            a2d.globalAlpha = 0.6 - k * 0.1;
            a2d.fillStyle = COLOR.texto;
            const lado = k > 3 ? 1 : 2;
            a2d.fillRect(Math.round(huella.x / d.px), Math.round(huella.y / d.px), lado, lado);
          }
          a2d.globalAlpha = 1;
          giro = Math.floor(avance * 16) % 2;
        }
      } else if (fase === "control") {
        balon = pieDelBalon(puestos[pase], hacia(pase, pases));
      } else {
        balon = pieDelBalon(puestos[pases], hacia(pases, pases - 1));
        if (fase === "celebracion") chispas(avance);
      }
      ponerArte(balones[giro], balon.x, balon.y);
      return futbolistas;
    }

    function chispas(avance) {
      const n = 14;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 2 * Math.PI + 0.2;
        const r = (16 + avance * (k % 2 ? 26 : 18)) * d.px;
        a2d.globalAlpha = 1 - avance;
        a2d.fillStyle = k % 3 ? COLOR.sol : COLOR.texto;
        a2d.fillRect(Math.round((d.cx + Math.cos(a) * r) / d.px), Math.round((d.cy + Math.sin(a) * r) / d.px), 2, 2);
      }
      a2d.globalAlpha = 1;
    }

    function pintarCentro() {
      const pies = { x: d.cx, y: d.centro.y1 };
      if (modo.tipo !== "centro") {
        ponerFutbolista("espera", g.centro, pies, 1, quieto.matches ? 0 : Math.floor(reloj / 600) % 2);
        return;
      }
      // Dominadas: el balón sube y baja, y la pierna lo busca.
      const t = quieto.matches ? 0 : ((reloj - modo.desde) % 760) / 760;
      ponerFutbolista(t < 0.2 || t > 0.84 ? "recibe" : "espera", g.centro, pies, 1);
      ponerArte(balones[quieto.matches ? 0 : Math.floor(reloj / 130) % 2], pies.x + 6 * d.px, pies.y - (4 + 4 * 15 * t * (1 - t)) * d.px);
    }

    // Qué nombres de planetas se ven. Los que ya estaban tienen preferencia, para que no parpadeen.
    function repasarEtiquetas(lugares) {
      const tamano = tamanoChico();
      const visibles = planetas.filter((p) => !p.oculto && !p.tapado);
      const orden = visibles.sort((a, b) => (b === encima) - (a === encima) || (b.caja ? 1 : 0) - (a.caja ? 1 : 0) || a.prioridad - b.prioridad);
      const maximo = d.px === 2 ? 9 : 26;
      const candidatos = !alTocar ? [] : hayFutbolistas() ? orden.filter((p) => p === encima) : orden;
      const cerca = (p) => {
        const { x, y } = lugares.get(p);
        const r = 4 * d.px;
        return { x0: x - r, x1: x + r, y0: y - r, y1: y + r };
      };
      const obstaculos = [d.centro, ...rotulosCajas()];
      if (hayFutbolistas()) obstaculos.push(...modo.puestos.map(cuerpoEn), ...modo.letreros);
      if (naveAhora) obstaculos.push(naveAhora.caja, ...(naveAhora.letrero ? [naveAhora.letrero] : []));
      const planetasCajas = visibles.map((p) => ({ p, c: cerca(p) }));
      let puestas = 0;
      for (const p of planetas) p.caja = null;
      for (const p of candidatos) {
        if (puestas >= maximo && p !== encima) break;
        const propias = alrededor(p.nombre, cerca(p), tamano);
        const otros = p === encima ? obstaculos : [...obstaculos, ...planetasCajas.filter((o) => o.p !== p).map((o) => o.c)];
        const [caja] = elegirCajas([propias], otros, d.ancho, d.alto);
        if (!caja) continue;
        // Relativa al planeta, para que lo siga entre un repaso y otro.
        const { x, y } = lugares.get(p);
        p.caja = { texto: p.nombre, dx0: caja.x0 - x, dx1: caja.x1 - x, dy0: caja.y0 - y, dy1: caja.y1 - y };
        p.ultima = p.caja;
        obstaculos.push({ x0: caja.x0 - 6, x1: caja.x1 + 6, y0: caja.y0 - 3, y1: caja.y1 + 3 });
        puestas++;
      }
    }

    function dibujar(paso = 1000) {
      if (!d) return;
      const meta = hayFutbolistas() ? 1 : 0;
      atenuado += Math.sign(meta - atenuado) * Math.min(Math.abs(meta - atenuado), paso / 350);
      naveAhora = ubicarNave();

      a2d.clearRect(0, 0, arte.width, arte.height);
      a2d.drawImage(fondo, 0, 0);
      ponerArte(soles[quieto.matches ? 0 : Math.floor(reloj / 700) % 2], d.cx, d.cy);

      const lugares = new Map();
      const rotulos = rotulosCajas();
      const tapan = hayFutbolistas() ? [...rotulos, ...modo.puestos.map(cuerpoEn), ...modo.letreros] : rotulos;
      for (const p of planetas) {
        const lugar = lugarDe(p);
        lugares.set(p, lugar);
        p.x = lugar.x;
        p.y = lugar.y;
        if (p.oculto) continue;
        const cerca = Math.min(...tapan.map((c) => Math.max(c.x0 - p.x, p.x - c.x1, c.y0 - p.y, p.y - c.y1)));
        const asoma = Math.min(Math.max((cerca + d.px) / (6 * d.px), 0), 1); // no estorba a letreros ni futbolistas
        p.tapado = asoma < 0.5;
        a2d.globalAlpha = asoma * (p === encima ? 1 : 1 - atenuado * 0.62);
        ponerArte(p.dibujo, lugar.x, lugar.y);
      }
      a2d.globalAlpha = 1;
      if (naveAhora) ponerArte(Nave.dibujos()[0], naveAhora.x, naveAhora.y);
      if (hayFutbolistas()) pintarJugada();
      else { pintarCentro(); avisar(-1); }

      x2d.setTransform(1, 0, 0, 1, 0, 0);
      x2d.clearRect(0, 0, canvas.width, canvas.height);
      x2d.imageSmoothingEnabled = false;
      x2d.drawImage(arte, 0, 0, arte.width * d.px * dpr, arte.height * d.px * dpr);
      x2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Los nombres esperan a que los planetas lleguen a su lugar.
      if (reloj >= revisar && (quieto.matches || reloj >= mudanza + MUDANZA)) {
        repasarEtiquetas(lugares);
        revisar = reloj + 400;
      }
      const tamano = tamanoLetra();
      rotulos.forEach((caja, i) => {
        const viva = hayFutbolistas() && modo.niveles.includes(i + 1);
        x2d.fillStyle = viva ? COLOR.viva : COLOR.placa;
        x2d.fillRect(caja.x0, caja.y0, caja.x1 - caja.x0, caja.y1 - caja.y0);
        escribir({ ...caja, texto: textoRotulo(i) }, viva ? COLOR.noche : COLOR.texto, tamano, 1, letraRotulo(), !viva);
      });
      for (const p of planetas) {
        const visible = p.caja ? 1 : 0;
        p.luz += Math.sign(visible - p.luz) * Math.min(Math.abs(visible - p.luz), paso / 250);
        if (p.luz <= 0 || p.oculto || !p.ultima) continue;
        const { texto, dx0, dx1, dy0, dy1 } = p.ultima;
        escribir({ texto, x0: p.x + dx0, x1: p.x + dx1, y0: p.y + dy0, y1: p.y + dy1 },
          p === encima ? COLOR.texto : COLOR.suave, tamanoChico(), p.luz);
      }
      if (naveAhora?.letrero) escribir(naveAhora.letrero, naveEncima ? COLOR.texto : COLOR.suave, tamanoChico());
      if (hayFutbolistas()) {
        modo.letreros.forEach((caja, i) => escribir(caja, i === modo.letreros.length - 1 ? COLOR.sol : COLOR.texto, tamano));
      }
    }

    // --- Tiempo ---

    function latir(ahora) {
      cuadro = requestAnimationFrame(latir);
      // Al volver de otra pestaña se sigue donde estaba, sin saltos.
      const paso = antes === null ? 0 : Math.min(ahora - antes, 60);
      antes = ahora;
      reloj += paso;
      if (!naveEncima) naveAngulo += (paso / VUELTA_NAVE) * 2 * Math.PI; // se detiene para que sea fácil picarla
      dibujar(paso);
    }

    function acomodarTiempo() {
      cancelAnimationFrame(cuadro);
      antes = null;
      revisar = 0;
      if (activa && !quieto.matches) cuadro = requestAnimationFrame(latir);
      else dibujar();
    }

    // --- Cambios de estado ---

    function cambiar(nuevo) {
      modo = nuevo;
      encima = null;
      dibujos.clear(); // solo se guardan los de la ruta a la vista
      avisado = null; // el panel se acaba de rehacer: hay que volver a marcar el paso
      const enRuta = new Set(hayFutbolistas() ? modo.ids : []);
      for (const p of planetas) p.oculto = enRuta.has(p.jugador);
      if (!d) return;
      dibujarFondo();
      if (hayFutbolistas()) ubicarRuta();
      acomodarTiempo();
    }

    // Otro jugador pasa al centro: los planetas viajan a su nueva órbita.
    function cambiarCentro(nuevo) {
      g = nuevo;
      poblar();
      mudanza = reloj;
      modo = { tipo: "inicio" };
      encima = null;
      dibujos.clear();
      redimensionar();
    }

    const mostrarInicio = () => cambiar({ tipo: "inicio" });

    function mostrarRuta(jugador, ruta) {
      if (jugador === g.centro) cambiar({ tipo: "centro", desde: reloj });
      else if (ruta.length === 0) mostrarInicio();
      else {
        const ids = [jugador, ...ruta.map((p) => p.a)];
        const niveles = ids.slice(0, -1).map((j) => g.distancia[j]);
        cambiar({ tipo: "ruta", jugador, ids, niveles, desde: reloj });
      }
    }

    // La ruta que se va armando: quien ya está no se mueve y el último recibe el balón.
    function mostrarJuego(ruta) {
      const antes = modo.tipo === "juego" ? modo.ids.slice(0, -1) : [];
      const iguales = ruta.findIndex((j, i) => j !== antes[i]);
      cambiar({
        tipo: "juego",
        jugador: ruta[0],
        ids: [...ruta, g.centro],
        niveles: ruta.map((j) => g.distancia[j]),
        fijos: (modo.puestos ?? []).slice(0, antes.length === 0 ? 0 : iguales === -1 ? ruta.length : iguales),
        nuevo: antes.length > 0 && ruta.length === antes.length + 1,
        desde: reloj,
      });
    }

    function mostrarNave(ver, entra = false) {
      if (!nave || ver === naveVisible) return;
      naveVisible = ver;
      naveEntra = entra ? reloj : -Infinity;
      if (!ver && naveEncima) apuntar(null);
      if (!d) return;
      dibujarFondo();
      revisar = 0;
      if (!activa || quieto.matches) dibujar();
    }

    // En la ventana, no en el lienzo: ahí la busca el viaje.
    function dondeNave() {
      const marco = canvas.getBoundingClientRect();
      const lugar = d ? lugarDeNave(d, naveAngulo) : { x: marco.width / 2, y: marco.height / 2 };
      return { x: marco.left + lugar.x, y: marco.top + lugar.y, px: d?.px ?? 3 };
    }

    // --- Tocar ---

    function bajoElDedo(evento) {
      if (!d) return null;
      const marco = canvas.getBoundingClientRect();
      const x = evento.clientX - marco.left;
      const y = evento.clientY - marco.top;
      const enNave = naveAhora && Math.abs(x - naveAhora.x) <= Math.max(14 * d.px, 22)
        && Math.abs(y - naveAhora.y) <= Math.max(9 * d.px, 22);
      if (!alTocar) return enNave ? { nave: true } : null;
      if (modo.tipo === "ruta") {
        const i = modo.puestos.map(cuerpoEn).findIndex((c) => x >= c.x0 && x <= c.x1 && y >= c.y0 && y <= c.y1);
        if (i !== -1) return { jugador: modo.ids[i] };
      } else if (Math.hypot(x - d.cx, y - d.cy) < 18 * d.px) return { jugador: g.centro };
      if (enNave) return { nave: true };
      let mejor = null;
      let menor = 22;
      for (const p of planetas) {
        const lejos = Math.hypot(x - p.x, y - p.y);
        if (!p.oculto && !p.tapado && lejos < menor) { menor = lejos; mejor = p; }
      }
      return mejor;
    }

    function apuntar(nuevo) {
      const planeta = nuevo?.dibujo ? nuevo : null;
      const enNave = Boolean(nuevo?.nave);
      canvas.style.cursor = nuevo ? "pointer" : "";
      if (planeta === encima && enNave === naveEncima) return;
      encima = planeta;
      naveEncima = enNave;
      revisar = 0;
      if (!activa || quieto.matches) dibujar();
    }
    if (alTocar || nave) {
      canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") apuntar(bajoElDedo(e)); });
      canvas.addEventListener("pointerleave", () => apuntar(null));
      canvas.addEventListener("click", (e) => {
        const tocado = bajoElDedo(e);
        if (tocado?.nave) nave.alPicar();
        else if (tocado) alTocar(tocado.jugador);
      });
    }

    quieto.addEventListener("change", acomodarTiempo);
    new ResizeObserver(redimensionar).observe(canvas);
    document.fonts.load(letra(14)).then(() => {
      medidas.clear();
      if (d) redimensionar();
    });
    redimensionar();

    return {
      mostrarInicio,
      mostrarRuta,
      mostrarJuego,
      cambiarCentro,
      redimensionar,
      mostrarNave,
      dondeNave,
      animar() { activa = true; acomodarTiempo(); },
    };
  }

  globalThis.Escena = { disposicion, lugarDeNave, jugada, colocar, elegirCajas, nombreCorto, crear };
})();
