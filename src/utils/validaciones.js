/*
 * validaciones.js
 * Reglas de validación de los formularios (migradas de la versión HTML).
 * Cada función devuelve "" si el valor es válido o un mensaje de error.
 */

export const DOMINIOS_PERMITIDOS = ["duoc.cl", "profesor.duoc.cl", "gmail.com"];

const limpiar = (valor) => (valor ?? "").toString().trim();

export function validarCorreo(valor, { requerido = true } = {}) {
    const correo = limpiar(valor);
    if (correo === "") return requerido ? "El correo es obligatorio." : "";
    if (correo.length > 100) return `El correo no puede superar 100 caracteres (llevas ${correo.length}).`;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return "Escribe un correo válido, por ejemplo nombre@duoc.cl.";
    const dominio = correo.split("@")[1].toLowerCase();
    if (!DOMINIOS_PERMITIDOS.includes(dominio)) return "Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.";
    return "";
}

export function distanciaLevenshtein(a, b) {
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

/* Sugiere el dominio correcto: "juan@gmial.com" → "juan@gmail.com". */
export function sugerirCorreo(valor) {
    const correo = limpiar(valor).toLowerCase();
    if (!correo.includes("@")) return "";
    const [usuario, dominio = ""] = correo.split("@");
    if (usuario === "" || DOMINIOS_PERMITIDOS.includes(dominio)) return "";
    const candidato = DOMINIOS_PERMITIDOS.find((d) => dominio.length > 0 && d.startsWith(dominio))
        || DOMINIOS_PERMITIDOS.find((d) => distanciaLevenshtein(d, dominio) <= 2);
    return candidato ? `${usuario}@${candidato}` : "";
}

export function validarPassword(valor) {
    const pass = (valor ?? "").toString();
    if (pass === "") return "La contraseña es obligatoria.";
    if (pass.length < 4 || pass.length > 10) return `La contraseña debe tener entre 4 y 10 caracteres (llevas ${pass.length}).`;
    return "";
}

export function validarConfirmacion(pass, confirmacion) {
    if ((confirmacion ?? "") === "") return "Repite la contraseña.";
    return pass === confirmacion ? "" : "Las contraseñas no coinciden.";
}

export function calcularDV(cuerpo) {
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

export function validarRun(valor) {
    const run = limpiar(valor).toUpperCase();
    if (run === "") return "El RUN es obligatorio.";
    if (/[.\-\s]/.test(run)) return "Escribe el RUN sin puntos ni guion, por ejemplo 123456785.";
    if (run.length < 7 || run.length > 9) return "El RUN debe tener entre 7 y 9 caracteres.";
    if (!/^\d+[\dK]$/.test(run)) return "El RUN solo admite números y la letra K al final.";
    if (calcularDV(run.slice(0, -1)) !== run.slice(-1)) return "El RUN no es válido: el dígito verificador no corresponde.";
    return "";
}

export function validarTexto(valor, { campo, requerido = true, min = 0, max = Infinity }) {
    const texto = limpiar(valor);
    const nombre = `El campo ${campo.toLowerCase()}`;
    if (texto === "") return requerido ? `${nombre} es obligatorio.` : "";
    if (texto.length < min) return `${nombre} debe tener al menos ${min} caracteres.`;
    if (texto.length > max) return `${nombre} no puede superar ${max} caracteres (llevas ${texto.length}).`;
    return "";
}

export function validarPrecio(valor, { campo = "El precio", requerido = true } = {}) {
    const texto = limpiar(valor);
    if (texto === "") return requerido ? `${campo} es obligatorio.` : "";
    if (!/^-?\d+([.,]\d+)?$/.test(texto)) return `${campo} debe ser un número (puede tener decimales).`;
    if (Number(texto.replace(",", ".")) < 0) return `${campo} no puede ser negativo.`;
    return "";
}

export function validarEntero(valor, { campo, requerido = true, min = 0 }) {
    const texto = limpiar(valor);
    if (texto === "") return requerido ? `${campo} es obligatorio.` : "";
    if (!/^-?\d+$/.test(texto)) return `${campo} debe ser un número entero, sin decimales.`;
    if (Number(texto) < min) return `${campo} debe ser ${min} o mayor.`;
    return "";
}

export function validarSelect(valor, campo) {
    return limpiar(valor) === "" ? `Selecciona ${campo}.` : "";
}

export function validarFechaNacimiento(valor, hoy = new Date()) {
    const texto = limpiar(valor);
    if (texto === "") return "";
    const fecha = new Date(texto + "T00:00:00");
    if (Number.isNaN(fecha.getTime())) return "La fecha no es válida.";
    if (fecha > hoy) return "La fecha de nacimiento no puede estar en el futuro.";
    return "";
}

/* Ejecuta un objeto { campo: () => mensaje } y devuelve solo los errores. */
export function recolectarErrores(reglas) {
    return Object.fromEntries(
        Object.entries(reglas).map(([campo, regla]) => [campo, regla()]).filter(([, mensaje]) => mensaje),
    );
}

/* Número de tarjeta: 13 a 19 dígitos (se aceptan espacios y guiones) y dígito verificador Luhn. */
export function validarTarjeta(valor) {
    const digitos = limpiar(valor).replace(/[\s-]/g, "");
    if (digitos === "") return "El número de tarjeta es obligatorio.";
    if (!/^\d+$/.test(digitos)) return "La tarjeta solo puede tener números.";
    if (digitos.length < 13 || digitos.length > 19) return "La tarjeta debe tener entre 13 y 19 dígitos.";
    let suma = 0;
    [...digitos].reverse().forEach((d, i) => {
        let n = Number(d);
        if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9; }
        suma += n;
    });
    return suma % 10 === 0 ? "" : "El número de tarjeta no es válido. Revisa que esté bien escrito.";
}

/* Código de cupón: opcional, de 3 a 30 letras o números (misma regla que el microservicio de Cupones). */
export function validarCupon(valor) {
    const texto = limpiar(valor);
    if (texto === "") return "";
    return /^[A-Za-z0-9]{3,30}$/.test(texto) ? "" : "El cupón debe tener entre 3 y 30 letras o números, sin espacios.";
}
