import { Link, useLocation } from "react-router-dom";
import { cerrarOracion, formatearFecha, formatearPrecio } from "../utils/formato.js";

export default function CompraExitosa() {
    const orden = useLocation().state?.orden;
    return (
        <div className="container py-5">
            <div className="alert alert-success" role="status">
                <h1 className="h3">¡Compra realizada con éxito!</h1>
                {orden ? <p className="mb-0">Tu orden N° <strong>{orden.id}</strong> fue pagada el {cerrarOracion(formatearFecha(orden.fecha))}</p>
                    : <p className="mb-0">Tu compra fue registrada.</p>}
            </div>
            {orden && (
                <div className="table-responsive">
                    <table className="table">
                        <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
                        <tbody>
                            {orden.detalles.map((d) => (
                                <tr key={d.productoId}><td>{d.nombre}</td><td>{d.cantidad}</td><td>{formatearPrecio(d.precioUnitario)}</td><td>{formatearPrecio(d.subtotal)}</td></tr>
                            ))}
                        </tbody>
                        <tfoot><tr><th colSpan="3">Total pagado</th><th>{formatearPrecio(orden.total)}</th></tr></tfoot>
                    </table>
                    <p>Envío a: {orden.direccionEnvio}, {orden.comuna}</p>
                </div>
            )}
            <div className="d-flex gap-2">
                <Link to="/productos" className="btn btn-primary">Seguir comprando</Link>
                <Link to="/mis-compras" className="btn btn-outline-secondary">Ver mis compras</Link>
            </div>
        </div>
    );
}
