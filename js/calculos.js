// Cálculos del PSP (RF-04 y RF-08). Funciones puras: no tocan la página ni el almacenamiento.
// Reglas (sección 7.2 del documento):
//   tiempo real = (hora fin - hora inicio) - interrupción
//   desfase     = tiempo real - tiempo planeado
//   % error     = desfase / tiempo planeado      (solo si hay tiempo planeado)
//   falla       = |% error| > 20 %
//   rendimiento = LOC reales * 60 / tiempo real

const Calculos = (() => {
  const UMBRAL_FALLA = 0.2;

  const aMinutos = (hora) => {
    const [horas, minutos] = String(hora).split(":").map(Number);
    return horas * 60 + minutos;
  };

  const duracion = (horaInicio, horaFin) => aMinutos(horaFin) - aMinutos(horaInicio);

  const numero = (valor) => (Number.isFinite(Number(valor)) ? Number(valor) : 0);

  const tiempoReal = (registro) =>
    duracion(registro.horaInicio, registro.horaFin) - numero(registro.tiempoInterrupcion);

  const clasificar = (porcentajeError) => {
    if (porcentajeError === null) {
      return null;
    }
    return Math.abs(porcentajeError) <= UMBRAL_FALLA ? "Aceptable" : "Falla";
  };

  // Agrega a un registro de tiempo sus valores derivados.
  const evaluarRegistro = (registro) => {
    const real = tiempoReal(registro);
    const planeado = numero(registro.tiempoPlaneado);
    const desfase = planeado > 0 ? real - planeado : null;
    const porcentajeError = planeado > 0 ? desfase / planeado : null;
    return { ...registro, tiempoReal: real, desfase, porcentajeError, clasificacion: clasificar(porcentajeError) };
  };

  // Resume un grupo de registros. El desfase y el % de error solo
  // consideran las fases que tienen tiempo planeado.
  const resumir = (registros) => {
    const evaluados = registros.map(evaluarRegistro);
    const planeado = evaluados.reduce((suma, r) => suma + numero(r.tiempoPlaneado), 0);
    const real = evaluados.reduce((suma, r) => suma + r.tiempoReal, 0);
    const interrupcion = evaluados.reduce((suma, r) => suma + numero(r.tiempoInterrupcion), 0);
    const conPlan = evaluados.filter((r) => r.desfase !== null);
    const desfase = conPlan.length ? conPlan.reduce((suma, r) => suma + r.desfase, 0) : null;
    const porcentajeError = desfase !== null && planeado > 0 ? desfase / planeado : null;
    const loc = evaluados.reduce((suma, r) => suma + numero(r.locReales), 0);
    const rendimiento = real > 0 && loc > 0 ? (loc * 60) / real : null;
    return {
      planeado,
      real,
      interrupcion,
      desfase,
      porcentajeError,
      clasificacion: clasificar(porcentajeError),
      loc,
      rendimiento
    };
  };

  const densidadDefectos = (cantidad, loc) => (loc > 0 ? (cantidad / loc) * 1000 : null);

  const resumenPorEjercicio = (ejercicios, tiempos, defectos) =>
    ejercicios.map((ejercicio) => {
      const resumen = resumir(tiempos.filter((t) => t.ejercicioId === ejercicio.id));
      const cantidadDefectos = defectos.filter((d) => d.ejercicioId === ejercicio.id).length;
      return {
        ejercicio,
        ...resumen,
        defectos: cantidadDefectos,
        defectosKloc: densidadDefectos(cantidadDefectos, resumen.loc)
      };
    });

  const resumenPorFase = (tiempos) =>
    FASES.map((fase) => ({ fase, ...resumir(tiempos.filter((t) => t.fase === fase)) }));

  const defectosPorTipo = (defectos) =>
    TIPOS_DEFECTO.map((tipo) => ({
      tipo,
      cantidad: defectos.filter((d) => d.tipo === tipo.codigo).length
    })).filter((item) => item.cantidad > 0);

  return {
    aMinutos,
    duracion,
    tiempoReal,
    clasificar,
    evaluarRegistro,
    resumir,
    densidadDefectos,
    resumenPorEjercicio,
    resumenPorFase,
    defectosPorTipo
  };
})();
