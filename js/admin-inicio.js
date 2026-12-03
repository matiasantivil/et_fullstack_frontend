/* admin-inicio.js — Resumen del panel y alertas de stock crítico. */
document.addEventListener("DOMContentLoaded", () => {
    const productos = obtenerProductos();
    const criticos = productos.filter((p) => p.stockCritico !== "" && p.stockCritico != null && p.stock <= p.stockCritico);
    const mensajes = leerStorage(CLAVES.mensajes, []);

    document.getElementById("total-productos").textContent = productos.length;
    document.getElementById("total-usuarios").textContent = obtenerUsuarios().length;
    document.getElementById("total-criticos").textContent = criticos.length;
    document.getElementById("total-mensajes").textContent = mensajes.length;

    document.getElementById("cuerpo-criticos").innerHTML = criticos.length
        ? criticos.map((p) => `
            <tr class="fila-critica">
                <td>${escaparHTML(p.codigo)}</td>
                <td>${escaparHTML(p.nombre)}</td>
                <td><span class="etiqueta etiqueta-alerta">${p.stock}</span></td>
                <td>${p.stockCritico}</td>
            </tr>`).join("")
        : '<tr><td colspan="4">No hay productos con stock crítico.</td></tr>';

    const lista = document.getElementById("lista-mensajes");
    if (lista) {
        lista.innerHTML = mensajes.length
            ? mensajes.slice(-5).reverse().map((m) =>
                `<li><strong>${escaparHTML(m.nombre)}</strong>${m.correo ? ` (${escaparHTML(m.correo)})` : ""}: ${escaparHTML(m.comentario)}</li>`).join("")
            : "<li>Aún no hay mensajes.</li>";
    }
});
