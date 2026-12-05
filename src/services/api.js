/*
 * Cliente HTTP de la API REST de PixelZone.
 * - Agrega el access token (JWT) en cada petición.
 * - Si la API responde 401, intenta renovar la sesión con el refresh token
 *   una sola vez y repite la petición original.
 */
import axios from "axios";
import { leerSesion, guardarSesion, borrarSesion } from "./sesion.js";

export const API_URL = import.meta.env?.VITE_API_URL ?? "http://localhost:8080/api/v1";

export const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use((config) => {
    const sesion = leerSesion();
    if (sesion?.accessToken) config.headers.Authorization = `Bearer ${sesion.accessToken}`;
    return config;
});

let renovando = null;

api.interceptors.response.use(
    (respuesta) => respuesta,
    async (error) => {
        const original = error.config;
        const sesion = leerSesion();
        const esAuth = original?.url?.startsWith("/auth/");
        if (error.response?.status === 401 && sesion?.refreshToken && !original._reintento && !esAuth) {
            original._reintento = true;
            try {
                renovando ??= axios.post(`${API_URL}/auth/refresh`, { refreshToken: sesion.refreshToken })
                    .finally(() => { renovando = null; });
                const { data } = await renovando;
                guardarSesion(data);
                window.dispatchEvent(new Event("pz-sesion"));
                original.headers.Authorization = `Bearer ${data.accessToken}`;
                return api(original);
            } catch {
                borrarSesion();
                window.dispatchEvent(new Event("pz-sesion"));
            }
        }
        return Promise.reject(error);
    },
);

/* Mensaje legible a partir de un error de la API. */
export function mensajeDeError(error) {
    const datos = error?.response?.data;
    if (datos?.errores) return Object.values(datos.errores).join(" ");
    if (datos?.mensaje) return datos.mensaje;
    if (!error?.response) return "No se pudo conectar con el servidor. Revisa que la API esté encendida.";
    return "Ocurrió un error inesperado.";
}

const datos = (promesa) => promesa.then((r) => r.data);

export const authApi = {
    login: (correo, password) => datos(api.post("/auth/login", { correo, password })),
    registro: (usuario) => datos(api.post("/auth/registro", usuario)),
    perfil: () => datos(api.get("/auth/perfil")),
    actualizarPerfil: (perfil) => datos(api.put("/auth/perfil", perfil)),
    cambiarPassword: (actual, nueva) => datos(api.put("/auth/password", { actual, nueva })),
};

export const productosApi = {
    listar: (categoriaId) => datos(api.get("/productos", { params: categoriaId ? { categoriaId } : {} })),
    ofertas: () => datos(api.get("/productos/ofertas")),
    stockCritico: () => datos(api.get("/productos/stock-critico")),
    obtener: (id) => datos(api.get(`/productos/${id}`)),
    crear: (p) => datos(api.post("/productos", p)),
    actualizar: (id, p) => datos(api.put(`/productos/${id}`, p)),
    eliminar: (id) => datos(api.delete(`/productos/${id}`)),
};

export const categoriasApi = {
    listar: () => datos(api.get("/categorias")),
};

export const regionesApi = {
    listar: () => datos(api.get("/regiones")),
    comunas: (regionId) => datos(api.get(`/regiones/${regionId}/comunas`)),
};

export const usuariosApi = {
    listar: () => datos(api.get("/usuarios")),
    obtener: (id) => datos(api.get(`/usuarios/${id}`)),
    crear: (u) => datos(api.post("/usuarios", u)),
    actualizar: (id, u) => datos(api.put(`/usuarios/${id}`, u)),
    eliminar: (id) => datos(api.delete(`/usuarios/${id}`)),
};

export const mensajesApi = {
    enviar: (mensaje) => datos(api.post("/mensajes", mensaje)),
    listar: () => datos(api.get("/mensajes")),
};

export const ordenesApi = {
    crear: (orden) => datos(api.post("/ordenes", orden)),
    mias: () => datos(api.get("/ordenes/mias")),
    cancelar: (id) => datos(api.put(`/ordenes/${id}/cancelar`)),
    listar: () => datos(api.get("/ordenes")),
    obtener: (id) => datos(api.get(`/ordenes/${id}`)),
    cambiarEstado: (id, estado) => datos(api.put(`/ordenes/${id}/estado`, null, { params: { estado } })),
};
