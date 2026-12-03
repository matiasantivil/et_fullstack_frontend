import {
    recolectarErrores, validarConfirmacion, validarCorreo, validarFechaNacimiento, validarPassword,
    validarRun, validarSelect, validarTexto,
} from "./validaciones.js";

export const USUARIO_VACIO = {
    run: "", nombre: "", apellidos: "", correo: "", password: "", confirmacion: "",
    fechaNacimiento: "", regionId: "", comunaId: "", direccion: "", rol: "",
};

/*
 * Valida el formulario de usuario.
 * - requierePassword: true al registrarse o crear; al editar la contraseña es opcional.
 * - conRol: true en el mantenedor del administrador.
 */
export function validarUsuario(u, { requierePassword = true, conRol = false } = {}) {
    const cambiaPassword = requierePassword || u.password !== "";
    return recolectarErrores({
        run: () => validarRun(u.run),
        nombre: () => validarTexto(u.nombre, { campo: "Nombre", max: 50 }),
        apellidos: () => validarTexto(u.apellidos, { campo: "Apellidos", max: 100 }),
        correo: () => validarCorreo(u.correo),
        password: () => (cambiaPassword ? validarPassword(u.password) : ""),
        confirmacion: () => (cambiaPassword ? validarConfirmacion(u.password, u.confirmacion) : ""),
        fechaNacimiento: () => validarFechaNacimiento(u.fechaNacimiento),
        rol: () => (conRol ? validarSelect(u.rol, "un tipo de usuario") : ""),
        regionId: () => validarSelect(u.regionId, "una región"),
        comunaId: () => validarSelect(u.comunaId, "una comuna"),
        direccion: () => validarTexto(u.direccion, { campo: "Dirección", max: 300 }),
    });
}

/* Convierte el formulario al cuerpo que espera la API. */
export function aPeticionUsuario(u) {
    return {
        run: u.run.trim().toUpperCase(),
        nombre: u.nombre.trim(),
        apellidos: u.apellidos.trim(),
        correo: u.correo.trim().toLowerCase(),
        password: u.password === "" ? null : u.password,
        fechaNacimiento: u.fechaNacimiento || null,
        rol: u.rol || null,
        comunaId: Number(u.comunaId),
        direccion: u.direccion.trim(),
    };
}
