# Bitácora PSP

Portal web para registrar el proceso personal de software (PSP): tiempos por fase, interrupciones, defectos e indicadores.
Proyecto del módulo Proceso de Software Personal — Politécnico Grancolombiano.

**Integrantes:** Cristian Mauricio Ortiz Cano y Oscar David Acosta Rodríguez.

## Cómo usarlo

Abrir `index.html` en Chrome o Edge. No necesita servidor ni internet. Los datos se guardan en el navegador.
En el inicio, el botón **Cargar datos históricos** llena el portal con los cuatro ejercicios del módulo.

## Estructura

| Archivo | Contenido | Responsable |
|---|---|---|
| `index.html`, `js/inicio.js` | Indicadores, gráficos y resumen (RF-08 a RF-10) | Cristian |
| `tiempos.html`, `js/tiempos.js` | Registro de tiempos (RF-03 a RF-05) | Cristian |
| `ejercicios.html`, `js/ejercicios.js` | Gestión de ejercicios (RF-01, RF-02) | David |
| `defectos.html`, `js/defectos.js` | Registro de defectos (RF-06, RF-07) | David |
| `css/styles.css` | Estilos generales y diseño adaptativo | Cristian |
| `js/almacen.js` | Almacenamiento compartido (RF-11) | Cristian |
| `js/dominio.js` | Modelo de dominio: fases y tipos de defecto | Cristian |
| `js/calculos.js` | Cálculos del PSP | Cristian |
| `js/comun.js` | Utilidades de interfaz | Cristian |
| `js/datos-historicos.js` | Datos reales de los ejercicios | Cristian |
| `lib/chart.umd.js` | Chart.js 4.4.1 (licencia MIT) | Librería externa |

## Reglas para trabajar juntos

1. Cada quien edita **solo sus archivos**. Los compartidos (`almacen.js`, `dominio.js`, `comun.js`, `styles.css`) se cambian avisando primero.
2. Los datos se leen y guardan **solo con `Almacen`**, usando los nombres de campo de `js/dominio.js`.
3. Scripts clásicos (sin `type="module"`), cargados en este orden: `almacen.js`, `dominio.js`, `calculos.js` (si se usa), `comun.js` y el script de la página.
4. Estándar de codificación: dos espacios, camelCase, `const`/`let`, comentarios en español.
5. Registrar en el Excel los tiempos y defectos reales de cada tarea.
