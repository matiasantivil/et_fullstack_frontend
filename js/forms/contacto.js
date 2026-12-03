/*
 * contacto.js — Formulario de contacto.
 * Reglas: nombre requerido (máx. 100), correo opcional (máx. 100, dominios
 * permitidos) y comentario requerido (máx. 500).
 */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-contacto");
    const valor = (id) => document.getElementById(id).value;

    const reglas = {
        nombre: () => validarTexto(valor("nombre"), { campo: "nombre", max: 100 }),
        correo: () => validarCorreo(valor("correo"), { requerido: false }),
        comentario: () => validarTexto(valor("comentario"), { campo: "comentario", max: 500 }),
    };

    conectarFormulario(form, reglas, () => {
        const mensajes = leerStorage(CLAVES.mensajes, []);
        mensajes.push({ nombre: valor("nombre").trim(), correo: valor("correo").trim(), comentario: valor("comentario").trim(), fecha: new Date().toISOString() });
        guardarStorage(CLAVES.mensajes, mensajes);

        document.getElementById("mensaje-contacto").innerHTML =
            `<p class="alerta alerta-exito">Gracias, ${escaparHTML(valor("nombre").trim())}. Recibimos tu mensaje y te responderemos pronto.</p>`;
        form.reset();
    });
});
