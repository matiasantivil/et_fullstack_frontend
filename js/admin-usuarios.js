/* admin-usuarios.js — Listado de usuarios. */
function pintarTablaUsuarios() {
    document.getElementById("cuerpo-usuarios").innerHTML = obtenerUsuarios().map((u) => `
        <tr>
            <td>${escaparHTML(u.run)}</td>
            <td>${escaparHTML(u.nombre)} ${escaparHTML(u.apellidos)}</td>
            <td>${escaparHTML(u.correo)}</td>
            <td><span class="etiqueta">${escaparHTML(u.tipo)}</span></td>
            <td><div class="acciones">
                <a class="boton boton-secundario boton-chico" href="usuario-form.html?run=${encodeURIComponent(u.run)}">Editar</a>
                ${u.correo === sesionAdmin.correo ? "" :
                  `<button class="boton boton-peligro boton-chico" type="button" data-eliminar="${escaparHTML(u.run)}">Eliminar</button>`}
            </div></td>
        </tr>`).join("");
}

document.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-eliminar]");
    if (!boton) return;
    guardarUsuarios(obtenerUsuarios().filter((u) => u.run !== boton.dataset.eliminar));
    document.getElementById("mensaje-admin").innerHTML = '<p class="alerta alerta-exito">Usuario eliminado.</p>';
    pintarTablaUsuarios();
});

document.addEventListener("DOMContentLoaded", () => {
    const aviso = new URLSearchParams(location.search).get("guardado");
    if (aviso) document.getElementById("mensaje-admin").innerHTML = `<p class="alerta alerta-exito">Usuario ${escaparHTML(aviso)} guardado correctamente.</p>`;
    pintarTablaUsuarios();
});
