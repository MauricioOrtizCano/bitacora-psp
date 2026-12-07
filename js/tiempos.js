// Página de registro de tiempos (RF-03, RF-04 y RF-05).

(() => {
  const formulario = document.getElementById("formulario-tiempo");
  const selectEjercicio = document.getElementById("ejercicioId");
  const selectFiltro = document.getElementById("filtro-ejercicio");
  const cuerpoTabla = document.getElementById("cuerpo-actividades");
  const campoLocPlaneadas = document.getElementById("locPlaneadas");
  const campoLocReales = document.getElementById("locReales");

  const CAMPOS = [
    "ejercicioId", "fase", "descripcion", "fecha", "horaInicio", "horaFin",
    "tiempoPlaneado", "tiempoInterrupcion", "descripcionInterrupcion", "locPlaneadas", "locReales"
  ];

  const valor = (id) => document.getElementById(id).value.trim();

  const faseSeleccionada = () => {
    const opcion = formulario.querySelector('input[name="fase"]:checked');
    return opcion ? opcion.value : "";
  };

  const esEntero = (texto) => /^\d+$/.test(texto);

  // Lee el formulario y lo convierte en un RegistroTiempo.
  const leerFormulario = () => {
    const esImplementacion = faseSeleccionada() === "Implementación";
    return {
      ejercicioId: valor("ejercicioId"),
      fase: faseSeleccionada(),
      descripcion: valor("descripcion"),
      fecha: valor("fecha"),
      horaInicio: valor("horaInicio"),
      horaFin: valor("horaFin"),
      tiempoPlaneado: valor("tiempoPlaneado") === "" ? null : Number(valor("tiempoPlaneado")),
      tiempoInterrupcion: valor("tiempoInterrupcion") === "" ? 0 : Number(valor("tiempoInterrupcion")),
      descripcionInterrupcion: valor("descripcionInterrupcion"),
      locPlaneadas: esImplementacion && valor("locPlaneadas") !== "" ? Number(valor("locPlaneadas")) : null,
      locReales: esImplementacion && valor("locReales") !== "" ? Number(valor("locReales")) : null
    };
  };

  // Reglas de validación del RF-03. Devuelve { campo: mensaje }.
  const validar = (registro) => {
    const errores = {};
    if (!registro.ejercicioId) errores.ejercicioId = "Seleccione un ejercicio.";
    if (!registro.fase) errores.fase = "Seleccione una fase.";
    if (!registro.descripcion) errores.descripcion = "Describa la actividad.";
    if (!registro.fecha) errores.fecha = "Indique la fecha.";
    if (!registro.horaInicio) errores.horaInicio = "Indique la hora de inicio.";
    if (!registro.horaFin) errores.horaFin = "Indique la hora de fin.";

    if (registro.horaInicio && registro.horaFin &&
        Calculos.duracion(registro.horaInicio, registro.horaFin) <= 0) {
      errores.horaFin = "La hora de fin debe ser posterior a la de inicio.";
    }

    const textoPlaneado = valor("tiempoPlaneado");
    if (textoPlaneado !== "" && !esEntero(textoPlaneado)) {
      errores.tiempoPlaneado = "Use un número entero mayor o igual a 0.";
    }

    const textoInterrupcion = valor("tiempoInterrupcion");
    if (textoInterrupcion !== "" && !esEntero(textoInterrupcion)) {
      errores.tiempoInterrupcion = "Use un número entero mayor o igual a 0.";
    } else if (!errores.horaFin && registro.horaInicio && registro.horaFin &&
        registro.tiempoInterrupcion >= Calculos.duracion(registro.horaInicio, registro.horaFin)) {
      errores.tiempoInterrupcion = "La interrupción debe ser menor que la duración de la actividad.";
    }

    if (registro.tiempoInterrupcion > 0 && !registro.descripcionInterrupcion) {
      errores.descripcionInterrupcion = "Describa la interrupción.";
    }

    ["locPlaneadas", "locReales"].forEach((campo) => {
      const texto = valor(campo);
      if (registro.fase === "Implementación" && texto !== "" && !esEntero(texto)) {
        errores[campo] = "Use un número entero mayor o igual a 0.";
      }
    });
    return errores;
  };

  const mostrarErrores = (errores) => {
    CAMPOS.forEach((campo) => Comun.marcarError(campo, errores[campo]));
  };

  // RF-04: valores calculados mientras el usuario escribe.
  const actualizarCalculos = () => {
    const registro = leerFormulario();
    const salida = {
      real: "—",
      desfase: "—",
      error: "—",
      clasificacion: "—"
    };
    if (registro.horaInicio && registro.horaFin &&
        Calculos.duracion(registro.horaInicio, registro.horaFin) > 0) {
      const evaluado = Calculos.evaluarRegistro(registro);
      salida.real = Comun.minutos(evaluado.tiempoReal);
      salida.desfase = evaluado.desfase === null ? "—" : Comun.conSigno(evaluado.desfase, " min");
      salida.error = Comun.porcentaje(evaluado.porcentajeError);
      salida.clasificacion = Comun.etiquetaClasificacion(evaluado.clasificacion);
    }
    document.getElementById("vivo-real").textContent = salida.real;
    document.getElementById("vivo-desfase").textContent = salida.desfase;
    document.getElementById("vivo-error").textContent = salida.error;
    document.getElementById("vivo-clasificacion").innerHTML = salida.clasificacion;
  };

  // Las LOC solo se habilitan en la fase de implementación.
  const actualizarCamposLoc = () => {
    const habilitar = faseSeleccionada() === "Implementación";
    [campoLocPlaneadas, campoLocReales].forEach((campo) => {
      campo.disabled = !habilitar;
      if (!habilitar) {
        campo.value = "";
      }
    });
  };

  // RF-05: tabla filtrable con las fallas resaltadas.
  const pintarTabla = () => {
    const ejercicios = Almacen.leer("ejercicios");
    const filtro = selectFiltro.value;
    const registros = Almacen.leer("tiempos")
      .filter((r) => !filtro || r.ejercicioId === filtro)
      .map(Calculos.evaluarRegistro)
      .sort((a, b) => (a.fecha + a.horaInicio).localeCompare(b.fecha + b.horaInicio));

    if (registros.length === 0) {
      cuerpoTabla.innerHTML = '<tr><td colspan="10" class="estado-vacio">No hay actividades registradas.</td></tr>';
      return;
    }

    cuerpoTabla.innerHTML = registros.map((r) => {
      const ejercicio = ejercicios.find((e) => e.id === r.ejercicioId);
      const nombre = ejercicio ? `${r.ejercicioId} · ${ejercicio.nombre}` : r.ejercicioId;
      const claseFila = r.clasificacion === "Falla" ? ' class="fila-falla"' : "";
      return `<tr${claseFila}>
        <td>${Comun.escapar(nombre)}</td>
        <td>${Comun.escapar(r.fase)}</td>
        <td>${Comun.fecha(r.fecha)}</td>
        <td class="numero">${Comun.minutos(r.tiempoPlaneado)}</td>
        <td class="numero">${Comun.minutos(r.tiempoReal)}</td>
        <td class="numero">${r.desfase === null ? "—" : Comun.conSigno(r.desfase, " min")}</td>
        <td class="numero">${Comun.porcentaje(r.porcentajeError)}</td>
        <td>${Comun.etiquetaClasificacion(r.clasificacion)}</td>
        <td class="numero">${Comun.numero(r.locReales)}</td>
        <td><button type="button" class="boton boton-peligro" data-id="${Comun.escapar(r.id)}">Eliminar</button></td>
      </tr>`;
    }).join("");
  };

  const cargarEjercicios = () => {
    const ejercicios = Almacen.leer("ejercicios");
    Comun.llenarEjercicios(selectEjercicio, ejercicios, "Seleccione…");
    const filtroActual = selectFiltro.value;
    Comun.llenarEjercicios(selectFiltro, ejercicios, "Todos los ejercicios");
    selectFiltro.value = filtroActual;
    document.getElementById("aviso-sin-ejercicios").hidden = ejercicios.length > 0;
  };

  formulario.addEventListener("input", actualizarCalculos);
  formulario.addEventListener("change", (evento) => {
    if (evento.target.name === "fase") {
      actualizarCamposLoc();
    }
    actualizarCalculos();
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const registro = leerFormulario();
    const errores = validar(registro);
    mostrarErrores(errores);
    if (Object.keys(errores).length > 0) {
      const primero = CAMPOS.find((campo) => errores[campo]);
      const elemento = primero === "fase"
        ? formulario.querySelector('input[name="fase"]')
        : document.getElementById(primero);
      elemento.focus();
      return;
    }
    if (Almacen.agregar("tiempos", registro)) {
      Comun.notificar("Actividad guardada.");
      formulario.reset();
    } else {
      Comun.notificar("No se pudo guardar la actividad.", "error");
    }
  });

  // El reset del navegador ocurre después del evento; se espera un ciclo para recalcular.
  formulario.addEventListener("reset", () => {
    setTimeout(() => {
      mostrarErrores({});
      actualizarCamposLoc();
      actualizarCalculos();
      pintarTabla();
    });
  });

  selectFiltro.addEventListener("change", pintarTabla);

  cuerpoTabla.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-id]");
    if (!boton) {
      return;
    }
    if (confirm("¿Eliminar esta actividad? Esta acción no se puede deshacer.")) {
      Almacen.eliminar("tiempos", boton.dataset.id);
      Comun.notificar("Actividad eliminada.");
      pintarTabla();
    }
  });

  cargarEjercicios();
  actualizarCamposLoc();
  pintarTabla();
})();
