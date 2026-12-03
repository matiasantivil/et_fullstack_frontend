/*
 * validaciones.js
 * Reglas de negocio de los formularios de PixelZone.
 * Cada función recibe el valor del campo y devuelve "" si es válido
 * o un mensaje de error personalizado si no lo es.
 */

const DOMINIOS_PERMITIDOS = ["duoc.cl", "profesor.duoc.cl", "gmail.com"];

/* ---------- Utilidades ---------- */

function limpiar(valor) {
    return (valor ?? "").toString().trim();
}

function esCorreoBienFormado(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

function dominioDe(correo) {
    return correo.split("@")[1]?.toLowerCase() ?? "";
}

/* ---------- Correo ---------- */

function validarCorreo(valor, { requerido = true } = {}) {
    const correo = limpiar(valor);
    if (correo === "") return requerido ? "El correo es obligatorio." : "";
    if (correo.length > 100) return `El correo no puede superar 100 caracteres (llevas ${correo.length}).`;
    if (!esCorreoBienFormado(correo)) return "Escribe un correo válido, por ejemplo nombre@duoc.cl.";
    if (!DOMINIOS_PERMITIDOS.includes(dominioDe(correo))) {
        return "Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.";
    }
    return "";
}

/*
 * Sugerencia dinámica de dominio: si el usuario escribe "juan@gm" o
 * "juan@gmial.com", sugiere "juan@gmail.com".
 */
function sugerirCorreo(valor) {
    const correo = limpiar(valor).toLowerCase();
    if (!correo.includes("@")) return "";
    const [usuario, dominio = ""] = correo.split("@");
    if (usuario === "" || DOMINIOS_PERMITIDOS.includes(dominio)) return "";

    const candidato = DOMINIOS_PERMITIDOS.find((d) => d.startsWith(dominio) && dominio.length > 0)
        || DOMINIOS_PERMITIDOS.find((d) => distanciaLevenshtein(d, dominio) <= 2);
    return candidato ? `${usuario}@${candidato}` : "";
}

function distanciaLevenshtein(a, b) {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const costo = a[i - 1] === b[j - 1] ? 0 : 1;
            m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + costo);
        }
    }
    return m[a.length][b.length];
}

/* ---------- Contraseña ---------- */

function validarPassword(valor) {
    const pass = (valor ?? "").toString();
    if (pass === "") return "La contraseña es obligatoria.";
    if (pass.length < 4 || pass.length > 10) {
        return `La contraseña debe tener entre 4 y 10 caracteres (llevas ${pass.length}).`;
    }
    return "";
}

function validarConfirmacion(pass, confirmacion) {
    if ((confirmacion ?? "") === "") return "Repite la contraseña.";
    if (pass !== confirmacion) return "Las contraseñas no coinciden.";
    return "";
}

/* ---------- RUN chileno ---------- */

function calcularDV(cuerpo) {
    let suma = 0;
    let multiplicador = 2;
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += Number(cuerpo[i]) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    const resto = 11 - (suma % 11);
    if (resto === 11) return "0";
    if (resto === 10) return "K";
    return String(resto);
}

function validarRun(valor) {
    const run = limpiar(valor).toUpperCase();
    if (run === "") return "El RUN es obligatorio.";
    if (/[.\-\s]/.test(run)) return "Escribe el RUN sin puntos ni guion, por ejemplo 123456785.";
    if (run.length < 7 || run.length > 9) return "El RUN debe tener entre 7 y 9 caracteres.";
    if (!/^\d+[\dK]$/.test(run)) return "El RUN solo admite números y la letra K al final.";
    const cuerpo = run.slice(0, -1);
    const dv = run.slice(-1);
    if (calcularDV(cuerpo) !== dv) return "El RUN no es válido: el dígito verificador no corresponde.";
    return "";
}

/* ---------- Texto genérico ---------- */

function validarTexto(valor, { campo, requerido = true, min = 0, max = Infinity }) {
    const texto = limpiar(valor);
    const nombre = `El campo ${campo.toLowerCase()}`;
    if (texto === "") return requerido ? `${nombre} es obligatorio.` : "";
    if (texto.length < min) return `${nombre} debe tener al menos ${min} caracteres.`;
    if (texto.length > max) return `${nombre} no puede superar ${max} caracteres (llevas ${texto.length}).`;
    return "";
}

/* ---------- Números ---------- */

function validarPrecio(valor) {
    const texto = limpiar(valor);
    if (texto === "") return "El precio es obligatorio.";
    if (!/^-?\d+([.,]\d+)?$/.test(texto)) return "El precio debe ser un número (puede tener decimales).";
    if (Number(texto.replace(",", ".")) < 0) return "El precio no puede ser negativo.";
    return "";
}

function validarEntero(valor, { campo, requerido = true, min = 0 }) {
    const texto = limpiar(valor);
    if (texto === "") return requerido ? `${campo} es obligatorio.` : "";
    if (!/^-?\d+$/.test(texto)) return `${campo} debe ser un número entero, sin decimales.`;
    if (Number(texto) < min) return `${campo} debe ser ${min} o mayor.`;
    return "";
}

function validarSelect(valor, campo) {
    return limpiar(valor) === "" ? `Selecciona ${campo}.` : "";
}

function validarFechaNacimiento(valor) {
    const texto = limpiar(valor);
    if (texto === "") return ""; // opcional
    const fecha = new Date(texto + "T00:00:00");
    if (Number.isNaN(fecha.getTime())) return "La fecha no es válida.";
    if (fecha > new Date()) return "La fecha de nacimiento no puede estar en el futuro.";
    return "";
}

/* Exporta para pruebas en Node si se requiere (no afecta al navegador). */
if (typeof module !== "undefined") {
    module.exports = {
        validarCorreo, sugerirCorreo, validarPassword, validarConfirmacion,
        validarRun, calcularDV, validarTexto, validarPrecio, validarEntero,
        validarSelect, validarFechaNacimiento,
    };
}
