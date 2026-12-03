/* Punto de entrada de Karma: carga todas las pruebas de src/ y todos los módulos (para medir cobertura). */
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const pruebas = require.context("../src", true, /\.spec\.jsx?$/);
pruebas.keys().forEach(pruebas);

const fuentes = require.context("../src", true, /^(?!.*(\.spec\.|main\.jsx)).*\.jsx?$/);
fuentes.keys().forEach(fuentes);
