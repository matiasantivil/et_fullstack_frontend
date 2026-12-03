/*
 * login.js — Inicio de sesión.
 * Reglas: correo requerido, máx. 100, dominios permitidos; contraseña 4 a 10 caracteres.
 */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-login");
    const mensaje = document.getElementById("mensaje-login");
    const password = document.getElementById("password");

    document.getElementById("mostrar-password").addEventListener("change", (e) => {
        password.type = e.target.checked ? "text" : "password";
    });

    const reglas = {
        correo: () => validarCorreo(document.getElementById("correo").value),
        password: () => validarPassword(password.value),
    };

    conectarFormulario(form, reglas, () => {
        const correo = document.getElementById("correo").value.trim().toLowerCase();
        const usuario = obtenerUsuarios().find((u) => u.correo === correo && u.password === password.value);

        if (!usuario) {
            mensaje.innerHTML = '<p class="alerta alerta-error">Correo o contraseña incorrectos. Revisa tus datos o <a href="registro.html">crea una cuenta</a>.</p>';
            password.value = "";
            password.focus();
            return;
        }

        guardarStorage(CLAVES.sesion, { nombre: usuario.nombre, correo: usuario.correo, tipo: usuario.tipo });
        mensaje.innerHTML = `<p class="alerta alerta-exito">¡Hola, ${escaparHTML(usuario.nombre)}! Redirigiendo…</p>`;
        // Administrador y vendedor van al panel; el cliente vuelve a la tienda.
        setTimeout(() => {
            location.href = usuario.tipo === "Cliente" ? "index.html" : "admin/index.html";
        }, 800);
    });
});
