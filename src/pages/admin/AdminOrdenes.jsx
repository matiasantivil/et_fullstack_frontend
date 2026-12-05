import { useState } from "react";
import { Link } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { ordenesApi } from "../../services/api.js";
import { COLOR_ESTADO, formatearFecha, formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";
import { ESTADOS_ORDEN } from "../../utils/estados.js";

export { COLOR_ESTADO };

/* Filtra órdenes por estado y por texto (cliente, correo o N° de orden). Función pura para poder probarla. */
export function filtrarOrdenes(ordenes, estado, texto) {
    const busqueda = texto.trim().toLowerCase();
    return ordenes.filter((o) => (!estado || o.estado === estado) &&
        (!busqueda || String(o.id) === busqueda || o.cliente.toLowerCase().includes(busqueda) || o.correo.toLowerCase().includes(busqueda)));
}

export default function AdminOrdenes() {
    const { datos, cargando, error } = useCarga(() => ordenesApi.listar());
    const [estado, setEstado] = useState("");
    const [texto, setTexto] = useState("");
    const lista = filtrarOrdenes(datos ?? [], estado, texto);
    return (
        <>
            <h1 className="mb-3">Órdenes</h1>
            <form className="row g-2 mb-3" role="search" onSubmit={(e) => e.preventDefault()}>
                <div className="col-md-7">
                    <label htmlFor="buscar-orden" className="form-label">Buscar</label>
                    <input id="buscar-orden" type="search" className="form-control" placeholder="Cliente, correo o N° de orden"
                        value={texto} onChange={(e) => setTexto(e.target.value)} />
                </div>
                <div className="col-md-5">
                    <label htmlFor="filtro-estado" className="form-label">Estado</label>
                    <select id="filtro-estado" className="form-select" value={estado} onChange={(e) => setEstado(e.target.value)}>
                        <option value="">Todos</option>
                        {ESTADOS_ORDEN.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                </div>
            </form>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <div className="table-responsive">
                    <table className="table table-hover align-middle tabla-apilada">
                        <thead><tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Total</th><th>Estado</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
                        <tbody>
                            {lista.length === 0 && <tr><td colSpan="7">No hay órdenes con esos filtros.</td></tr>}
                            {lista.map((o) => (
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
