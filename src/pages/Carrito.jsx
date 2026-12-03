import { Link, useNavigate } from "react-router-dom";
import { useCarrito } from "../context/CarritoContext.jsx";
import { formatearPrecio } from "../utils/formato.js";

export default function Carrito() {
    const { lineas, total, cambiarCantidad, quitar, vaciar } = useCarrito();
    const navegar = useNavigate();

    return (
        <div className="container py-4">
            <h1 className="mb-4">Carrito de compras</h1>
            {lineas.length === 0 ? (
                <div className="card p-4 text-center carrito-vacio" data-testid="carrito-vacio">
                    <p className="h5 mb-2">Tu carrito está vacío.</p>
                    <p className="text-body-secondary mb-3">Los juegos que agregues aparecerán aquí.</p>
                    <Link to="/productos" className="btn btn-primary align-self-center">Ver productos</Link>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table align-middle tabla-apilada">
                        <thead>
                            <tr><th scope="col">Producto</th><th scope="col">Precio</th><th scope="col">Cantidad</th><th scope="col">Subtotal</th><th scope="col"><span className="visually-hidden">Acciones</span></th></tr>
                        </thead>
                        <tbody>
                            {lineas.map((l) => (
                                <tr key={l.id}>
                                    <td className="celda-titulo">
                                        <div className="d-flex align-items-center gap-2">
                                            <img src={l.imagen || "/img/logo.svg"} alt="" className="miniatura" />
                                            <Link to={`/productos/${l.id}`}>{l.nombre}</Link>
                                        </div>
                                    </td>
                                    <td data-label="Precio">{formatearPrecio(l.precio)}</td>
                                    <td data-label="Cantidad">
                                        <div className="btn-group" role="group" aria-label={`Cantidad de ${l.nombre}`}>
                                            <button type="button" className="btn btn-outline-secondary btn-sm" aria-label={`Quitar una unidad de ${l.nombre}`}
                                                onClick={() => (l.cantidad === 1 ? quitar(l.id) : cambiarCantidad(l.id, l.cantidad - 1))}>−</button>
                                            <span className="btn btn-sm disabled" aria-live="polite">{l.cantidad}</span>
                                            <button type="button" className="btn btn-outline-secondary btn-sm" aria-label={`Agregar una unidad de ${l.nombre}`}
                                                onClick={() => cambiarCantidad(l.id, l.cantidad + 1)}>+</button>
                                        </div>
                                    </td>
                                    <td data-label="Subtotal">{formatearPrecio(l.precio * l.cantidad)}</td>
                                    <td className="celda-acciones"><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => quitar(l.id)}>Eliminar</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">
                <p className={`h4 mb-0${lineas.length === 0 ? " invisible" : ""}`}>Total: <span className="precio" data-testid="total-carrito">{formatearPrecio(total).replace("GRATIS", "$0")}</span></p>
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary" disabled={lineas.length === 0} onClick={vaciar}>Vaciar carrito</button>
                    <button type="button" className="btn btn-primary" disabled={lineas.length === 0} onClick={() => navegar("/checkout")}>Ir a pagar</button>
                </div>
            </div>
        </div>
    );
}
