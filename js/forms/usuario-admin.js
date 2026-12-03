/* usuario-admin.js — Crear o editar un usuario desde el administrador. */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-usuario");
    const runEdicion = new URLSearchParams(location.search).get("run") ?? "";
    const usuarios = obtenerUsuarios();
    const enEdicion = usuarios.find((u) => u.run === runEdicion);

    conectarRegionComuna(document.getElementById("region"), document.getElementById("comuna"),
        enEdicion?.region ?? "", enEdicion?.comuna ?? "");
    normalizarRunAlEscribir(document.getElementById("run"));

    if (enEdicion) {
        document.getElementById("titulo-form").textContent = `Editar a ${enEdicion.nombre} ${enEdicion.apellidos}`;
        ["run", "nombre", "apellidos", "correo", "fechaNacimiento", "tipo", "direccion"].forEach((id) => {
            document.getElementById(id).value = enEdicion[id] ?? "";
        });
    }

    conectarFormulario(form, reglasUsuario({ conTipo: true, runActual: runEdicion }), () => {
        // Un usuario creado por el administrador recibe una contraseña temporal igual a su RUN sin DV (4 a 10 caracteres).
        const usuario = usuarioDesdeFormulario({
            tipo: document.getElementById("tipo").value,
            password: enEdicion?.password ?? document.getElementById("run").value.slice(0, -1).slice(-10),
        });
        const lista = enEdicion
            ? usuarios.map((u) => (u.run === runEdicion ? usuario : u))
            : [...usuarios, usuario];
        guardarUsuarios(lista);
        location.href = `usuarios.html?guardado=${encodeURIComponent(usuario.run)}`;
    });
});
