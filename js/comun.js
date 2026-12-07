// Utilidades de interfaz compartidas por todas las páginas.

const Comun = (() => {
  const formatoNumero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });

  const numero = (valor, sufijo = "") =>
    valor === null || valor === undefined ? "—" : `${formatoNumero.format(valor)}${sufijo}`;

  const minutos = (valor) => numero(valor, " min");

  const conSigno = (valor, sufijo = "") => {
    if (valor === null || valor === undefined) {
      return "—";
    }
    const signo = valor > 0 ? "+" : valor < 0 ? "−" : "";
    return `${signo}${formatoNumero.format(Math.abs(valor))}${sufijo}`;
  };

  const porcentaje = (fraccion) => (fraccion === null ? "—" : conSigno(fraccion * 100, " %"));

  // Convierte "AAAA-MM-DD" en "DD/MM/AAAA".
  const fecha = (texto) => {
    if (!texto) {
      return "—";
    }
    const [anio, mes, dia] = texto.split("-");
    return `${dia}/${mes}/${anio}`;
  };

  // Evita que el texto del usuario se interprete como HTML.
  const escapar = (texto) =>
    String(texto ?? "").replace(/[&<>"']/g, (caracter) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[caracter]);

  const etiquetaClasificacion = (clasificacion) => {
    if (!clasificacion) {
      return "—";
    }
    const clase = clasificacion === "Falla" ? "etiqueta-falla" : "etiqueta-aceptable";
    return `<span class="etiqueta ${clase}">${clasificacion}</span>`;
  };

  // Notificación temporal en la esquina (efecto con transición CSS).
  let temporizador = null;
  const notificar = (mensaje, tipo = "exito") => {
    let caja = document.getElementById("notificacion");
    if (!caja) {
      caja = document.createElement("div");
      caja.id = "notificacion";
      caja.setAttribute("role", "status");
      document.body.appendChild(caja);
    }
    caja.textContent = mensaje;
    caja.className = `notificacion notificacion-visible${tipo === "error" ? " notificacion-error" : ""}`;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => caja.classList.remove("notificacion-visible"), 3000);
  };

  // Muestra u oculta el mensaje de error de un campo (RNF-05).
  const marcarError = (campo, mensaje) => {
    const elemento = document.getElementById(campo);
    const contenedorError = document.getElementById(`error-${campo}`);
    if (elemento) {
      elemento.setAttribute("aria-invalid", mensaje ? "true" : "false");
    }
    if (contenedorError) {
      contenedorError.textContent = mensaje || "";
    }
  };

  // Llena un select con los ejercicios registrados.
  const llenarEjercicios = (select, ejercicios, textoInicial) => {
    const opciones = ejercicios
      .map((e) => `<option value="${escapar(e.id)}">${escapar(e.id)} · ${escapar(e.nombre)}</option>`)
      .join("");
    select.innerHTML = `<option value="">${escapar(textoInicial)}</option>${opciones}`;
  };

  return { numero, minutos, conSigno, porcentaje, fecha, escapar, etiquetaClasificacion, notificar, marcarError, llenarEjercicios };
})();
