import { Link } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { ordenesApi } from "../../services/api.js";
import { formatearFecha, formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

export const COLOR_ESTADO = { PAGADA: "success", ENVIADA: "info", RECHAZADA: "danger" };

export default function AdminOrdenes() {
    const { datos, cargando, error } = useCarga(() => ordenesApi.listar());
    return (
        <>
            <h1 className="mb-3">Órdenes</h1>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Total</th><th>Estado</th><th /></tr></thead>
                        <tbody>
                            {datos.map((o) => (
                                <tr key={o.id}>
                                    <td>{o.id}</td>
                                    <td>{formatearFecha(o.fecha)}</td>
                                    <td>{o.cliente}<br /><small className="text-body-secondary">{o.correo}</small></td>
                                    <td>{o.detalles.reduce((t, d) => t + d.cantidad, 0)}</td>
                                    <td>{formatearPrecio(o.total)}</td>
                                    <td><span className={`badge text-bg-${COLOR_ESTADO[o.estado]}`}>{o.estado}</span></td>
                                    <td><Link to={`/admin/ordenes/${o.id}`} className="btn btn-sm btn-outline-info">Ver detalle</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
