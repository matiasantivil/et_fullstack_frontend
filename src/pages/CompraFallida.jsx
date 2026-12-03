import { Link, useLocation } from "react-router-dom";

export default function CompraFallida() {
    const mensaje = useLocation().state?.mensaje;
    return (
        <div className="container py-5">
            <div className="alert alert-danger" role="alert">
                <h1 className="h3">No se pudo completar el pago</h1>
                <p className="mb-0">{mensaje || "Ocurrió un problema al procesar tu compra."}</p>
            </div>
            <p>Tu carrito se mantiene intacto. Revisa las cantidades e inténtalo nuevamente.</p>
            <div className="d-flex gap-2">
                <Link to="/carrito" className="btn btn-primary">Volver al carrito</Link>
                <Link to="/productos" className="btn btn-outline-secondary">Ver productos</Link>
            </div>
        </div>
    );
}
