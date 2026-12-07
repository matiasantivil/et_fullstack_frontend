import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { favoritosApi, mensajeDeError } from "../services/api.js";

/* Agrega o quita un producto de la lista de deseos del usuario (microservicio de Favoritos). */
export default function BotonFavorito({ productoId }) {
    const { autenticado } = useAuth();
    const [favorito, setFavorito] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!autenticado) return undefined;
        let vigente = true;
        favoritosApi.listar()
            .then((lista) => vigente && setFavorito(lista.some((p) => p.id === productoId)))
            .catch(() => {});
        return () => { vigente = false; };
    }, [autenticado, productoId]);

    if (!autenticado) return null;

    const alternar = async () => {
        setError("");
        try {
            if (favorito) await favoritosApi.quitar(productoId);
            else await favoritosApi.agregar(productoId);
            setFavorito(!favorito);
        } catch (err) {
            setError(mensajeDeError(err));
        }
    };

    return (
        <>
            <button type="button" className={`btn ${favorito ? "btn-danger" : "btn-outline-danger"}`} aria-pressed={favorito} onClick={alternar}>
                <span aria-hidden="true">{favorito ? "♥" : "♡"}</span> {favorito ? "En favoritos" : "Agregar a favoritos"}
            </button>
            {error && <div className="small text-danger mt-1" role="alert">{error}</div>}
        </>
    );
}
