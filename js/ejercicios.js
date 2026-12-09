// Página de ejercicios (RF-01 y RF-02). Autor: David Acosta.
// Integrado al portal por Cristian Ortiz: datos con Almacen y estilos comunes.

// Referencias a los elementos HTML

const formulario = document.getElementById("formEjercicio");
const lista = document.getElementById("listaEjercicios");
const sinEjercicios = document.getElementById("sinEjercicios");
const btnGuardar = document.getElementById("btnGuardar");
const campoId = document.getElementById("idEjercicio");

// Recuperar los ejercicios almacenados

let ejercicios = Almacen.leer("ejercicios");

let idEdicion = null;

// Guardar información en el almacenamiento compartido

function guardarDatos() {
  Almacen.guardar("ejercicios", ejercicios);
}

// Mostrar mensajes de validación

function mostrarMensaje(texto, tipo) {
  Comun.notificar(texto, tipo);
}

// Registrar o actualizar un ejercicio

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const id = campoId.value.trim().toUpperCase();
  const nombre = document.getElementById("nombre").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();
  const responsable = document.getElementById("responsable").value.trim();

  // Validar campos obligatorios

  if (!id || !nombre || !descripcion || !responsable) {
    mostrarMensaje("Todos los campos son obligatorios.", "error");
    return;
  }

  // Validar identificadores duplicados

  const duplicado = ejercicios.some(
    (ejercicio) => ejercicio.id === id && ejercicio.id !== idEdicion
  );

  if (duplicado) {
    mostrarMensaje("El identificador ya está registrado.", "error");
    return;
  }

  const ejercicio = { id, nombre, descripcion, responsable };

  if (idEdicion === null) {
    // Registrar un ejercicio nuevo
    ejercicios.push(ejercicio);
    mostrarMensaje("Ejercicio registrado correctamente.", "exito");
  } else {
    // Actualizar un ejercicio existente
    const indice = ejercicios.findIndex((elemento) => elemento.id === idEdicion);

    if (indice === -1) {
      mostrarMensaje("No se encontró el ejercicio.", "error");
      return;
    }

    ejercicios[indice] = ejercicio;
    mostrarMensaje("Ejercicio actualizado correctamente.", "exito");
  }

  guardarDatos();
  limpiarFormulario();
  mostrarEjercicios();
});

// Mostrar los ejercicios registrados

function mostrarEjercicios() {
  lista.innerHTML = "";
  sinEjercicios.hidden = ejercicios.length > 0;

  ejercicios.forEach(function (ejercicio) {
    const elemento = document.createElement("li");

    const titulo = document.createElement("h3");
    titulo.textContent = ejercicio.nombre;

    const identificador = document.createElement("p");
    identificador.textContent = "ID: " + ejercicio.id;

    const descripcion = document.createElement("p");
    descripcion.textContent = "Descripción: " + ejercicio.descripcion;

    const responsable = document.createElement("p");
    responsable.textContent = "Responsable: " + ejercicio.responsable;

    const editar = document.createElement("button");
    editar.textContent = "Editar";
    editar.className = "boton boton-secundario";
    editar.type = "button";
    editar.addEventListener("click", function () {
      editarEjercicio(ejercicio.id);
    });

    const eliminar = document.createElement("button");
    eliminar.textContent = "Eliminar";
    eliminar.className = "boton boton-peligro";
    eliminar.type = "button";
    eliminar.addEventListener("click", function () {
      eliminarEjercicio(ejercicio.id);
    });

    const acciones = document.createElement("div");
    acciones.className = "acciones";
    acciones.append(editar, eliminar);

    elemento.append(titulo, identificador, descripcion, responsable, acciones);
    lista.appendChild(elemento);
  });
}

// Editar un ejercicio

function editarEjercicio(id) {
  const ejercicio = ejercicios.find((elemento) => elemento.id === id);

  if (!ejercicio) {
    return;
  }

  campoId.value = ejercicio.id;
  document.getElementById("nombre").value = ejercicio.nombre;
  document.getElementById("descripcion").value = ejercicio.descripcion;
  document.getElementById("responsable").value = ejercicio.responsable;

  idEdicion = id;

  // Proteger el identificador y sus relaciones
  campoId.readOnly = true;
  btnGuardar.textContent = "Guardar cambios";

  mostrarMensaje("Editando ejercicio " + id, "exito");
  formulario.scrollIntoView({ behavior: "smooth" });
}

// Verificar registros asociados

function tieneRegistrosAsociados(id) {
  const defectos = Almacen.leer("defectos");
  const tiempos = Almacen.leer("tiempos");

  return defectos.some((defecto) => defecto.ejercicioId === id) ||
    tiempos.some((tiempo) => tiempo.ejercicioId === id);
}

// Eliminar un ejercicio

function eliminarEjercicio(id) {
  if (tieneRegistrosAsociados(id)) {
    mostrarMensaje("No se puede eliminar un ejercicio con registros asociados.", "error");
    return;
  }

  const confirmar = window.confirm("¿Está seguro de eliminar el ejercicio " + id + "?");

  if (!confirmar) {
    return;
  }

  ejercicios = ejercicios.filter((ejercicio) => ejercicio.id !== id);

  if (idEdicion === id) {
    limpiarFormulario();
  }

  guardarDatos();
  mostrarEjercicios();
  mostrarMensaje("Ejercicio eliminado correctamente.", "exito");
}

// Restablecer el formulario

function limpiarFormulario() {
  formulario.reset();
  idEdicion = null;
  campoId.readOnly = false;
  btnGuardar.textContent = "Registrar ejercicio";
}

// Cancelar el registro o la edición

document.getElementById("btnCancelar").addEventListener("click", function () {
  limpiarFormulario();
});

// Cargar los ejercicios al iniciar la página

mostrarEjercicios();
