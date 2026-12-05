import { useState } from "react";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { mensajeDeError, ordenesApi } from "../services/api.js";
import { formatearFecha, formatearPrecio } from "../utils/formato.js";
import { textoMetodo } from "../utils/entrega.js";
import { COLOR_ESTADO, puedeCancelar } from "../utils/estados.js";
import { useCarga } from "../hooks.js";

/* Historial de compras del cliente. Puede cancelar una orden mientras no haya sido enviada. */
export default function MisCompras() {
    const { datos, cargando, error, recargar } = useCarga(() => ordenesApi.mias());
    const [mensaje, setMensaje] = useState(null);

    const cancelar = async (orden) => {
        if (!window.confirm(`¿Cancelar la orden N° ${orden.id}? Los productos vuelven al stock.`)) return;
        try {
            await ordenesApi.cancelar(orden.id);
            setMensaje({ tipo: "success", texto: `La orden N° ${orden.id} fue cancelada.` });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    return (
        <div className="container py-4">
            <h1 className="mb-4">Mis compras</h1>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            {datos?.length === 0 && <p>Aún no tienes compras.</p>}
            {datos?.map((o) => (
                <div className="card p-3 mb-3" key={o.id}>
                    <h2 className="h5">Orden N° {o.id} · <span className={`badge text-bg-${COLOR_ESTADO[o.estado] ?? "info"}`}>{o.estado}</span></h2>
                    <p className="text-body-secondary mb-2">{formatearFecha(o.fecha)} · {textoMetodo(o.metodoEntrega)}</p>
                    <ul className="mb-2">{o.detalles.map((d) => <li key={d.productoId}>{d.nombre} × {d.cantidad}</li>)}</ul>
                    {o.costoEnvio != null && Number(o.costoEnvio) > 0 && <p className="mb-1">Envío: {formatearPrecio(o.costoEnvio)}</p>}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <strong>Total: {formatearPrecio(o.total)}</strong>
                        {puedeCancelar(o) && (
                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => cancelar(o)}>Cancelar orden</button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
