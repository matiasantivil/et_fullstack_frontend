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
