import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { ordenesApi } from "../services/api.js";
import { COLOR_ESTADO, formatearFecha, formatearPrecio } from "../utils/formato.js";
import { useCarga } from "../hooks.js";

export default function MisCompras() {
    const { datos, cargando, error } = useCarga(() => ordenesApi.mias());
    return (
        <div className="container py-4">
            <h1 className="mb-4">Mis compras</h1>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos?.length === 0 && <p>Aún no tienes compras.</p>}
            {datos?.map((o) => (
                <div className="card p-3 mb-3" key={o.id}>
                    <h2 className="h5">Orden N° {o.id} · <span className={`badge text-bg-${COLOR_ESTADO[o.estado]}`}>{o.estado}</span></h2>
                    <p className="text-body-secondary mb-2">{formatearFecha(o.fecha)}</p>
                    <ul className="mb-2">{o.detalles.map((d) => <li key={d.productoId}>{d.nombre} × {d.cantidad}</li>)}</ul>
                    <strong>Total: {formatearPrecio(o.total)}</strong>
                </div>
            ))}
        </div>
    );
}
