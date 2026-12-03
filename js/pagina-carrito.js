/*
 * pagina-carrito.js
 * Dibuja el carrito guardado en localStorage y permite modificarlo.
 */

function pintarCarrito() {
    const cuerpo = document.getElementById("cuerpo-carrito");
    const lineas = detalleCarrito();

    if (lineas.length === 0) {
        cuerpo.innerHTML = `<tr><td colspan="5">Tu carrito está vacío. <a href="productos.html">Ver productos</a></td></tr>`;
    } else {
        cuerpo.innerHTML = lineas.map((l) => `
            <tr>
                <td data-titulo="Producto">
                    <div class="producto-linea">
                        <img src="${escaparHTML(l.imagen)}" alt="">
                        <a href="producto.html?codigo=${encodeURIComponent(l.codigo)}">${escaparHTML(l.nombre)}</a>
                    </div>
                </td>
                <td data-titulo="Precio">${formatearPrecio(l.precio)}</td>
                <td data-titulo="Cantidad">
                    <div class="selector-cantidad">
                        <button type="button" data-restar="${l.codigo}" aria-label="Quitar una unidad de ${escaparHTML(l.nombre)}">−</button>
                        <span aria-live="polite">${l.cantidad}</span>
                        <button type="button" data-sumar="${l.codigo}" aria-label="Agregar una unidad de ${escaparHTML(l.nombre)}">+</button>
                    </div>
                </td>
                <td data-titulo="Subtotal">${formatearPrecio(l.subtotal)}</td>
                <td><button class="boton boton-peligro boton-chico" type="button" data-quitar="${l.codigo}">Eliminar</button></td>
            </tr>`).join("");
    }

    document.getElementById("total-carrito").textContent = formatearPrecio(totalCarrito()).replace("GRATIS", "$0");
    document.getElementById("btn-comprar").disabled = lineas.length === 0;
    document.getElementById("btn-vaciar").disabled = lineas.length === 0;
}

document.addEventListener("click", (evento) => {
    const b = evento.target.closest("button");
    if (!b) return;
    const lineas = obtenerCarrito();

    if (b.dataset.sumar) {
        const linea = lineas.find((l) => l.codigo === b.dataset.sumar);
        const resultado = agregarAlCarrito(b.dataset.sumar, 1);
        if (!resultado.ok) mostrarAviso(resultado.mensaje, "error");
        else if (linea) mostrarAviso(`Cantidad actualizada a ${linea.cantidad + 1}.`);
    } else if (b.dataset.restar) {
        const linea = lineas.find((l) => l.codigo === b.dataset.restar);
        if (linea.cantidad === 1) quitarDelCarrito(linea.codigo);
        else cambiarCantidad(linea.codigo, linea.cantidad - 1);
    } else if (b.dataset.quitar) {
        quitarDelCarrito(b.dataset.quitar);
        mostrarAviso("Producto eliminado del carrito.");
    } else {
        return;
    }
    pintarCarrito();
});

document.addEventListener("DOMContentLoaded", () => {
    pintarCarrito();

    document.getElementById("btn-vaciar").addEventListener("click", () => {
        vaciarCarrito();
        pintarCarrito();
        mostrarAviso("Carrito vaciado.");
    });

    document.getElementById("btn-comprar").addEventListener("click", () => {
        const mensaje = document.getElementById("mensaje-compra");
        if (!obtenerSesion()) {
            mensaje.innerHTML = `<p class="alerta alerta-error" role="alert">Debes <a href="login.html">iniciar sesión</a> para finalizar la compra.</p>`;
            return;
        }
        // Descuenta el stock de cada producto comprado.
        const productos = obtenerProductos();
        detalleCarrito().forEach((linea) => {
            const p = productos.find((x) => x.codigo === linea.codigo);
            if (p) p.stock -= linea.cantidad;
        });
        guardarProductos(productos);

        // Registra la orden para que el administrador y el vendedor la vean.
        const sesion = obtenerSesion();
        const ordenes = obtenerOrdenes();
        const numero = ordenes.reduce((max, o) => Math.max(max, o.numero), 1000) + 1;
        ordenes.push({
            numero,
            fecha: new Date().toISOString(),
            cliente: sesion.nombre,
            correo: sesion.correo,
            items: detalleCarrito().map((l) => ({ codigo: l.codigo, nombre: l.nombre, cantidad: l.cantidad, precio: l.precio })),
            total: totalCarrito(),
        });
        guardarOrdenes(ordenes);

        const total = formatearPrecio(totalCarrito());
        vaciarCarrito();
        pintarCarrito();
        mensaje.innerHTML = `<p class="alerta alerta-exito" role="status">¡Compra realizada con éxito! Orden N° ${numero}. Total pagado: <strong>${total}</strong>.</p>`;
    });
});
