/* admin-productos.js — Listado de productos con alerta de stock crítico. */
function pintarTablaProductos() {
    const productos = obtenerProductos();
    document.getElementById("cuerpo-productos").innerHTML = productos.map((p) => {
        const critico = p.stockCritico !== "" && p.stockCritico != null && p.stock <= p.stockCritico;
        const acciones = esAdministrador
            ? `<a class="boton boton-secundario boton-chico" href="producto-form.html?codigo=${encodeURIComponent(p.codigo)}">Editar</a>
               <button class="boton boton-peligro boton-chico" type="button" data-eliminar="${escaparHTML(p.codigo)}">Eliminar</button>`
            : `<a class="boton boton-secundario boton-chico" href="../producto.html?codigo=${encodeURIComponent(p.codigo)}">Ver detalle</a>`;
        return `
            <tr class="${critico ? "fila-critica" : ""}">
                <td><img class="miniatura" src="${escaparHTML(rutaImagen(p.imagen))}" alt=""></td>
                <td>${escaparHTML(p.codigo)}</td>
                <td>${escaparHTML(p.nombre)}</td>
                <td>${escaparHTML(p.categoria)}</td>
                <td>${formatearPrecio(p.precio)}</td>
                <td>${p.stock} ${critico ? '<span class="etiqueta etiqueta-alerta" title="Stock igual o menor al crítico">⚠ Stock crítico</span>' : ""}</td>
                <td><div class="acciones">${acciones}</div></td>
            </tr>`;
    }).join("");
}

document.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-eliminar]");
    if (!boton) return;
    const codigo = boton.dataset.eliminar;
    guardarProductos(obtenerProductos().filter((p) => p.codigo !== codigo));
    document.getElementById("mensaje-admin").innerHTML = `<p class="alerta alerta-exito">Producto ${escaparHTML(codigo)} eliminado.</p>`;
    pintarTablaProductos();
});

document.addEventListener("DOMContentLoaded", () => {
    const aviso = new URLSearchParams(location.search).get("guardado");
    if (aviso) document.getElementById("mensaje-admin").innerHTML = `<p class="alerta alerta-exito">Producto ${escaparHTML(aviso)} guardado correctamente.</p>`;
    pintarTablaProductos();
});
