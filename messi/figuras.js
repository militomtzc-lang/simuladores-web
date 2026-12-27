// Dibujos de pixel art hechos en código: futbolistas, planetas, sol y balón.
(() => {
  // Cuerpo de un futbolista que mira a la derecha; la cabeza se pone aparte.
  // S piel, T camiseta, t sombra, P short, C media, B botín.
  const POSES = {
    espera: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "......SS........",
      "...TTTTTTTT.....",
      "..TTTTTTTTTT....",
      "..TTtTTTTtTT....",
      "..SStTTTTtSS....",
      "..SS.TTTT.SS....",
      "..SS.TTTT.SS....",
      "....PPPPPP......",
      "....PPPPPP......",
      "....PPPPPP......",
      "....SS..SS......",
      "....SS..SS......",
      "....CC..CC......",
      "....CC..CC......",
      "....BBB.BBB.....",
      "....BBB.BBB.....",
    ],
    impulso: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "......SS........",
      "...TTTTTTTT.SS..",
      "..TTTTTTTTTSSS..",
      ".STTtTTTTTTSS...",
      "SSS.TTTTT.......",
      "SS..TTTTT.......",
      "....TTTTT.......",
      "....PPPPPP......",
      "...PPPPPPP......",
      "..SPPPPPPP......",
      ".SSS...SS.......",
      "CCS....SS.......",
      "CC.....CC.......",
      "BB.....CC.......",
      "BB.....BBB......",
      ".......BBB......",
    ],
    golpeo: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "....SS..........",
      "..TTTTTTTT......",
      ".TTTTTTTTTT.....",
      "SSTtTTTTTTSS....",
      "SS..TTTTT.SSS...",
      "S...TTTTT..SS...",
      "....TTTTT.......",
      "....PPPPPP......",
      "....PPPPPPPSS...",
      "....PPPPPPPSSCC.",
      "....SSS..SSSCCBB",
      "....SS......CCBB",
      "....CC........BB",
      "....CC..........",
      "....BBB.........",
      "....BBB.........",
    ],
    recibe: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      ".....SS.........",
      "..TTTTTTTT......",
      ".TTTTTTTTTTS....",
      "SSTtTTTTtTTSSS..",
      "SS..TTTT....SS..",
      "SS..TTTT........",
      "....TTTT........",
      "...PPPPPP.......",
      "...PPPPPPPP.....",
      "...PPPPPPPSS....",
      "...SS....SSS....",
      "...SS.....CC....",
      "...CC.....CC....",
      "...CC.....BBBB..",
      "...BBB....BBB...",
      "...BBB..........",
    ],
    celebra: [
      ".SS..........SS.",
      ".SS..........SS.",
      ".SS..........SS.",
      "..SS........SS..",
      "..SS........SS..",
      "..TT........TT..",
      "..TTT..SS..TTT..",
      "...TTTTTTTTTT...",
      "....TTTTTTTT....",
      "....TtTTTTtT....",
      ".....TTTTTT.....",
      ".....TTTTTT.....",
      ".....TTTTTT.....",
      "....PPPPPPPP....",
      "....PPPPPPPP....",
      "....PPP..PPP....",
      "...SSS....SSS...",
      "...SS......SS...",
      "..CC........CC..",
      "..CC........CC..",
      ".BBB........BBB.",
      ".BBB........BBB.",
    ],
  };
  const ANCHO = 16;
  const ALTO = 22;

  // Columna donde empiezan la cabeza y la camiseta en cada pose.
  const LUGAR = {
    espera: { cabeza: 3, torso: 2 }, impulso: { cabeza: 4, torso: 2 }, golpeo: { cabeza: 1, torso: 1 },
    recibe: { cabeza: 2, torso: 1 }, celebra: { cabeza: 4, torso: 3 },
  };

  // Cabezas de 10 x 10: dos filas de aire arriba y una columna a cada lado.
  // E ojo, H pelo, h pelo al ras, b barba, s sombra de barba.
  const CARA = ["", "", "..SSSSSS..", ".SSSSSSSS.", ".SSSSSSSS.", ".SSSSESSE.", ".SSSSSSSS.", "..SSSSSS.."];
  const DE_FRENTE = ["", "", "..SSSSSS..", ".SSSSSSSS.", ".SSSSSSSS.", ".SSESSESS.", ".SSSSSSSS.", "..SSSSSS.."];
  const PELOS = {
    corto: ["", "", "..HHHHHH..", ".HHHHHHHH.", ".HHH......", ".HH.......", ".H........"],
    rapado: ["", "", "..hhhhhh..", ".hhhhhhh..", ".hhh......", ".h........"],
    calvo: [],
    copete: ["", ".....HHHH.", "..HHHHHHHH", ".HHHHHHH..", ".HH.......", ".h........"],
    media: ["", "..HHHHH...", ".HHHHHHHH.", "HHHHHHHHH.", "HHHH......", "HHH.......", "HHH.......", ".HH......."],
    rizado: ["", "..H.HH.H..", ".HHHHHHHH.", "HHHHHHHHHH", ".HHHH.H...", "HHH.......", ".H........"],
    entradas: ["", "", "..HHHH....", ".HHHH.....", ".HHH......", ".HH.......", ".H........"],
    coleta: ["HH........", "HHH.......", ".HHHHHHH..", ".HHHHHHHH.", ".HH.......", ".H........"],
    mohicano: ["...HHHHH..", "..HHHHHH..", "..HHHHHH..", ".hhHHHHHh.", ".hh.......", ".h........"],
    afro: ["..HHHHHH..", ".HHHHHHHH.", "HHHHHHHHHH", "HHHHHHHHHH", "HHHHH.....", "HHH.......", "HHH......."],
    largo: ["", "", "..HHHHHH..", ".HHHHHHHH.", "HHHHH.....", "HHH.......", "HHH.......", "HHH.......", "HHH.......", "HH........"],
    trenzas: ["", "", "..HHHHHH..", ".HhHhHhHh.", "HHHH......", "HhH.......", "H.H.......", "H.H.......", "H.H......."],
  };
  const BARBAS = {
    nada: [],
    sombra: ["", "", "", "", "", "", ".ss.......", "..ssssss.."],
    barba: ["", "", "", "", "", "", ".bbb..bbb.", "..bbbbbb.."],
    candado: ["", "", "", "", "", "", "......bbb.", ".....bbb.."],
  };
  const BARBAS_DE_FRENTE = {
    ...BARBAS,
    sombra: ["", "", "", "", "", "", ".s......s.", "..ssssss.."],
    barba: ["", "", "", "", "", "", ".bb.bb.bb.", "..bbbbbb.."],
    candado: ["", "", "", "", "", "", "...bbbb...", "....bb...."],
  };

  const CINTA = ["", "", "", "", ".WWWWWWWW."];

  const BORDE = "#08100e";
  const MARGEN = 2; // columnas y filas de aire alrededor del cuerpo, para el pelo

  const canal = (color, i) => parseInt(color.slice(1 + i * 2, 3 + i * 2), 16);
  const mezclar = (a, b, parte) => "#" + [0, 1, 2]
    .map((i) => Math.round(canal(a, i) * (1 - parte) + canal(b, i) * parte).toString(16).padStart(2, "0")).join("");

  // ¿Lleva el segundo color este píxel de la camiseta? x de 0 a 9, y de 0 a 5.
  const DISENOS = {
    L: (x, y) => y === 0 && (x === 4 || x === 5),
    R: (x) => (x >> 1) % 2 === 1,
    H: (x, y) => (y >> 1) % 2 === 1,
    B: (x, y) => x - y >= 1 && x - y <= 3,
    M: (x) => x >= 5,
    F: (x, y) => y === 2 || y === 3,
    C: (x) => x >= 3 && x <= 6,
    S: (x) => x <= 1 || x >= 8,
    V: (x, y) => { const pico = 4 - Math.floor(Math.abs(x - 4.5)); return y === pico || y === pico - 1; },
    A: (x, y) => ((x >> 1) + (y >> 1)) % 2 === 1,
    D: (x, y) => x > y * 1.6,
    T: (x) => x >= 4 && x <= 6,
  };

  // Color de cada píxel del futbolista, o null. Sin tocar el lienzo.
  function componer(pose, aspecto) {
    const { cabeza, torso } = LUGAR[pose];
    const frente = pose === "celebra";
    const { piel, pelo, colores: [uno, dos] } = aspecto;
    const tonos = {
      S: piel, E: "#15100f", H: pelo, h: mezclar(piel, pelo, 0.6), b: pelo, s: mezclar(piel, pelo, 0.35),
      P: aspecto.short === uno ? mezclar(uno, "#000000", 0.16) : aspecto.short, C: aspecto.medias, B: aspecto.botas,
      W: aspecto.cinta,
    };
    const capas = frente
      ? [DE_FRENTE, BARBAS_DE_FRENTE[aspecto.barba], PELOS[aspecto.peinado]]
      : [CARA, BARBAS[aspecto.barba], PELOS[aspecto.peinado]];
    if (aspecto.cinta) capas.push(CINTA);

    function deCabeza(x, y) { // x, y dentro de la cabeza
      if (x < 0 || x > 9 || y < 0 || y > 9) return null;
      for (let i = capas.length - 1; i >= 0; i--) {
        let columna = x;
        // De frente, el pelo de los lados es igual a izquierda y derecha.
        if (frente && i === 2 && y >= 4) {
          columna = Math.min(x, 9 - x);
          if (columna > 1) continue;
        }
        const l = capas[i][y]?.[columna];
        if (l && l !== ".") return tonos[l];
      }
      return null;
    }

    function deCuerpo(x, y) {
      const l = POSES[pose][y]?.[x];
      if (!l || l === ".") return null;
      const tela = l === "T" || l === "t" || (l === "S" && aspecto.mangas && y >= 7 && y <= 10);
      if (!tela) return tonos[l];
      const color = DISENOS[aspecto.dibujo](Math.min(Math.max(x - torso, 0), 9), y - 7) ? dos : uno;
      return l === "t" ? mezclar(color, "#000000", 0.18) : color;
    }

    const filas = [];
    for (let y = -MARGEN; y < ALTO; y++) {
      const fila = [];
      for (let x = -MARGEN; x < ANCHO + MARGEN; x++) {
        fila.push(deCabeza(x - cabeza + 1, y + 2) ?? deCuerpo(x, y));
      }
      filas.push(fila);
    }
    return filas;
  }

  // Tonos de los planetas: luz, medio, sombra y detalle.
  const TONOS = [
    ["#ffb59a", "#e2725b", "#93402f", "#f6d3a8"],
    ["#a8d8ff", "#4f97d6", "#295a8c", "#e8f6ff"],
    ["#d9b8ff", "#9a6fd0", "#583b86", "#f3d9ff"],
    ["#ffd9a0", "#d99a4e", "#8a5722", "#fff0cf"],
    ["#b9f0d0", "#5fb58a", "#2f6b50", "#e6fff2"],
    ["#ffc2dc", "#d9739f", "#873e60", "#ffe6f0"],
    ["#dfe6ea", "#93a3ad", "#53616a", "#ffffff"],
    ["#c8f2f5", "#53b3ba", "#286a70", "#f0ffff"],
  ];

  function lienzo(ancho, alto) {
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = alto;
    return c;
  }

  // Pinta píxel por píxel; color() devuelve null donde no hay nada.
  function pintar(ancho, alto, color) {
    const c = lienzo(ancho, alto);
    const x2d = c.getContext("2d");
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        const tono = color(x, y);
        if (!tono) continue;
        x2d.fillStyle = tono;
        x2d.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  // Con un píxel de borde oscuro, para que se lea sobre las órbitas y el sol.
  function futbolista(pose, aspecto, haciaIzquierda) {
    const filas = componer(pose, aspecto);
    if (haciaIzquierda) for (const fila of filas) fila.reverse();
    const en = (x, y) => filas[y]?.[x];
    return pintar(filas[0].length + 2, filas.length + 2, (px, py) => {
      const x = px - 1;
      const y = py - 1;
      const toca = en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1);
      return en(x, y) ?? (toca ? BORDE : null);
    });
  }

  // El aspecto sale del ID: el mismo jugador siempre tiene el mismo planeta.
  function planeta(id) {
    const mezcla = Math.imul(id ^ (id >>> 7), 2654435761) >>> 0;
    const [luz, medio, sombra, detalle] = TONOS[mezcla % TONOS.length];
    const tipo = (mezcla >>> 8) % 4; // liso, franjas, manchas, anillo
    const radio = tipo === 3 ? 3 : 3 + ((mezcla >>> 12) % 2);
    const lado = 15;
    const c = 7;
    return pintar(lado, lado, (x, y) => {
      const dx = x - c;
      const dy = y - c;
      const dentro = dx * dx + dy * dy <= radio * radio + 1;
      if (tipo === 3) {
        const anillo = Math.abs(dy + Math.round(dx / 3)) < 1 && Math.abs(dx) <= 6;
        if (anillo && (!dentro || dy + dx / 3 >= 0)) return detalle;
      }
      if (!dentro) return null;
      if (tipo === 1 && (dy === -1 || dy === 2)) return detalle;
      if (tipo === 2 && ((dx === 1 && dy === -1) || (dx === -1 && dy === 1) || (dx === 0 && dy === 1))) return sombra;
      const brillo = dx + dy;
      if (brillo <= -radio) return luz;
      return brillo >= radio - 1 ? sombra : medio;
    });
  }

  // Dos cuadros: los rayos laten.
  function sol(radio, cuadro) {
    const margen = 6;
    const lado = (radio + margen) * 2 + 1;
    const c = radio + margen;
    return pintar(lado, lado, (x, y) => {
      const dx = x - c;
      const dy = y - c;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= radio + 0.3) {
        if (d > radio - 1.4) return "#ffd873";
        if (dx + dy < -radio * 0.75) return "#f7b944";
        if (dx + dy > radio * 0.8) return "#bf6a1c";
        return (x * 7 + y * 13) % 29 === 0 ? "#c97824" : "#e08f2d";
      }
      const vuelta = ((Math.atan2(dy, dx) / Math.PI) * 6 + 12) % 1;
      const largo = 2.4 + (cuadro ? 1.6 : 0);
      const cerca = Math.min(vuelta, 1 - vuelta) * d < 1.9;
      return cerca && d > radio + 1.6 && d <= radio + 1.6 + largo ? "#f4c95d" : null;
    });
  }

  const BALONES = [
    [".BBB.", "BWKWB", "BKWKB", "BWKWB", ".BBB."],
    [".BBB.", "BKWKB", "BWKWB", "BKWKB", ".BBB."],
  ].map((filas) => filas.map((f) => f.replaceAll("B", "W")));

  function balon(cuadro) {
    const filas = BALONES[cuadro];
    const letra = (x, y) => (filas[y]?.[x] === "." ? undefined : filas[y]?.[x]);
    return pintar(7, 7, (px, py) => {
      const x = px - 1;
      const y = py - 1;
      const propia = letra(x, y);
      if (propia) return propia === "K" ? "#1b2b26" : "#ffffff";
      return letra(x - 1, y) || letra(x + 1, y) || letra(x, y - 1) || letra(x, y + 1) ? BORDE : null;
    });
  }

  globalThis.Figuras = { POSES, ANCHO, ALTO, PELOS, BARBAS, DISENOS, componer, futbolista, planeta, sol, balon };
})();
