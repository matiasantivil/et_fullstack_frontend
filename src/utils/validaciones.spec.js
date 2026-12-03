import {
    calcularDV, distanciaLevenshtein, recolectarErrores, sugerirCorreo, validarConfirmacion, validarCorreo,
    validarEntero, validarFechaNacimiento, validarPassword, validarPrecio, validarRun, validarSelect, validarTexto,
} from "./validaciones.js";

describe("validaciones", () => {
    describe("validarCorreo", () => {
        it("acepta los dominios permitidos", () => {
            expect(validarCorreo("ana@duoc.cl")).toBe("");
            expect(validarCorreo("profe@profesor.duoc.cl")).toBe("");
            expect(validarCorreo("ANA@GMAIL.COM")).toBe("");
        });
        it("exige el correo salvo que sea opcional", () => {
            expect(validarCorreo("")).toBe("El correo es obligatorio.");
            expect(validarCorreo("", { requerido: false })).toBe("");
        });
        it("rechaza formato inválido, largo excesivo y otros dominios", () => {
            expect(validarCorreo("ana@")).toContain("correo válido");
            expect(validarCorreo("a".repeat(95) + "@duoc.cl")).toContain("100 caracteres");
            expect(validarCorreo("ana@hotmail.com")).toContain("Solo se aceptan");
        });
    });

    describe("sugerirCorreo", () => {
        it("sugiere el dominio cuando hay un error de tipeo o está incompleto", () => {
            expect(sugerirCorreo("juan@gmial.com")).toBe("juan@gmail.com");
            expect(sugerirCorreo("juan@gm")).toBe("juan@gmail.com");
        });
        it("no sugiere nada si el correo ya es correcto o no tiene @", () => {
            expect(sugerirCorreo("juan@duoc.cl")).toBe("");
            expect(sugerirCorreo("juan")).toBe("");
            expect(sugerirCorreo("@gmail")).toBe("");
            expect(sugerirCorreo("juan@xyz.org")).toBe("");
        });
        it("calcula la distancia de edición", () => {
            expect(distanciaLevenshtein("gmail.com", "gmial.com")).toBe(2);
            expect(distanciaLevenshtein("", "abc")).toBe(3);
        });
    });

    describe("RUN", () => {
        it("calcula el dígito verificador incluyendo K y 0", () => {
            expect(calcularDV("19011022")).toBe("2");
            expect(calcularDV("12345678")).toBe("5");
            expect(calcularDV("10000013")).toBe("K");
            expect(calcularDV("1000013")).toBe("0");
        });
        it("valida el RUN completo", () => {
            expect(validarRun("190110222")).toBe("");
            expect(validarRun("")).toBe("El RUN es obligatorio.");
            expect(validarRun("19.011.022-2")).toContain("sin puntos");
            expect(validarRun("12345")).toContain("entre 7 y 9");
            expect(validarRun("1234567A")).toContain("solo admite");
            expect(validarRun("19011022K")).toContain("dígito verificador");
        });
    });

    it("valida contraseña y confirmación", () => {
        expect(validarPassword("")).toBe("La contraseña es obligatoria.");
        expect(validarPassword("abc")).toContain("llevas 3");
        expect(validarPassword("abcd")).toBe("");
        expect(validarConfirmacion("abcd", "")).toBe("Repite la contraseña.");
        expect(validarConfirmacion("abcd", "abce")).toBe("Las contraseñas no coinciden.");
        expect(validarConfirmacion("abcd", "abcd")).toBe("");
    });

    it("valida textos con mínimo, máximo y obligatoriedad", () => {
        expect(validarTexto("", { campo: "Nombre" })).toBe("El campo nombre es obligatorio.");
        expect(validarTexto("", { campo: "Nombre", requerido: false })).toBe("");
        expect(validarTexto("ab", { campo: "Código", min: 3 })).toContain("al menos 3");
        expect(validarTexto("abcdef", { campo: "Nombre", max: 5 })).toContain("llevas 6");
    });

    it("valida precios y enteros", () => {
        expect(validarPrecio("")).toBe("El precio es obligatorio.");
        expect(validarPrecio("", { requerido: false })).toBe("");
        expect(validarPrecio("abc")).toContain("número");
        expect(validarPrecio("-5")).toBe("El precio no puede ser negativo.");
        expect(validarPrecio("19990,5")).toBe("");
        expect(validarEntero("", { campo: "El stock" })).toBe("El stock es obligatorio.");
        expect(validarEntero("", { campo: "El stock", requerido: false })).toBe("");
        expect(validarEntero("2.5", { campo: "El stock" })).toContain("entero");
        expect(validarEntero("-1", { campo: "El stock" })).toBe("El stock debe ser 0 o mayor.");
        expect(validarEntero("10", { campo: "El stock" })).toBe("");
    });

    it("valida selects y fecha de nacimiento", () => {
        expect(validarSelect("", "una región")).toBe("Selecciona una región.");
        expect(validarSelect("3", "una región")).toBe("");
        const hoy = new Date("2026-12-01T12:00:00");
        expect(validarFechaNacimiento("", hoy)).toBe("");
        expect(validarFechaNacimiento("2000-05-10", hoy)).toBe("");
        expect(validarFechaNacimiento("2030-01-01", hoy)).toContain("futuro");
        expect(validarFechaNacimiento("no-fecha", hoy)).toBe("La fecha no es válida.");
    });

    it("recolecta solo los campos con error", () => {
        expect(recolectarErrores({ a: () => "", b: () => "malo" })).toEqual({ b: "malo" });
    });
});
