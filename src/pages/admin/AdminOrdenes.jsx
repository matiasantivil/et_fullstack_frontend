import { Link } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { ordenesApi } from "../../services/api.js";
import { COLOR_ESTADO, formatearFecha, formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

export default function AdminOrdenes() {
    const { datos, cargando, error } = useCarga(() => ordenesApi.listar());
    return (
        <>
            <h1 className="mb-3">Órdenes</h1>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <div className="table-responsive">
                    <table className="table table-hover align-middle tabla-apilada">
                        <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Total</th><th>Estado</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
                        <tbody>
                            {datos.map((o) => (
                                <tr key={o.id}>
                                    <td className="celda-titulo"><span><span className="d-md-none">Orden N° </span>{o.id}</span></td>
                                    <td data-label="Fecha">{formatearFecha(o.fecha)}</td>
                                    <td data-label="Cliente"><span>{o.cliente}<br /><small className="text-body-secondary">{o.correo}</small></span></td>
                                    <td data-label="Productos">{o.detalles.reduce((t, d) => t + d.cantidad, 0)}</td>
                                    <td data-label="Total">{formatearPrecio(o.total)}</td>
                                    <td data-label="Estado"><span className={`badge text-bg-${COLOR_ESTADO[o.estado]}`}>{o.estado}</span></td>
                                    <td className="celda-acciones"><Link to={`/admin/ordenes/${o.id}`} className="btn btn-sm btn-outline-info">Ver detalle</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
