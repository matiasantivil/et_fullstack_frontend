import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/api.js";
import { leerSesion, guardarSesion, borrarSesion } from "../services/sesion.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // La sesión se recupera de localStorage, así sobrevive a la recarga del navegador.
    const [sesion, setSesion] = useState(() => leerSesion());

    useEffect(() => {
        const sincronizar = () => setSesion(leerSesion());
        window.addEventListener("pz-sesion", sincronizar);
        window.addEventListener("storage", sincronizar);
        return () => {
            window.removeEventListener("pz-sesion", sincronizar);
            window.removeEventListener("storage", sincronizar);
        };
    }, []);

    const iniciar = useCallback((datos) => {
        guardarSesion(datos);
        setSesion(datos);
        return datos.usuario;
    }, []);

    const login = useCallback(async (correo, password) => iniciar(await authApi.login(correo, password)), [iniciar]);
    const registrar = useCallback(async (usuario) => iniciar(await authApi.registro(usuario)), [iniciar]);
    /* Actualiza los datos del usuario guardados en la sesión (por ejemplo, tras editar el perfil). */
    const actualizarUsuario = useCallback((cambios) => {
        setSesion((actual) => {
            if (!actual) return actual;
            const nueva = { ...actual, usuario: { ...actual.usuario, ...cambios } };
            guardarSesion(nueva);
            return nueva;
        });
    }, []);
    const logout = useCallback(() => {
        borrarSesion();
        setSesion(null);
    }, []);

    const valor = useMemo(() => ({
        usuario: sesion?.usuario ?? null,
        rol: sesion?.usuario?.rol ?? null,
        autenticado: Boolean(sesion?.accessToken),
        login,
        registrar,
        actualizarUsuario,
        logout,
    }), [sesion, login, registrar, actualizarUsuario, logout]);

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) throw new Error("useAuth debe usarse dentro de AuthProvider");
    return contexto;
}

export { AuthContext };
