import { useEffect, useState } from "react";
import { mensajeDeError } from "./services/api.js";

/* Ejecuta una carga asíncrona y entrega { datos, cargando, error, recargar }. */
export function useCarga(cargar, dependencias = []) {
    const [estado, setEstado] = useState({ datos: null, cargando: true, error: "" });
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let vigente = true;
        setEstado((e) => ({ ...e, cargando: true, error: "" }));
        cargar()
            .then((datos) => vigente && setEstado({ datos, cargando: false, error: "" }))
            .catch((err) => vigente && setEstado({ datos: null, cargando: false, error: mensajeDeError(err) }));
        return () => { vigente = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...dependencias, version]);

    return { ...estado, recargar: () => setVersion((v) => v + 1) };
}

/*
 * Validación en tiempo real: el error de un campo aparece en cuanto el usuario
 * sale de él (blur) y se actualiza mientras escribe. Al enviar se muestran todos.
 */
export function useValidacion(valores, validar) {
    const [tocados, setTocados] = useState({});
    const [enviado, setEnviado] = useState(false);
    const todos = validar(valores);
    const errores = enviado ? todos : Object.fromEntries(Object.entries(todos).filter(([campo]) => tocados[campo]));
    return {
        errores,
        onBlur: (e) => {
            const campo = e.target.name;
            if (campo) setTocados((t) => (t[campo] ? t : { ...t, [campo]: true }));
        },
        validarTodo: () => {
            setEnviado(true);
            return Object.keys(todos).length === 0;
        },
        reiniciar: () => {
            setTocados({});
            setEnviado(false);
        },
    };
}
