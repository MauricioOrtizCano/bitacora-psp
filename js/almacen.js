// Almacenamiento compartido del portal (RF-11).
// Guarda cada colección como una lista JSON en el localStorage del navegador.
// Todas las páginas usan estas funciones; nadie debe leer localStorage directamente.

const Almacen = (() => {
  const PREFIJO = "bitacoraPsp.";
  const COLECCIONES = ["ejercicios", "tiempos", "defectos"];

  const validarColeccion = (coleccion) => {
    if (!COLECCIONES.includes(coleccion)) {
      throw new Error(`Colección desconocida: ${coleccion}`);
    }
  };

  // Devuelve la lista guardada, o una lista vacía si no hay datos.
  const leer = (coleccion) => {
    validarColeccion(coleccion);
    try {
      const texto = localStorage.getItem(PREFIJO + coleccion);
      const lista = texto ? JSON.parse(texto) : [];
      return Array.isArray(lista) ? lista : [];
    } catch (error) {
      console.error("No se pudo leer el almacenamiento", error);
      return [];
    }
  };

  // Reemplaza la colección completa.
  const guardar = (coleccion, lista) => {
    validarColeccion(coleccion);
    try {
      localStorage.setItem(PREFIJO + coleccion, JSON.stringify(lista));
      return true;
    } catch (error) {
      console.error("No se pudo guardar en el almacenamiento", error);
      return false;
    }
  };

  // Identificador único para registros que no traen ID propio (tiempos y defectos).
  const generarId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Agrega un elemento; si no tiene id, se le asigna uno.
  const agregar = (coleccion, elemento) => {
    const nuevo = { ...elemento, id: elemento.id || generarId() };
    const lista = leer(coleccion);
    lista.push(nuevo);
    return guardar(coleccion, lista) ? nuevo : null;
  };

  // Reemplaza el elemento que tenga el mismo id.
  const actualizar = (coleccion, elemento) => {
    const lista = leer(coleccion).map((item) => (item.id === elemento.id ? elemento : item));
    return guardar(coleccion, lista);
  };

  const eliminar = (coleccion, id) => {
    const lista = leer(coleccion).filter((item) => item.id !== id);
    return guardar(coleccion, lista);
  };

  const buscarPorId = (coleccion, id) => leer(coleccion).find((item) => item.id === id) || null;

  const hayDatos = () => COLECCIONES.some((coleccion) => leer(coleccion).length > 0);

  return { leer, guardar, agregar, actualizar, eliminar, buscarPorId, hayDatos, generarId };
})();
