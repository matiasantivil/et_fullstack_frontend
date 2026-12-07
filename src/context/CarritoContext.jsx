import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { agregarLinea, cambiarCantidadLinea, quitarLinea, totalCarrito, cantidadTotal, unirCarritos, cambiosCarrito } from "../utils/carrito.js";
import { AuthContext } from "./AuthContext.jsx";
import { carritoApi } from "../services/api.js";

const CLAVE = "pz_carrito_react";
const CarritoContext = createContext(null);

function leer() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE)) ?? [];
    } catch {
        return [];
    }
}

/*
 * Carrito de compras.
 * - Sin sesión vive en localStorage (requisito del Anexo 1).
 * - Con sesión se sincroniza con el microservicio de Carrito (/api/v1/carrito): al iniciar sesión
 *   se une el carrito guardado en el servidor con el local, y cada cambio se replica en el servidor.
 *   Así el cliente recupera su carrito en otro navegador o dispositivo.
 */
export function CarritoProvider({ children }) {
    const [lineas, setLineas] = useState(leer);
    const [aviso, setAviso] = useState(null);
    const cerrarAviso = useCallback(() => setAviso(null), []);
    const autenticado = Boolean(useContext(AuthContext)?.autenticado);
    // Últimas líneas que el servidor conoce; null mientras no hay sesión o no se ha cargado el carrito remoto.
    const sincronizadas = useRef(null);

    useEffect(() => {
        localStorage.setItem(CLAVE, JSON.stringify(lineas));
    }, [lineas]);

    // Al iniciar sesión: une el carrito del servidor con el local.
    useEffect(() => {
        if (!autenticado) {
            sincronizadas.current = null;
            return undefined;
        }
        let vigente = true;
        carritoApi.ver()
            .then((remoto) => {
                if (!vigente) return;
                sincronizadas.current = remoto.items.map((i) => ({ id: i.productoId, cantidad: i.cantidad }));
                setLineas((locales) => unirCarritos(locales, remoto.items));
            })
            .catch(() => {
                // Si la API no responde, el carrito sigue funcionando solo en localStorage.
                sincronizadas.current = null;
            });
        return () => { vigente = false; };
    }, [autenticado]);

    // Cada cambio del carrito se replica en el servidor (solo con sesión y carrito remoto cargado).
    useEffect(() => {
        const previas = sincronizadas.current;
        if (!autenticado || previas == null) return;
        const { fijar, quitar } = cambiosCarrito(previas, lineas);
        sincronizadas.current = lineas.map((l) => ({ id: l.id, cantidad: l.cantidad }));
        if (lineas.length === 0 && previas.length > 0) {
            carritoApi.vaciar().catch(() => {});
            return;
        }
        fijar.forEach((l) => carritoApi.fijar(l.id, l.cantidad).catch(() => {}));
        quitar.forEach((id) => carritoApi.quitar(id).catch(() => {}));
    }, [lineas, autenticado]);

    const valor = useMemo(() => ({
        lineas,
        total: totalCarrito(lineas),
        cantidad: cantidadTotal(lineas),
        agregar(producto, cantidad = 1) {
            const resultado = agregarLinea(lineas, producto, cantidad);
            if (resultado.ok) setLineas(resultado.lineas);
            setAviso({ ok: resultado.ok, mensaje: resultado.mensaje });
            return resultado;
        },
        cambiarCantidad: (id, cantidad) => setLineas((actual) => cambiarCantidadLinea(actual, id, cantidad)),
        quitar: (id) => setLineas((actual) => quitarLinea(actual, id)),
        vaciar: () => setLineas([]),
        aviso,
        cerrarAviso,
    }), [lineas, aviso, cerrarAviso]);

    return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarrito() {
    const contexto = useContext(CarritoContext);
    if (!contexto) throw new Error("useCarrito debe usarse dentro de CarritoProvider");
    return contexto;
}

export { CarritoContext };
