// Textos de la página, sin tocar el DOM. Los que dependen de la base ya vienen armados del servidor.
(() => {
  const SIN_RESULTADOS = "No encontramos a ese jugador en estas ligas";
  const SIN_CONEXION = "No hay conexión con el juego. Revisa tu internet e intenta de nuevo.";

  // El centro en los textos: a Messi le basta el apellido.
  const nombreDelCentro = (g) => (g.centro === g.messi ? "Messi" : g.nombre[g.centro]);
  const cuentaDeRutas = (posicion, total) => `${posicion + 1} de ${total}`;
  const cuentaDeSugerencias = (total) => `${total} ${total === 1 ? "sugerencia" : "sugerencias"}`;

  globalThis.Textos = { SIN_RESULTADOS, SIN_CONEXION, nombreDelCentro, cuentaDeRutas, cuentaDeSugerencias };
})();
