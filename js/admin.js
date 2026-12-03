/*
 * admin.js
 * Protege las vistas del administrador según el rol de la sesión:
 *  - Administrador: acceso total.
 *  - Vendedor: solo ve el listado de productos, su detalle y las órdenes (sin crear, editar ni eliminar).
 *  - Cliente o sin sesión: vuelve al inicio de sesión de la tienda.
 */

const sesionAdmin = obtenerSesion();
const esAdministrador = sesionAdmin?.tipo === "Administrador";

(function protegerPanel() {
    if (!sesionAdmin || sesionAdmin.tipo === "Cliente") {
        location.replace("../login.html");
        return;
    }
    if (!esAdministrador && document.body.hasAttribute("data-solo-admin")) {
        location.replace("productos.html");
    }
})();

/* Las rutas de imágenes del arreglo son relativas a la raíz de la tienda. */
function rutaImagen(ruta) {
    return /^(data:|https?:|\/)/.test(ruta) ? ruta : `../${ruta}`;
}

document.addEventListener("DOMContentLoaded", () => {
    if (!sesionAdmin) return;
    document.getElementById("usuario-conectado").textContent = `${sesionAdmin.nombre} · ${sesionAdmin.tipo}`;
    if (!esAdministrador) {
        document.querySelectorAll("[data-solo-admin]").forEach((el) => el.remove());
    }
    document.getElementById("btn-salir").addEventListener("click", () => {
        cerrarSesion();
        location.href = "../login.html";
    });
});
