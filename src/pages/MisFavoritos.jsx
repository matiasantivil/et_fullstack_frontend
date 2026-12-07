import { Link } from "react-router-dom";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import ListaProductos from "../components/ListaProductos.jsx";
import { favoritosApi } from "../services/api.js";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useCarga } from "../hooks.js";

/* Lista de deseos del usuario (microservicio de Favoritos, GET /favoritos). */
export default function MisFavoritos() {
    const { agregar } = useCarrito();
    const { datos, cargando, error } = useCarga(() => favoritosApi.listar());
    return (
        <div className="container py-4">
            <h1 className="mb-2">Mis favoritos</h1>
            <p className="text-body-secondary mb-4">Los juegos que marcaste con ♥ en su detalle.</p>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <ListaProductos productos={datos} onAgregar={(p) => agregar(p)}
                    vacio={<>Aún no tienes favoritos. <Link to="/productos">Explora el catálogo</Link>.</>} />
            )}
        </div>
    );
}
