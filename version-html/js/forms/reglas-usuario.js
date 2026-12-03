/*
 * reglas-usuario.js
 * Reglas compartidas entre el registro de la tienda y el mantenedor de
 * usuarios del administrador (el registro "es lo mismo que crear un usuario").
 */

function valorDe(id) {
    return document.getElementById(id)?.value ?? "";
}

/**
 * @param {Object} opciones
 * @param {boolean} opciones.conPassword  pide contraseña y confirmación (registro)
 * @param {boolean} opciones.conTipo      pide tipo de usuario (solo administrador)
 * @param {string}  opciones.runActual    RUN del usuario en edición (para no chocar consigo mismo)
 */
function reglasUsuario({ conPassword = false, conTipo = false, runActual = "" } = {}) {
    const usuarios = obtenerUsuarios();
    const otros = usuarios.filter((u) => u.run !== runActual);

    const reglas = {
        run: () => {
            const error = validarRun(valorDe("run"));
            if (error) return error;
            return otros.some((u) => u.run === valorDe("run").trim().toUpperCase())
                ? "Ya existe un usuario con este RUN." : "";
        },
        nombre: () => validarTexto(valorDe("nombre"), { campo: "nombre", max: 50 }),
        apellidos: () => validarTexto(valorDe("apellidos"), { campo: "apellidos", max: 100 }),
        correo: () => {
            const error = validarCorreo(valorDe("correo"));
            if (error) return error;
            return otros.some((u) => u.correo.toLowerCase() === valorDe("correo").trim().toLowerCase())
                ? "Este correo ya está registrado. ¿Quieres iniciar sesión?" : "";
        },
        fechaNacimiento: () => validarFechaNacimiento(valorDe("fechaNacimiento")),
        region: () => validarSelect(valorDe("region"), "una región"),
        comuna: () => validarSelect(valorDe("comuna"), "una comuna"),
        direccion: () => validarTexto(valorDe("direccion"), { campo: "dirección", max: 300 }),
    };

    if (conPassword) {
        reglas.password = () => validarPassword(valorDe("password"));
        reglas.confirmarPassword = () => validarConfirmacion(valorDe("password"), valorDe("confirmarPassword"));
    }
    if (conTipo) {
        reglas.tipo = () => validarSelect(valorDe("tipo"), "un tipo de usuario");
    }
    return reglas;
}

/* Arma el objeto usuario a partir del formulario. */
function usuarioDesdeFormulario(extra = {}) {
    return {
        run: valorDe("run").trim().toUpperCase(),
        nombre: valorDe("nombre").trim(),
        apellidos: valorDe("apellidos").trim(),
        correo: valorDe("correo").trim().toLowerCase(),
        fechaNacimiento: valorDe("fechaNacimiento"),
        region: valorDe("region"),
        comuna: valorDe("comuna"),
        direccion: valorDe("direccion").trim(),
        ...extra,
    };
}

/* Convierte el RUN a mayúsculas y quita puntos/guion mientras se escribe (sugerencia de formato). */
function normalizarRunAlEscribir(campo) {
    campo.addEventListener("input", () => {
        const limpio = campo.value.toUpperCase().replace(/[^0-9K]/g, "");
        if (limpio !== campo.value) campo.value = limpio;
    });
}
