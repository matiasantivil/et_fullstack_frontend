import { Link } from "react-router-dom";

export default function NoEncontrado() {
    return (
        <div className="container py-5">
            <h1>Página no encontrada</h1>
            <p>La dirección que buscas no existe.</p>
            <Link to="/" className="btn btn-primary">Volver al inicio</Link>
        </div>
    );
}
