/*
 * Arreglo de productos de la tienda (fuente de datos simulada).
 * Los cambios hechos desde el panel de administración se guardan en
 * localStorage y tienen prioridad sobre este arreglo (ver js/app.js).
 */
const CATEGORIAS = ["Acción", "Aventura", "Estrategia", "Deportes"];

const PRODUCTOS_INICIALES = [
    { codigo: "PZ-001", nombre: "Galaxia Rota", categoria: "Acción", precio: 29990, stock: 15, stockCritico: 5,
      imagen: "img/productos/pz-001.svg",
      descripcion: "Shooter espacial cooperativo para hasta 4 jugadores. Defiende la última estación orbital en campañas que cambian en cada partida." },
    { codigo: "PZ-002", nombre: "Reino de Ceniza", categoria: "Aventura", precio: 34990, stock: 8, stockCritico: 3,
      imagen: "img/productos/pz-002.svg",
      descripcion: "Aventura de mundo abierto con más de 60 horas de historia, combates tácticos y un reino que reacciona a tus decisiones." },
    { codigo: "PZ-003", nombre: "Imperio de Hierro", categoria: "Estrategia", precio: 24990, stock: 20, stockCritico: 5,
      imagen: "img/productos/pz-003.svg",
      descripcion: "Estrategia por turnos: administra recursos, negocia alianzas y conquista un continente en partidas de una tarde." },
    { codigo: "PZ-004", nombre: "Fútbol Total 26", categoria: "Deportes", precio: 39990, stock: 4, stockCritico: 5,
      imagen: "img/productos/pz-004.svg",
      descripcion: "Simulador de fútbol con ligas sudamericanas, modo carrera y partidos en línea de 11 contra 11." },
    { codigo: "PZ-005", nombre: "Sombras del Bosque", categoria: "Aventura", precio: 19990, stock: 12, stockCritico: 4,
      imagen: "img/productos/pz-005.svg",
      descripcion: "Aventura narrativa de misterio ambientada en el sur de Chile. Resuelve acertijos y descubre qué ocultan los árboles." },
    { codigo: "PZ-006", nombre: "Circuito Turbo", categoria: "Deportes", precio: 14990, stock: 0, stockCritico: 2,
      imagen: "img/productos/pz-006.svg",
      descripcion: "Carreras arcade con 30 pistas, pantalla dividida local y editor de circuitos." },
    { codigo: "PZ-007", nombre: "Arena Libre", categoria: "Acción", precio: 0, stock: 999, stockCritico: 0,
      imagen: "img/productos/pz-007.svg",
      descripcion: "Juego de peleas por equipos gratuito. Descárgalo sin costo y únete a la temporada competitiva." },
    { codigo: "PZ-008", nombre: "Ciudad en Pausa", categoria: "Estrategia", precio: 17990, stock: 9, stockCritico: 3,
      imagen: "img/productos/pz-008.svg",
      descripcion: "Construye y gestiona una ciudad sostenible: transporte, energía y felicidad de los vecinos en equilibrio." },
];
