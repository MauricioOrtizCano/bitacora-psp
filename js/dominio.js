// Modelo de dominio del portal (Tabla 5 del documento).
// Define los catálogos y la forma de cada entidad que comparten todas las páginas.
//
// Ejercicio:      { id, nombre, descripcion, responsable }
//                 El id lo escribe el usuario (ej. "E1" o "EX-001") y no se repite.
// RegistroTiempo: { id, ejercicioId, fase, descripcion, fecha, horaInicio, horaFin,
//                   tiempoPlaneado, tiempoInterrupcion, descripcionInterrupcion,
//                   locPlaneadas, locReales }
//                 fecha "AAAA-MM-DD"; horas "HH:MM"; tiempos en minutos (números).
//                 Derivados (no se guardan): tiempoReal, desfase, porcentajeError, clasificacion.
// Defecto:        { id, ejercicioId, fecha, tipo, faseIntroducida, faseEliminada,
//                   tiempoCorreccion, descripcion }
//                 tipo es el código del catálogo como texto (ej. "080").

const FASES = ["Análisis", "Diseño", "Implementación"];

const TIPOS_DEFECTO = [
  { codigo: "010", nombre: "Documentación", descripcion: "Comentarios, mensajes" },
  { codigo: "020", nombre: "Sintaxis", descripcion: "Ortografía, puntuación, erratas, formato" },
  { codigo: "030", nombre: "Construcción, paquetes", descripcion: "Gestión de cambios, librerías, control de versiones" },
  { codigo: "040", nombre: "Asignación", descripcion: "Declaración, nombres duplicados, ámbito, límites" },
  { codigo: "050", nombre: "Interfaz", descripcion: "Llamadas y referencias, entradas y salidas, formatos de usuario" },
  { codigo: "060", nombre: "Chequeo", descripcion: "Mensajes de error, chequeos inadecuados" },
  { codigo: "070", nombre: "Datos", descripcion: "Estructura, contenido" },
  { codigo: "080", nombre: "Función", descripcion: "Lógica, bucles, recursión, cálculos" },
  { codigo: "090", nombre: "Sistema", descripcion: "Configuración, temporización, memoria" },
  { codigo: "100", nombre: "Entorno", descripcion: "Diseño, compilación, pruebas y soporte del sistema" }
];

// Posición de una fase en el proceso; sirve para validar que la eliminación
// de un defecto no ocurra antes de su introducción (RF-06).
const ordenFase = (fase) => FASES.indexOf(fase);

const nombreTipoDefecto = (codigo) => {
  const tipo = TIPOS_DEFECTO.find((item) => item.codigo === codigo);
  return tipo ? `${tipo.codigo} ${tipo.nombre}` : codigo;
};
