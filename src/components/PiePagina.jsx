import { Link } from "react-router-dom";

export default function PiePagina() {
    return (
        <footer className="pie mt-5 py-4">
            <div className="container d-flex flex-column flex-md-row justify-content-between gap-2">
                <p className="mb-0">© {new Date().getFullYear()} PixelZone · Tienda de videojuegos digitales</p>
                <nav aria-label="Enlaces del pie" className="d-flex gap-3">
                    <Link to="/nosotros">Nosotros</Link>
                    <Link to="/blog">Blog</Link>
                    <Link to="/contacto">Contacto</Link>
                </nav>
            </div>
        </footer>
    );
}
