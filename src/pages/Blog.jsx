import { Link, useParams } from "react-router-dom";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { blogApi } from "../services/api.js";
import { useCarga } from "../hooks.js";

/* "2026-11-18" → "18 de noviembre de 2026" (la API entrega la fecha en ISO). */
export function fechaArticulo(iso) {
    if (!iso) return "";
    const [a, m, d] = iso.split("-").map(Number);
    return new Date(a, m - 1, d).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });
}

function Articulo({ slug }) {
    const { datos: articulo, cargando, error } = useCarga(() => blogApi.obtener(slug), [slug]);
    if (cargando) return <div className="container"><Cargando /></div>;
    if (error) return <div className="container py-4"><Alerta tipo="danger">{error}</Alerta><Link to="/blog">← Volver al blog</Link></div>;
    return (
        <article className="container py-4 contenedor-medio">
            <h1>{articulo.titulo}</h1>
            <p className="text-body-secondary">{fechaArticulo(articulo.fecha)} · Equipo PixelZone</p>
            <img src={articulo.imagen || "/img/logo.svg"} alt={`Imagen del artículo ${articulo.titulo}`} className="img-fluid rounded mb-4" />
            <p>{articulo.intro}</p>
            {articulo.subtitulo && <h2 className="h4">{articulo.subtitulo}</h2>}
            {articulo.puntos?.length > 0 && <ul>{articulo.puntos.map((p) => <li key={p}>{p}</li>)}</ul>}
            {articulo.cierreTitulo && <h2 className="h4">{articulo.cierreTitulo}</h2>}
            <p>{articulo.cierre}</p>
            <Link to="/blog">← Volver al blog</Link>
        </article>
    );
}

/* Blog de la tienda: los artículos vienen del microservicio de Blog (GET /blog y GET /blog/{slug}). */
export default function Blog() {
    const { slug } = useParams();
    const { datos, cargando, error } = useCarga(() => (slug ? Promise.resolve([]) : blogApi.listar()), [slug]);
    if (slug) return <Articulo slug={slug} />;

    return (
        <div className="container py-4">
            <h1>Blog</h1>
            <p className="text-body-secondary mb-4">Noticias, datos curiosos y recomendaciones del equipo PixelZone.</p>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos?.length === 0 && <p>Aún no hay artículos publicados.</p>}
            <div className="row g-4">
                {datos?.map((a) => (
                    <div className="col-md-6" key={a.slug}>
                        <article className="card h-100">
                            <img src={a.imagen || "/img/logo.svg"} alt={`Imagen del artículo ${a.titulo}`} className="card-img-top" />
                            <div className="card-body">
                                <h2 className="h4"><Link to={`/blog/${a.slug}`}>{a.titulo}</Link></h2>
                                <p className="small text-body-secondary mb-2">{fechaArticulo(a.fecha)}</p>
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
