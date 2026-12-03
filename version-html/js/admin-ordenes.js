/* admin-ordenes.js — Listado de órdenes con su detalle (visible para administrador y vendedor). */
document.addEventListener("DOMContentLoaded", () => {
    const ordenes = obtenerOrdenes().slice().reverse();
    const cuerpo = document.getElementById("cuerpo-ordenes");
    if (ordenes.length === 0) {
        cuerpo.innerHTML = '<tr><td colspan="5">Aún no hay órdenes.</td></tr>';
        return;
    }
    cuerpo.innerHTML = ordenes.map((o) => `
        <tr>
            <td>N° ${o.numero}</td>
            <td><time datetime="${escaparHTML(o.fecha)}">${new Date(o.fecha).toLocaleString("es-CL")}</time></td>
            <td>${escaparHTML(o.cliente)}<br><small>${escaparHTML(o.correo)}</small></td>
            <td>${formatearPrecio(o.total).replace("GRATIS", "$0")}</td>
            <td>
                <details>
                    <summary>Ver detalle (${o.items.reduce((t, i) => t + i.cantidad, 0)} productos)</summary>
                    <ul>
                        ${o.items.map((i) => `<li>${i.cantidad} × ${escaparHTML(i.nombre)} (${escaparHTML(i.codigo)}) — ${formatearPrecio(i.precio * i.cantidad)}</li>`).join("")}
                    </ul>
                </details>
            </td>
        </tr>`).join("");
});
