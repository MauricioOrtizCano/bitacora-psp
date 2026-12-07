// Datos reales de los ejercicios del módulo (libro de Excel de las entregas 1 y 2).
// Permiten poblar el portal con un clic para revisar los indicadores y los gráficos.

const DatosHistoricos = (() => {
  const ejercicios = [
    { id: "E1", nombre: "Tabla de 4×5", descripcion: "Tabla HTML con datos de estudiantes", responsable: "David Acosta" },
    { id: "E2", nombre: "Mayor de dos números", descripcion: "Comparar dos números con validación de campos vacíos", responsable: "Cristian Ortiz" },
    { id: "E3", nombre: "Formulario de registro", descripcion: "Formulario de usuario con guardado en el navegador", responsable: "David Acosta" },
    { id: "E5", nombre: "Login con validación", descripcion: "Inicio de sesión con validación de correo y contraseña", responsable: "Cristian Ortiz" }
  ];

  // [ejercicioId, fase, fecha, inicio, fin, planeado, interrupción, descripción interrupción, LOC planeadas, LOC reales]
  const filas = [
    ["E1", "Análisis", "2026-11-10", "16:30", "16:40", 15, 0, "", null, null],
    ["E1", "Diseño", "2026-11-10", "16:40", "17:00", 30, 0, "", null, null],
    ["E1", "Implementación", "2026-11-10", "17:00", "17:40", 50, 0, "", 70, 68],
    ["E2", "Análisis", "2026-11-09", "20:47", "20:52", 5, 0, "", null, null],
    ["E2", "Diseño", "2026-11-09", "20:52", "20:56", 5, 0, "", null, null],
    ["E2", "Implementación", "2026-11-09", "20:56", "22:18", 30, 48, "Preparar la comida y sacar a la perrita", 30, 32],
    ["E3", "Análisis", "2026-11-10", "17:50", "18:00", 10, 0, "", null, null],
    ["E3", "Diseño", "2026-11-10", "18:00", "18:25", 25, 0, "", null, null],
    ["E3", "Implementación", "2026-11-10", "18:25", "19:45", 80, 0, "", 100, 117],
    ["E5", "Análisis", "2026-11-09", "22:54", "23:04", 10, 0, "", null, null],
    ["E5", "Diseño", "2026-11-09", "23:04", "23:15", 10, 0, "", null, null],
    ["E5", "Implementación", "2026-11-09", "23:15", "23:55", 30, 6, "Pausa personal", 200, 168]
  ];

  const tiempos = filas.map(([ejercicioId, fase, fecha, horaInicio, horaFin, tiempoPlaneado, tiempoInterrupcion, descripcionInterrupcion, locPlaneadas, locReales]) => ({
    ejercicioId,
    fase,
    descripcion: `${fase} del ejercicio ${ejercicioId}`,
    fecha,
    horaInicio,
    horaFin,
    tiempoPlaneado,
    tiempoInterrupcion,
    descripcionInterrupcion,
    locPlaneadas,
    locReales
  }));

  const defectos = [
    { ejercicioId: "E2", fecha: "2026-11-09", tipo: "100", faseIntroducida: "Implementación", faseEliminada: "Implementación", tiempoCorreccion: 10, descripcion: "Script con type=\"module\" bloqueado por CORS al abrir el archivo con file://." },
    { ejercicioId: "E2", fecha: "2026-11-09", tipo: "100", faseIntroducida: "Implementación", faseEliminada: "Implementación", tiempoCorreccion: 5, descripcion: "El navegador cargaba la versión anterior en caché." },
    { ejercicioId: "E2", fecha: "2026-11-09", tipo: "070", faseIntroducida: "Implementación", faseEliminada: "Implementación", tiempoCorreccion: 5, descripcion: "Se comparaban los valores como texto en vez de números." },
    { ejercicioId: "E2", fecha: "2026-11-09", tipo: "020", faseIntroducida: "Implementación", faseEliminada: "Implementación", tiempoCorreccion: 1, descripcion: "Faltaba la tilde en \"números\"." },
    { ejercicioId: "E5", fecha: "2026-11-09", tipo: "050", faseIntroducida: "Diseño", faseEliminada: "Diseño", tiempoCorreccion: 6, descripcion: "Fue necesario ajustar el div contenedor para centrarlo." },
    { ejercicioId: "E1", fecha: "2026-11-10", tipo: "080", faseIntroducida: "Análisis", faseEliminada: "Implementación", tiempoCorreccion: 10, descripcion: "Error en la cantidad de filas de la tabla." },
    { ejercicioId: "E3", fecha: "2026-11-10", tipo: "080", faseIntroducida: "Análisis", faseEliminada: "Implementación", tiempoCorreccion: 15, descripcion: "El botón GUARDAR no respondía correctamente." }
  ];

  // Carga los datos sin duplicar: omite ejercicios que ya existan con el mismo id.
  const cargar = () => {
    const existentes = Almacen.leer("ejercicios").map((e) => e.id);
    const nuevos = ejercicios.filter((e) => !existentes.includes(e.id));
    if (nuevos.length === 0) {
      return 0;
    }
    const ids = nuevos.map((e) => e.id);
    Almacen.guardar("ejercicios", [...Almacen.leer("ejercicios"), ...nuevos]);
    tiempos.filter((t) => ids.includes(t.ejercicioId)).forEach((t) => Almacen.agregar("tiempos", t));
    defectos.filter((d) => ids.includes(d.ejercicioId)).forEach((d) => Almacen.agregar("defectos", d));
    return nuevos.length;
  };

  return { cargar };
})();
