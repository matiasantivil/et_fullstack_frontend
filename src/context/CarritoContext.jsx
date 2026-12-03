import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { agregarLinea, cambiarCantidadLinea, quitarLinea, totalCarrito, cantidadTotal } from "../utils/carrito.js";

const CLAVE = "pz_carrito_react";
const CarritoContext = createContext(null);

function leer() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE)) ?? [];
    } catch {
        return [];
    }
}

export function CarritoProvider({ children }) {
    const [lineas, setLineas] = useState(leer);
    const [aviso, setAviso] = useState(null);
    const cerrarAviso = useCallback(() => setAviso(null), []);

    useEffect(() => {
        localStorage.setItem(CLAVE, JSON.stringify(lineas));
    }, [lineas]);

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
