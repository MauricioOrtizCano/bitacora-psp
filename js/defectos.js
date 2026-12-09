// Página de defectos (RF-06 y RF-07). Autor: David Acosta.
// Integrado al portal por Cristian Ortiz: datos con Almacen, fases y tipos de js/dominio.js.

// Referencias a los elementos HTML

const formulario = document.getElementById("formDefecto");
const selectorEjercicio = document.getElementById("ejercicioId");
const selectorTipo = document.getElementById("tipoDefecto");
const selectorIntroducida = document.getElementById("faseIntroducida");
const selectorEliminada = document.getElementById("faseEliminada");
const lista = document.getElementById("listaDefectos");
const sinDefectos = document.getElementById("sinDefectos");

// Recuperar información del almacenamiento compartido

const ejercicios = Almacen.leer("ejercicios");

let defectos = Almacen.leer("defectos");

// Cargar los ejercicios, los tipos de defecto y las fases en los selectores

function cargarSelectores() {
  Comun.llenarEjercicios(selectorEjercicio, ejercicios, "Seleccione un ejercicio");

  const tipos = TIPOS_DEFECTO
    .map((tipo) => `<option value="${tipo.codigo}">${tipo.codigo} - ${tipo.nombre}</option>`)
    .join("");
  selectorTipo.innerHTML = `<option value="">Seleccione un tipo</option>${tipos}`;

  const fases = FASES.map((fase) => `<option>${fase}</option>`).join("");
  selectorIntroducida.innerHTML = `<option value="">Seleccione una fase</option>${fases}`;
  selectorEliminada.innerHTML = selectorIntroducida.innerHTML;
}

// Guardar defectos en el almacenamiento compartido

function guardarDefectos() {
  Almacen.guardar("defectos", defectos);
}

// Mostrar mensajes

function mostrarMensaje(texto, tipo) {
  Comun.notificar(texto, tipo);
}

// Registrar un defecto

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const ejercicioId = selectorEjercicio.value;
  const fecha = document.getElementById("fecha").value;
  const tipo = selectorTipo.value;
  const faseIntroducida = selectorIntroducida.value;
  const faseEliminada = selectorEliminada.value;
  const tiempoCorreccion = Number(document.getElementById("tiempoCorreccion").value);
  const descripcion = document.getElementById("descripcionDefecto").value.trim();

  // Validar campos obligatorios

  if (!ejercicioId || !fecha || !tipo || !faseIntroducida || !faseEliminada || !descripcion) {
    mostrarMensaje("Todos los campos son obligatorios.", "error");
    return;
  }

  // Validar ejercicio asociado

  const existeEjercicio = ejercicios.some((ejercicio) => ejercicio.id === ejercicioId);

  if (!existeEjercicio) {
    mostrarMensaje("El ejercicio seleccionado no existe.", "error");
    return;
  }

  // Validar el orden de las fases

  if (ordenFase(faseEliminada) < ordenFase(faseIntroducida)) {
    mostrarMensaje("La fase de eliminación no puede ser anterior a la fase de introducción.", "error");
    return;
  }

  // Validar tiempo de corrección

  if (!Number.isInteger(tiempoCorreccion) || tiempoCorreccion <= 0) {
    mostrarMensaje("El tiempo de corrección debe ser un número entero mayor que cero.", "error");
    return;
  }

  // Crear el objeto defecto

  const defecto = {
    id: Almacen.generarId(),
    ejercicioId,
    fecha,
    tipo,
    faseIntroducida,
    faseEliminada,
    tiempoCorreccion,
    descripcion
  };

  // Registrar y guardar el defecto

  defectos.push(defecto);
  guardarDefectos();
  formulario.reset();
  mostrarDefectos();
  mostrarMensaje("Defecto registrado correctamente.", "exito");
});

// Mostrar defectos agrupados por ejercicio

function mostrarDefectos() {
  lista.innerHTML = "";
  sinDefectos.hidden = defectos.length > 0;

  ejercicios.forEach(function (ejercicio) {
    const defectosEjercicio = defectos.filter((defecto) => defecto.ejercicioId === ejercicio.id);

    if (defectosEjercicio.length === 0) {
      return;
    }

    const grupo = document.createElement("div");
    grupo.className = "grupo-defectos";

    const titulo = document.createElement("h3");
    titulo.textContent = ejercicio.id + " - " + ejercicio.nombre;

    const listaGrupo = document.createElement("ul");

    defectosEjercicio.forEach(function (defecto) {
      const elemento = document.createElement("li");

      const tipo = document.createElement("strong");
      tipo.textContent = nombreTipoDefecto(defecto.tipo);
      elemento.appendChild(tipo);

      const datos = [
        "Fecha: " + Comun.fecha(defecto.fecha),
        "Fase de introducción: " + defecto.faseIntroducida,
        "Fase de eliminación: " + defecto.faseEliminada,
        "Tiempo de corrección: " + defecto.tiempoCorreccion + " minutos",
        "Descripción: " + defecto.descripcion
      ];

      datos.forEach(function (dato) {
        const parrafo = document.createElement("p");
        parrafo.textContent = dato;
        elemento.appendChild(parrafo);
      });

      listaGrupo.appendChild(elemento);
    });

    grupo.append(titulo, listaGrupo);
    lista.appendChild(grupo);
  });
}

// Inicializar el módulo

cargarSelectores();
mostrarDefectos();
