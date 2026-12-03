import { Link } from "react-router-dom";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { categoriasApi, productosApi } from "../services/api.js";
import { useCarga } from "../hooks.js";

export default function Categorias() {
    const categorias = useCarga(() => categoriasApi.listar());
    const productos = useCarga(() => productosApi.listar());
    const contar = (id) => (productos.datos ?? []).filter((p) => p.categoria?.id === id).length;

    return (
        <div className="container py-4">
            <h1 className="mb-4">Categorías</h1>
            {categorias.cargando && <Cargando />}
            <Alerta tipo="danger">{categorias.error}</Alerta>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
                {(categorias.datos ?? []).map((c) => (
                    <div className="col" key={c.id}>
                        <Link to={`/productos?categoria=${c.id}`} className="card h-100 text-decoration-none p-4 text-center">
                            <h2 className="h4 text-body">{c.nombre}</h2>
                            <p className="mb-0 text-body-secondary">{contar(c.id)} juego(s)</p>
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
