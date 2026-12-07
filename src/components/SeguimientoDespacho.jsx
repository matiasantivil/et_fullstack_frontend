import Alerta from "./Alerta.jsx";
import Cargando from "./Cargando.jsx";
import { despachosApi } from "../services/api.js";
import { useCarga } from "../hooks.js";

/* Etapas del envío de una orden (microservicio de Despachos, GET /despachos/orden/{id}). */
export default function SeguimientoDespacho({ ordenId, version = 0 }) {
    const { datos, cargando, error } = useCarga(() => despachosApi.seguimiento(ordenId), [ordenId, version]);
    if (cargando) return <Cargando texto="Cargando seguimiento…" />;
    if (error) return <Alerta tipo="danger">{error}</Alerta>;
    return (
        <div className="seguimiento" data-testid={`seguimiento-${ordenId}`}>
            <ol className="list-unstyled d-flex flex-wrap gap-3 mb-2">
                {datos.etapas.map((e) => (
                    <li key={e.nombre} className={e.completada ? "text-success" : "text-body-secondary"}>
                        <span aria-hidden="true">{e.completada ? "●" : "○"}</span> {e.nombre}
                        <span className="visually-hidden">{e.completada ? " (completada)" : " (pendiente)"}</span>
                    </li>
                ))}
            </ol>
            {datos.empresa
                ? <p className="small mb-0">Enviado por <strong>{datos.empresa}</strong> · Código de seguimiento <strong>{datos.codigoSeguimiento}</strong>
                    {datos.fechaEstimada && <> · Llegada estimada {datos.fechaEstimada}</>}</p>
                : <p className="small text-body-secondary mb-0">{datos.metodoEntrega === "RETIRO_TIENDA" ? "Retiro en tienda PixelZone Concepción." : "Aún sin datos del transportista."}</p>}
        </div>
    );
}
