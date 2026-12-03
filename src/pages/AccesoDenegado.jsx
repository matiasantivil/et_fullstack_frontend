import { Link } from "react-router-dom";

export default function AccesoDenegado() {
    return (
        <div className="container py-5">
            <h1>Acceso denegado</h1>
            <p>Tu tipo de usuario no tiene permiso para ver esta sección.</p>
            <Link to="/" className="btn btn-primary">Volver al inicio</Link>
        </div>
    );
}
