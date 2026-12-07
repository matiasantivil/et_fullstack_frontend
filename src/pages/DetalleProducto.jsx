import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Precio from "../components/Precio.jsx";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import ListaProductos from "../components/ListaProductos.jsx";
import Resenas from "../components/Resenas.jsx";
import BotonFavorito from "../components/BotonFavorito.jsx";
import { productosApi } from "../services/api.js";
import { useCarrito } from "../context/CarritoContext.jsx";
import { topePara } from "../utils/carrito.js";
import { useCarga } from "../hooks.js";

export default function DetalleProducto() {
    const { id } = useParams();
    const { agregar } = useCarrito();
    const [cantidad, setCantidad] = useState(1);
    const producto = useCarga(() => productosApi.obtener(id), [id]);
    const todos = useCarga(() => productosApi.listar());

    if (producto.cargando) return <div className="container"><Cargando /></div>;
    if (producto.error) return <div className="container py-4"><Alerta tipo="danger">{producto.error}</Alerta><Link to="/productos">← Volver a productos</Link></div>;

    const p = producto.datos;
    const agotado = p.stock <= 0;
    const relacionados = (todos.datos ?? []).filter((x) => x.id !== p.id && x.categoria?.id === p.categoria?.id).slice(0, 4);

    return (
        <div className="container py-4">
            <nav aria-label="Ruta de navegación">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/">Inicio</Link></li>
                    <li className="breadcrumb-item"><Link to="/productos">Productos</Link></li>
                    <li className="breadcrumb-item active" aria-current="page">{p.nombre}</li>
                </ol>
            </nav>
            <div className="row g-4 mb-5">
                <div className="col-md-6">
                    <img src={p.imagen || "/img/logo.svg"} alt={`Portada de ${p.nombre}`} className="img-fluid detalle-imagen" />
                </div>
                <div className="col-md-6">
                    <span className="badge text-bg-secondary mb-2">{p.categoria?.nombre}</span>
                    <h1>{p.nombre}</h1>
                    <Precio producto={p} />
                    <p>{p.descripcion}</p>
                    <p>Código: <strong>{p.codigo}</strong> · {agotado
                        ? <span className="badge text-bg-danger">Agotado</span>
                        : <>Stock disponible: <strong>{p.stock}</strong></>}</p>
                    <div className="d-flex flex-wrap align-items-end gap-2 mb-3">
                        <div>
                            <label htmlFor="cantidad" className="form-label">Cantidad</label>
                            <input id="cantidad" type="number" className="form-control" min="1" max={topePara(p)} value={cantidad}
                                disabled={agotado} onChange={(e) => setCantidad(Number(e.target.value))} />
                        </div>
                        <button type="button" className="btn btn-primary" disabled={agotado || cantidad < 1}
                            onClick={() => agregar(p, cantidad)}>Añadir al carrito</button>
                        <BotonFavorito productoId={p.id} />
                    </div>
                    <Link to="/productos">← Volver a productos</Link>
                </div>
            </div>
            <Resenas productoId={p.id} />
            {relacionados.length > 0 && (
                <section aria-labelledby="titulo-relacionados">
                    <h2 id="titulo-relacionados" className="h3 mb-3">También te puede gustar</h2>
                    <ListaProductos productos={relacionados} onAgregar={(x) => agregar(x)} />
                </section>
            )}
        </div>
    );
}
