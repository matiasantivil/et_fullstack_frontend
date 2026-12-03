/*
 * formulario.js
 * Conecta un formulario con sus reglas de validación para:
 *  - validar en tiempo real (al escribir y al salir del campo),
 *  - mostrar mensajes de error junto al campo que los produce,
 *  - mostrar contadores de caracteres y sugerencias de correo,
 *  - impedir el envío mientras haya datos incorrectos o incompletos.
 */

function mostrarEstadoCampo(campo, mensaje) {
    const error = document.getElementById(`${campo.id}-error`);
    campo.classList.toggle("invalido", mensaje !== "");
    campo.classList.toggle("valido", mensaje === "" && campo.value.trim() !== "");
    campo.setAttribute("aria-invalid", String(mensaje !== ""));
    if (error) error.textContent = mensaje;
}

/* Contador "12/100" para campos con maxlength sugerido. */
function activarContadores(form) {
    form.querySelectorAll("[data-max]").forEach((campo) => {
        const contador = document.getElementById(`${campo.id}-contador`);
        if (!contador) return;
        const max = Number(campo.dataset.max);
        const pintar = () => {
            const largo = campo.value.length;
            contador.textContent = `${largo}/${max}`;
            contador.classList.toggle("excedido", largo > max);
        };
        campo.addEventListener("input", pintar);
        pintar();
    });
}

/* Sugerencia "¿Quisiste decir ...?" para correos con dominio mal escrito. */
function activarSugerenciaCorreo(campo) {
    const caja = document.getElementById(`${campo.id}-sugerencia`);
    if (!caja) return;
    const pintar = () => {
        const sugerencia = sugerirCorreo(campo.value);
        if (!sugerencia) {
            caja.hidden = true;
            caja.innerHTML = "";
            return;
        }
        caja.hidden = false;
        caja.innerHTML = `¿Quisiste decir <button type="button" class="enlace-boton">${escaparHTML(sugerencia)}</button>?`;
        caja.querySelector("button").addEventListener("click", () => {
            campo.value = sugerencia;
            caja.hidden = true;
            campo.dispatchEvent(new Event("input"));
            campo.focus();
        });
    };
    campo.addEventListener("input", pintar);
}

/**
 * @param {HTMLFormElement} form
 * @param {Object<string, Function>} reglas  id del campo -> función que devuelve "" o el mensaje de error
 * @param {Function} alEnviar  se ejecuta solo si todo es válido
 */
function conectarFormulario(form, reglas, alEnviar) {
    form.setAttribute("novalidate", ""); // usamos nuestros propios mensajes
    const resumen = form.querySelector(".resumen-errores");

    const validarCampo = (id) => {
        const campo = document.getElementById(id);
        const mensaje = reglas[id]();
        mostrarEstadoCampo(campo, mensaje);
        return mensaje;
    };

    Object.keys(reglas).forEach((id) => {
        const campo = document.getElementById(id);
        campo.addEventListener("blur", () => {
            campo.dataset.tocado = "true";
            validarCampo(id);
        });
        const evento = campo.tagName === "SELECT" || campo.type === "file" || campo.type === "date" ? "change" : "input";
        campo.addEventListener(evento, () => {
            if (campo.dataset.tocado || evento === "change") validarCampo(id);
        });
        if (campo.type === "email") activarSugerenciaCorreo(campo);
    });

    activarContadores(form);

    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const errores = Object.keys(reglas)
            .map((id) => ({ id, mensaje: validarCampo(id) }))
            .filter((r) => r.mensaje !== "");

        if (resumen) {
            resumen.hidden = errores.length === 0;
            resumen.textContent = errores.length
                ? `Revisa ${errores.length} campo(s) marcado(s) en rojo antes de continuar.`
                : "";
        }

        if (errores.length) {
            document.getElementById(errores[0].id).focus();
            return;
        }
        alEnviar();
    });

    form.addEventListener("reset", () => {
        setTimeout(() => {
            form.querySelectorAll(".invalido, .valido").forEach((c) => c.classList.remove("invalido", "valido"));
            form.querySelectorAll(".mensaje-error").forEach((e) => (e.textContent = ""));
            form.querySelectorAll("[data-tocado]").forEach((c) => delete c.dataset.tocado);
            if (resumen) resumen.hidden = true;
            activarContadores(form);
        });
    });
}

/* Carga regiones en un select y actualiza las comunas al cambiar la región. */
function conectarRegionComuna(selectRegion, selectComuna, regionInicial = "", comunaInicial = "") {
    selectRegion.innerHTML = '<option value="">Selecciona una región</option>' +
        regiones.map((r) => `<option value="${r.id}">${escaparHTML(r.nombre)}</option>`).join("");

    const cargarComunas = () => {
        const lista = comunas.filter((c) => String(c.id_region) === selectRegion.value);
        selectComuna.innerHTML = '<option value="">' +
            (lista.length ? "Selecciona una comuna" : "Primero elige una región") + "</option>" +
            lista.map((c) => `<option value="${c.id}">${escaparHTML(c.nombre)}</option>`).join("");
        selectComuna.disabled = lista.length === 0;
    };

    selectRegion.addEventListener("change", cargarComunas);
    selectRegion.value = regionInicial;
    cargarComunas();
    selectComuna.value = comunaInicial;
}
