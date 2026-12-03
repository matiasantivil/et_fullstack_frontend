/*
 * Usuarios de ejemplo (fuente de datos simulada).
 * Las contraseñas en texto plano solo sirven para esta etapa sin backend;
 * en la entrega con Spring Boot se reemplazan por contraseñas cifradas.
 */
const TIPOS_USUARIO = ["Administrador", "Vendedor", "Cliente"];

const USUARIOS_INICIALES = [
    { run: "190110222", nombre: "Ana", apellidos: "Rojas Pérez", correo: "admin@duoc.cl", password: "admin123",
      fechaNacimiento: "1998-04-12", tipo: "Administrador", region: "1000", comuna: "1009", direccion: "Av. Vicuña Mackenna 4917" },
    { run: "123456785", nombre: "Bruno", apellidos: "Soto Díaz", correo: "vendedor@duoc.cl", password: "vende123",
      fechaNacimiento: "", tipo: "Vendedor", region: "6000", comuna: "6001", direccion: "Calle Prat 120" },
    { run: "111111111", nombre: "Carla", apellidos: "Muñoz Vera", correo: "cliente@gmail.com", password: "cliente1",
      fechaNacimiento: "2002-10-30", tipo: "Cliente", region: "9000", comuna: "9001", direccion: "Los Carrera 555" },
];
