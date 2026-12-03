/*
 * app.js
 * Funciones compartidas por todas las páginas: persistencia en
 * localStorage, formato de precios, sesión y contador del carrito.
 */

const CLAVES = {
    productos: "pz_productos",
    usuarios: "pz_usuarios",
    carrito: "pz_carrito",
    sesion: "pz_sesion",
    mensajes: "pz_mensajes",
    ordenes: "pz_ordenes",
};

function leerStorage(clave, porDefecto) {
    try {
        const dato = localStorage.getItem(clave);
        return dato ? JSON.parse(dato) : porDefecto;
    } catch {
        return porDefecto;
    }
}

function guardarStorage(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
}

/* ---------- Productos y usuarios ---------- */

function obtenerProductos() {
    return leerStorage(CLAVES.productos, PRODUCTOS_INICIALES);
}

function guardarProductos(lista) {
    guardarStorage(CLAVES.productos, lista);
}

function buscarProducto(codigo) {
    return obtenerProductos().find((p) => p.codigo === codigo);
}

function obtenerUsuarios() {
    return typeof USUARIOS_INICIALES === "undefined" ? [] : leerStorage(CLAVES.usuarios, USUARIOS_INICIALES);
}

function guardarUsuarios(lista) {
    guardarStorage(CLAVES.usuarios, lista);
}

function obtenerOrdenes() {
    return typeof ORDENES_INICIALES === "undefined"
        ? leerStorage(CLAVES.ordenes, [])
        : leerStorage(CLAVES.ordenes, ORDENES_INICIALES);
}

function guardarOrdenes(lista) {
    guardarStorage(CLAVES.ordenes, lista);
}

/* ---------- Formato ---------- */

function formatearPrecio(valor) {
    if (Number(valor) === 0) return "GRATIS";
    return Number(valor).toLocaleString("es-CL", { style: "currency", currency: "CLP" });
}

/* Escapa texto antes de insertarlo como HTML. */
function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}

/* ---------- Sesión ---------- */

function obtenerSesion() {
    return leerStorage(CLAVES.sesion, null);
}

function cerrarSesion() {
    localStorage.removeItem(CLAVES.sesion);
}

/* ---------- Contador del carrito en el encabezado ---------- */

function actualizarContadorCarrito() {
    const carrito = leerStorage(CLAVES.carrito, []);
    const cantidad = carrito.reduce((total, item) => total + item.cantidad, 0);
    document.querySelectorAll("[data-contador-carrito]").forEach((el) => {
        el.textContent = cantidad;
    });
}

/* Muestra el nombre del usuario conectado en el menú. */
function pintarSesionEnMenu() {
    const sesion = obtenerSesion();
    const zona = document.querySelector("[data-zona-sesion]");
    if (!zona || !sesion) return;
    const enlaceAdmin = sesion.tipo !== "Cliente"
        ? `<a href="${zona.dataset.raiz || ""}admin/index.html">Panel</a>` : "";
    zona.innerHTML = `
        <span class="saludo">Hola, ${escaparHTML(sesion.nombre)}</span>
        ${enlaceAdmin}
        <button type="button" class="enlace-boton" id="btn-cerrar-sesion">Cerrar sesión</button>`;
    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
        cerrarSesion();
        location.reload();
    });
}

/* Menú desplegable en pantallas pequeñas. */
function activarMenuMovil() {
    const boton = document.querySelector(".menu-toggle");
    const menu = document.getElementById("menu-principal");
    if (!boton || !menu) return;
    boton.addEventListener("click", () => {
        const abierto = menu.classList.toggle("abierto");
        boton.setAttribute("aria-expanded", String(abierto));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    actualizarContadorCarrito();
    pintarSesionEnMenu();
    activarMenuMovil();
});
