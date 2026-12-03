import { Link, useParams } from "react-router-dom";
import { ARTICULOS } from "../data/articulos.js";

function Articulo({ articulo }) {
    return (
        <article className="container py-4 contenedor-medio">
            <h1>{articulo.titulo}</h1>
            <p className="text-body-secondary">{articulo.fecha} · Equipo PixelZone</p>
            <img src={articulo.imagen || "/img/logo.svg"} alt={`Imagen del artículo ${articulo.titulo}`} className="img-fluid rounded mb-4" />
            <p>{articulo.intro}</p>
            <h2 className="h4">{articulo.subtitulo}</h2>
            <ul>{articulo.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
            <h2 className="h4">{articulo.cierreTitulo}</h2>
            <p>{articulo.cierre}</p>
            <Link to="/blog">← Volver al blog</Link>
        </article>
    );
}

export default function Blog() {
    const { slug } = useParams();
    const articulo = ARTICULOS.find((a) => a.slug === slug);
    if (slug && articulo) return <Articulo articulo={articulo} />;

    return (
        <div className="container py-4">
            <h1>Blog</h1>
            <p className="text-body-secondary mb-4">Noticias, datos curiosos y recomendaciones del equipo PixelZone.</p>
            <div className="row g-4">
                {ARTICULOS.map((a) => (
                    <div className="col-md-6" key={a.slug}>
                        <article className="card h-100">
                            <img src={a.imagen || "/img/logo.svg"} alt={`Imagen del artículo ${a.titulo}`} className="card-img-top" />
                            <div className="card-body">
                                <h2 className="h4"><Link to={`/blog/${a.slug}`}>{a.titulo}</Link></h2>
                                <p>{a.resumen}</p>
                                <Link to={`/blog/${a.slug}`} className="btn btn-primary btn-sm">Leer más</Link>
                            </div>
                        </article>
                    </div>
                ))}
            </div>
        </div>
    );
}
