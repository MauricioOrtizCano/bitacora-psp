// Página de defectos (RF-06 y RF-07). A cargo de David Acosta.
//
// Contrato con el resto del portal:
// - Leer y guardar SOLO con Almacen (js/almacen.js), colección "defectos".
// - Cada defecto: { id, ejercicioId, fecha, tipo, faseIntroducida, faseEliminada, tiempoCorreccion, descripcion }.
// - tipo es el código del catálogo TIPOS_DEFECTO como texto (ej. "080"); las fases salen de FASES (js/dominio.js).
// - Regla: ordenFase(faseEliminada) >= ordenFase(faseIntroducida) y tiempoCorreccion > 0.
// - Para llenar el select de ejercicios usar Comun.llenarEjercicios.
