import { useState } from "react";
import Alerta from "./Alerta.jsx";
import Cargando from "./Cargando.jsx";
import { mensajeDeError, pagosApi } from "../services/api.js";
import { TEXTO_MEDIO_PAGO, formatearFecha, formatearPrecio } from "../utils/formato.js";
import { useCarga } from "../hooks.js";

const COLOR_PAGO = { APROBADO: "success", RECHAZADO: "danger", REEMBOLSADO: "secondary" };

/*
 * Pagos de una orden (microservicio de Pagos). El ADMINISTRADOR puede reembolsar un pago
 * aprobado cuando la orden ya fue cancelada o rechazada.
 */
export default function PagosOrden({ ordenId, puedeReembolsar, ordenAnulada }) {
    const { datos, cargando, error, recargar } = useCarga(() => pagosApi.deOrden(ordenId), [ordenId]);
    const [mensaje, setMensaje] = useState(null);

    const reembolsar = async (pago) => {
        try {
            await pagosApi.reembolsar(pago.id);
            setMensaje({ tipo: "success", texto: `Se reembolsaron ${formatearPrecio(pago.monto)} al cliente.` });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    if (cargando) return <Cargando texto="Cargando pagos…" />;
    return (
        <>
            <Alerta tipo="danger">{error}</Alerta>
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            {datos?.length === 0 && <p className="text-body-secondary">La orden no tiene pagos registrados.</p>}
            {datos?.length > 0 && (
                <div className="table-responsive"><table className="table">
                    <thead><tr><th>Fecha</th><th>Medio</th><th>Monto</th><th>Estado</th><th>Autorización</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
                    <tbody>
                        {datos.map((p) => (
                            <tr key={p.id}>
                                <td>{formatearFecha(p.fecha)}</td>
                                <td>{TEXTO_MEDIO_PAGO[p.medio] ?? p.medio}{p.ultimosDigitos && ` ···· ${p.ultimosDigitos}`}</td>
                                <td>{formatearPrecio(p.monto)}</td>
                                <td><span className={`badge text-bg-${COLOR_PAGO[p.estado] ?? "info"}`}>{p.estado}</span></td>
                                <td>{p.codigoAutorizacion ?? "—"}</td>
                                <td>{puedeReembolsar && ordenAnulada && p.estado === "APROBADO" && (
                                    <button type="button" className="btn btn-sm btn-outline-warning" onClick={() => reembolsar(p)}>Reembolsar</button>
                                )}</td>
                            </tr>
                        ))}
                    </tbody>
                </table></div>
            )}
        </>
    );
}
