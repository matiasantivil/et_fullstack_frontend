import { USUARIO_VACIO, aPeticionUsuario, validarUsuario } from "./usuario.js";

const valido = {
    ...USUARIO_VACIO, run: "190110222", nombre: "Ana", apellidos: "Rojas", correo: "ana@duoc.cl",
    password: "clave1", confirmacion: "clave1", regionId: "13", comunaId: "1009", direccion: "Av. Siempre Viva 1",
};

describe("formulario de usuario", () => {
    it("acepta un usuario válido", () => {
        expect(validarUsuario(valido)).toEqual({});
    });
    it("exige contraseña al crear pero no al editar", () => {
        const sinClave = { ...valido, password: "", confirmacion: "" };
        expect(validarUsuario(sinClave).password).toBeDefined();
        expect(validarUsuario(sinClave, { requierePassword: false })).toEqual({});
        expect(validarUsuario({ ...sinClave, password: "abcd" }, { requierePassword: false }).confirmacion).toBeDefined();
    });
    it("exige el tipo de usuario en el mantenedor", () => {
        expect(validarUsuario(valido, { conRol: true }).rol).toBe("Selecciona un tipo de usuario.");
        expect(validarUsuario({ ...valido, rol: "VENDEDOR" }, { conRol: true })).toEqual({});
    });
    it("normaliza los datos para la API", () => {
        const p = aPeticionUsuario({ ...valido, run: " 10000013k ", correo: "ANA@DUOC.CL", password: "" });
        expect(p.run).toBe("10000013K");
        expect(p.correo).toBe("ana@duoc.cl");
        expect(p.password).toBeNull();
        expect(p.fechaNacimiento).toBeNull();
        expect(p.comunaId).toBe(1009);
    });
});
