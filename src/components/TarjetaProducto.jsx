import { Link } from "react-router-dom";
import Precio from "./Precio.jsx";

/* Tarjeta de un producto del catálogo. Recibe el producto y qué hacer al agregarlo. */
export default function TarjetaProducto({ producto, onAgregar }) {
    const agotado = producto.stock <= 0;
    const enlace = `/productos/${producto.id}`;
    return (
        <article className="card card-producto h-100">
            <Link to={enlace}>
                <img src={producto.imagen || "/img/logo.svg"} className="card-img-top" alt={`Portada de ${producto.nombre}`} loading="lazy" />
            </Link>
            <div className="card-body d-flex flex-column">
                <span className="badge text-bg-secondary align-self-start mb-2">{producto.categoria?.nombre}</span>
                <h3 className="card-title h5"><Link to={enlace}>{producto.nombre}</Link></h3>
                <Precio producto={producto} />
                {agotado && <span className="badge text-bg-danger align-self-start">Agotado</span>}
                <button type="button" className="btn btn-primary mt-auto" disabled={agotado} onClick={() => onAgregar(producto)}>
                    {agotado ? "Sin stock" : "Añadir al carrito"}
                </button>
            </div>
        </article>
    );
}
