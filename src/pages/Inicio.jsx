import { Link } from "react-router-dom";
import ListaProductos from "../components/ListaProductos.jsx";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { productosApi } from "../services/api.js";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useCarga } from "../hooks.js";

export default function Inicio() {
    const { agregar } = useCarrito();
    const { datos, cargando, error } = useCarga(() => productosApi.listar());
    const destacados = (datos ?? []).filter((p) => p.stock > 0).slice(0, 4);

    return (
        <div className="container py-4">
            <section className="hero p-4 p-md-5 mb-5 row align-items-center g-4">
                <div className="col-md-7">
                    <h1 className="display-5 fw-bold">Tu próxima aventura empieza aquí</h1>
                    <p className="lead">Juegos digitales para PC y consolas, con entrega inmediata de tu clave y ofertas cada semana.</p>
                    <div className="d-flex flex-wrap gap-2">
                        <Link to="/productos" className="btn btn-primary btn-lg">Ver catálogo</Link>
                        <Link to="/ofertas" className="btn btn-outline-info btn-lg">Ofertas</Link>
                    </div>
                </div>
                <div className="col-md-5 text-center">
                    <img src="/img/hero.svg" alt="Control de videojuegos con luces de neón" className="img-fluid" />
                </div>
            </section>

            <section aria-labelledby="titulo-destacados">
                <h2 id="titulo-destacados" className="mb-3">Productos destacados</h2>
                {cargando && <Cargando />}
                <Alerta tipo="danger">{error}</Alerta>
                {datos && <ListaProductos productos={destacados} onAgregar={(p) => agregar(p)} />}
            </section>
        </div>
    );
}
