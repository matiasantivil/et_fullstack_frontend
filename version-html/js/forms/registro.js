/*
 * registro.js — Registro de usuarios en la tienda.
 * Crea siempre usuarios de tipo "Cliente".
 */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-registro");
    conectarRegionComuna(document.getElementById("region"), document.getElementById("comuna"));
    normalizarRunAlEscribir(document.getElementById("run"));

    // La confirmación se revalida cuando cambia la contraseña original.
    document.getElementById("password").addEventListener("input", () => {
        const confirmar = document.getElementById("confirmarPassword");
        if (confirmar.dataset.tocado) confirmar.dispatchEvent(new Event("input"));
    });

    conectarFormulario(form, reglasUsuario({ conPassword: true }), () => {
        const usuario = usuarioDesdeFormulario({ tipo: "Cliente", password: document.getElementById("password").value });
        const usuarios = obtenerUsuarios();
        usuarios.push(usuario);
        guardarUsuarios(usuarios);
        guardarStorage(CLAVES.sesion, { nombre: usuario.nombre, correo: usuario.correo, tipo: usuario.tipo });

        form.innerHTML = `
            <div class="alerta alerta-exito" role="status">
                <h2>¡Bienvenido/a, ${escaparHTML(usuario.nombre)}!</h2>
                <p>Tu cuenta se creó correctamente y ya iniciaste sesión.</p>
                <a class="boton" href="productos.html">Ir a comprar</a>
            </div>`;
        pintarSesionEnMenu();
    });
});
