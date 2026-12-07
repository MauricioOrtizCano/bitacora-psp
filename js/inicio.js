// Página de inicio: indicadores, gráficos y resumen por ejercicio (RF-08, RF-09 y RF-10).

(() => {
  const COLOR_PLANEADO = "#1f4e78";
  const COLOR_REAL = "#2e7d5b";
  const COLORES_TIPO = [
    "#1f4e78", "#2e7d5b", "#c0841a", "#8e3b8e", "#b42318",
    "#3a8fb7", "#6b8e23", "#d0627a", "#5b6675", "#a0522d"
  ];

  const graficos = {};

  const pintarIndicadores = (tiempos, defectos) => {
    const total = Calculos.resumir(tiempos);
    document.getElementById("total-planeado").textContent = Comun.minutos(total.planeado);
    document.getElementById("total-real").textContent = Comun.minutos(total.real);
    document.getElementById("total-error").textContent = Comun.porcentaje(total.porcentajeError);
    document.getElementById("total-rendimiento").textContent = Comun.numero(total.rendimiento, " LOC/h");
    document.getElementById("total-defectos").textContent = defectos.length;
  };

  const pintarResumen = (ejercicios, tiempos, defectos) => {
    const cuerpo = document.getElementById("cuerpo-resumen");
    const filas = Calculos.resumenPorEjercicio(ejercicios, tiempos, defectos);
    if (filas.length === 0) {
      cuerpo.innerHTML = '<tr><td colspan="11" class="estado-vacio">No hay ejercicios registrados.</td></tr>';
      return;
    }
    cuerpo.innerHTML = filas.map((f) => `<tr${f.clasificacion === "Falla" ? ' class="fila-falla"' : ""}>
      <td>${Comun.escapar(f.ejercicio.id)} · ${Comun.escapar(f.ejercicio.nombre)}</td>
      <td>${Comun.escapar(f.ejercicio.responsable)}</td>
      <td class="numero">${Comun.minutos(f.planeado)}</td>
      <td class="numero">${Comun.minutos(f.real)}</td>
      <td class="numero">${f.desfase === null ? "—" : Comun.conSigno(f.desfase, " min")}</td>
      <td class="numero">${Comun.porcentaje(f.porcentajeError)}</td>
      <td>${Comun.etiquetaClasificacion(f.clasificacion)}</td>
      <td class="numero">${Comun.numero(f.loc)}</td>
      <td class="numero">${Comun.numero(f.rendimiento)}</td>
      <td class="numero">${f.defectos}</td>
      <td class="numero">${Comun.numero(f.defectosKloc)}</td>
    </tr>`).join("");
  };

  // Destruye el gráfico anterior antes de dibujar uno nuevo en el mismo lienzo.
  const dibujar = (id, configuracion) => {
    if (graficos[id]) {
      graficos[id].destroy();
    }
    graficos[id] = new Chart(document.getElementById(id), configuracion);
  };

  const pintarGraficoFases = (tiempos) => {
    const porFase = Calculos.resumenPorFase(tiempos);
    dibujar("grafico-fases", {
      type: "bar",
      data: {
        labels: porFase.map((f) => f.fase),
        datasets: [
          { label: "Planeado (min)", data: porFase.map((f) => f.planeado), backgroundColor: COLOR_PLANEADO },
          { label: "Real (min)", data: porFase.map((f) => f.real), backgroundColor: COLOR_REAL }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, title: { display: true, text: "Minutos" } } },
        plugins: { legend: { position: "bottom" } }
      }
    });
  };

  const pintarGraficoDefectos = (defectos) => {
    const porTipo = Calculos.defectosPorTipo(defectos);
    const sinDefectos = porTipo.length === 0;
    document.getElementById("grafico-defectos").hidden = sinDefectos;
    document.getElementById("sin-defectos").hidden = !sinDefectos;
    if (sinDefectos) {
      return;
    }
    dibujar("grafico-defectos", {
      type: "pie",
      data: {
        labels: porTipo.map((item) => `${item.tipo.codigo} ${item.tipo.nombre}`),
        datasets: [{
          data: porTipo.map((item) => item.cantidad),
          backgroundColor: porTipo.map((item) => COLORES_TIPO[TIPOS_DEFECTO.indexOf(item.tipo)])
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (contexto) => {
                const total = contexto.dataset.data.reduce((suma, valor) => suma + valor, 0);
                const porcentaje = Math.round((contexto.parsed / total) * 100);
                return ` ${contexto.label}: ${contexto.parsed} (${porcentaje} %)`;
              }
            }
          }
        }
      }
    });
  };

  const pintar = () => {
    const ejercicios = Almacen.leer("ejercicios");
    const tiempos = Almacen.leer("tiempos");
    const defectos = Almacen.leer("defectos");
    const vacio = !Almacen.hayDatos();

    document.getElementById("estado-vacio").hidden = !vacio;
    document.getElementById("panel").hidden = vacio;
    if (vacio) {
      return;
    }

    pintarIndicadores(tiempos, defectos);
    pintarResumen(ejercicios, tiempos, defectos);
    if (typeof Chart === "undefined") {
      Comun.notificar("No se pudo cargar la librería de gráficos.", "error");
      return;
    }
    pintarGraficoFases(tiempos);
    pintarGraficoDefectos(defectos);
  };

  document.getElementById("cargar-historicos").addEventListener("click", () => {
    const cantidad = DatosHistoricos.cargar();
    Comun.notificar(cantidad > 0 ? `Se cargaron ${cantidad} ejercicios históricos.` : "Los datos históricos ya estaban cargados.");
    pintar();
  });

  pintar();
})();
