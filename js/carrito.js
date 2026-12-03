/*
 * carrito.js
 * Lógica del carrito de compras guardado en localStorage.
 *
 * Reglas de negocio del carrito:
 *  1. Solo se agregan productos con stock disponible (stock > 0).
 *  2. La cantidad de un producto va de 1 hasta su stock, con un tope de 10 unidades por compra.
 *  3. Si se agrega un producto que ya está en el carrito, se suma 1 a su cantidad (no se duplica la línea).
 *  4. El subtotal de cada línea es precio × cantidad, y el total es la suma de los subtotales.
 *  5. Los productos gratuitos (precio 0) se limitan a 1 unidad por cliente.
 *  6. El carrito persiste entre páginas y recargas gracias a localStorage.
 */

const MAXIMO_POR_PRODUCTO = 10;

function obtenerCarrito() {
    return leerStorage(CLAVES.carrito, []);
}

function guardarCarrito(carrito) {
    guardarStorage(CLAVES.carrito, carrito);
    actualizarContadorCarrito();
}

function topePara(producto) {
    if (Number(producto.precio) === 0) return 1;
    return Math.min(producto.stock, MAXIMO_POR_PRODUCTO);
}

/* Devuelve { ok, mensaje } para mostrar retroalimentación al usuario. */
function agregarAlCarrito(codigo, cantidad = 1) {
    const producto = buscarProducto(codigo);
    if (!producto) return { ok: false, mensaje: "El producto no existe." };
    if (producto.stock <= 0) return { ok: false, mensaje: `${producto.nombre} está agotado.` };

    const carrito = obtenerCarrito();
    const linea = carrito.find((item) => item.codigo === codigo);
    const actual = linea ? linea.cantidad : 0;
    const tope = topePara(producto);

    if (actual + cantidad > tope) {
        return { ok: false, mensaje: `Puedes llevar como máximo ${tope} unidad(es) de ${producto.nombre}.` };
    }

    if (linea) {
        linea.cantidad += cantidad;
    } else {
        carrito.push({ codigo, cantidad });
    }
    guardarCarrito(carrito);
    return { ok: true, mensaje: `${producto.nombre} se agregó al carrito.` };
}

function cambiarCantidad(codigo, cantidad) {
    const producto = buscarProducto(codigo);
    const carrito = obtenerCarrito();
    const linea = carrito.find((item) => item.codigo === codigo);
    if (!producto || !linea) return;
    linea.cantidad = Math.max(1, Math.min(cantidad, topePara(producto)));
    guardarCarrito(carrito);
}

function quitarDelCarrito(codigo) {
    guardarCarrito(obtenerCarrito().filter((item) => item.codigo !== codigo));
}

function vaciarCarrito() {
    guardarCarrito([]);
}

/* Une las líneas del carrito con los datos del producto. */
function detalleCarrito() {
    return obtenerCarrito()
        .map((item) => {
            const producto = buscarProducto(item.codigo);
            return producto ? { ...producto, cantidad: item.cantidad, subtotal: producto.precio * item.cantidad } : null;
        })
        .filter(Boolean);
}

function totalCarrito() {
    return detalleCarrito().reduce((total, linea) => total + linea.subtotal, 0);
}

/* Aviso flotante breve. */
function mostrarAviso(mensaje, tipo = "ok") {
    let aviso = document.getElementById("aviso");
    if (!aviso) {
        aviso = document.createElement("div");
        aviso.id = "aviso";
        aviso.setAttribute("role", "status");
        aviso.setAttribute("aria-live", "polite");
        document.body.appendChild(aviso);
    }
    aviso.textContent = mensaje;
    aviso.className = `aviso aviso-${tipo} visible`;
    clearTimeout(aviso._timer);
    aviso._timer = setTimeout(() => aviso.classList.remove("visible"), 2800);
}
