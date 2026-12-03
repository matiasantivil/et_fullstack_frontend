/* Persistencia de la sesión (tokens + usuario) en localStorage. */
const CLAVE = "pz_sesion";

export function leerSesion() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE)) ?? null;
    } catch {
        return null;
    }
}

export function guardarSesion(sesion) {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
}

export function borrarSesion() {
    localStorage.removeItem(CLAVE);
}
