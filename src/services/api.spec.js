import axios from "axios";
import { api, authApi, categoriasApi, mensajeDeError, mensajesApi, ordenesApi, productosApi, regionesApi, usuariosApi } from "./api.js";
import { leerSesion, guardarSesion, borrarSesion } from "./sesion.js";

describe("mensajeDeError", () => {
    it("une los errores por campo de la API", () => {
        expect(mensajeDeError({ response: { data: { errores: { a: "Uno.", b: "Dos." } } } })).toBe("Uno. Dos.");
    });
    it("usa el mensaje general o avisa si no hay conexión", () => {
        expect(mensajeDeError({ response: { data: { mensaje: "Sin stock" } } })).toBe("Sin stock");
        expect(mensajeDeError({})).toContain("No se pudo conectar");
        expect(mensajeDeError({ response: { status: 500, data: {} } })).toBe("Ocurrió un error inesperado.");
    });
});

describe("sesion", () => {
    beforeEach(() => localStorage.clear());
    it("guarda, lee y borra la sesión, tolerando JSON inválido", () => {
        expect(leerSesion()).toBeNull();
        guardarSesion({ accessToken: "x" });
        expect(leerSesion().accessToken).toBe("x");
        borrarSesion();
        expect(leerSesion()).toBeNull();
        localStorage.setItem("pz_sesion", "{roto");
        expect(leerSesion()).toBeNull();
    });
});

describe("cliente HTTP", () => {
    let adaptadorOriginal;
    beforeEach(() => {
        localStorage.clear();
        adaptadorOriginal = api.defaults.adapter;
    });
    afterEach(() => { api.defaults.adapter = adaptadorOriginal; });

    it("envía el token JWT en la cabecera Authorization", async () => {
        guardarSesion({ accessToken: "token-1" });
        let cabecera;
        api.defaults.adapter = async (config) => {
            cabecera = config.headers.Authorization;
            return { data: [{ id: 1 }], status: 200, statusText: "OK", headers: {}, config };
        };
        const datos = await productosApi.listar();
        expect(cabecera).toBe("Bearer token-1");
        expect(datos.length).toBe(1);
    });

    it("no envía cabecera cuando no hay sesión", async () => {
        let cabecera = "sin-revisar";
        api.defaults.adapter = async (config) => {
            cabecera = config.headers.Authorization;
            return { data: [], status: 200, statusText: "OK", headers: {}, config };
        };
        await productosApi.ofertas();
        expect(cabecera).toBeUndefined();
    });

    it("rechaza el error cuando la respuesta es 401 sin refresh token", async () => {
        api.defaults.adapter = async (config) => Promise.reject(Object.assign(new Error("401"), { config, response: { status: 401, data: {} } }));
        await expectAsync(productosApi.stockCritico()).toBeRejected();
    });

    it("renueva el access token con el refresh token y repite la petición", async () => {
        guardarSesion({ accessToken: "vencido", refreshToken: "r1", usuario: { nombre: "Ana" } });
        spyOn(axios, "post").and.resolveTo({ data: { accessToken: "nuevo", refreshToken: "r2", usuario: { nombre: "Ana" } } });
        const evento = jasmine.createSpy("evento");
        window.addEventListener("pz-sesion", evento);
        let intentos = 0;
        api.defaults.adapter = async (config) => {
            intentos += 1;
            if (config.headers.Authorization === "Bearer vencido") {
                return Promise.reject(Object.assign(new Error("401"), { config, response: { status: 401, data: {} } }));
            }
            return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
        };
        const datos = await usuariosApi.listar();
        expect(datos.ok).toBeTrue();
        expect(intentos).toBe(2);
        expect(axios.post).toHaveBeenCalledWith(jasmine.stringContaining("/auth/refresh"), { refreshToken: "r1" });
        expect(leerSesion().accessToken).toBe("nuevo");
        expect(evento).toHaveBeenCalled();
        window.removeEventListener("pz-sesion", evento);
    });

    it("cierra la sesión si el refresh token también venció", async () => {
        guardarSesion({ accessToken: "vencido", refreshToken: "r1" });
        spyOn(axios, "post").and.rejectWith(new Error("401"));
        api.defaults.adapter = async (config) => Promise.reject(Object.assign(new Error("401"), { config, response: { status: 401, data: {} } }));
        await expectAsync(ordenesApi.mias()).toBeRejected();
        expect(leerSesion()).toBeNull();
    });

    it("arma las URL y métodos correctos de cada servicio", async () => {
        const llamadas = [];
        api.defaults.adapter = async (config) => {
            llamadas.push(`${config.method.toUpperCase()} ${config.url}${config.params ? JSON.stringify(config.params) : ""}`);
            return { data: {}, status: 200, statusText: "OK", headers: {}, config };
        };
        await authApi.login("a@duoc.cl", "1234");
        await authApi.registro({});
        await authApi.perfil();
        await authApi.actualizarPerfil({});
        await authApi.cambiarPassword("1234", "5678");
        await productosApi.listar(2);
        await productosApi.obtener(1);
        await productosApi.crear({});
        await productosApi.actualizar(1, {});
        await productosApi.eliminar(1);
        await categoriasApi.listar();
        await regionesApi.listar();
        await regionesApi.comunas(13);
        await usuariosApi.obtener(1);
        await usuariosApi.crear({});
        await usuariosApi.actualizar(1, {});
        await usuariosApi.eliminar(1);
        await ordenesApi.crear({});
        await ordenesApi.listar();
        await ordenesApi.obtener(5);
        await ordenesApi.cambiarEstado(5, "ENVIADA");
        await ordenesApi.cancelar(5);
        await mensajesApi.enviar({});
        await mensajesApi.listar();
        expect(llamadas).toEqual([
            "POST /auth/login", "POST /auth/registro", "GET /auth/perfil", "PUT /auth/perfil", "PUT /auth/password", 'GET /productos{"categoriaId":2}', "GET /productos/1",
            "POST /productos", "PUT /productos/1", "DELETE /productos/1", "GET /categorias", "GET /regiones", "GET /regiones/13/comunas",
            "GET /usuarios/1", "POST /usuarios", "PUT /usuarios/1", "DELETE /usuarios/1", "POST /ordenes", "GET /ordenes", "GET /ordenes/5",
            'PUT /ordenes/5/estado{"estado":"ENVIADA"}', "PUT /ordenes/5/cancelar", "POST /mensajes", "GET /mensajes",
        ]);
    });
});
