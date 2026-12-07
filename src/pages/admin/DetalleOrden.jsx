import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import PagosOrden from "../../components/PagosOrden.jsx";
import SeguimientoDespacho from "../../components/SeguimientoDespacho.jsx";
import FormDespacho from "../../components/FormDespacho.jsx";
import { ordenesApi, mensajeDeError } from "../../services/api.js";
import { COLOR_ESTADO, formatearFecha, formatearPrecio } from "../../utils/formato.js";
import { siguientesEstados } from "../../utils/estados.js";
import { textoMetodo } from "../../utils/entrega.js";

const ACCION_ESTADO = {
    ENVIADA: { texto: "Marcar como enviada", clase: "btn-primary" },
    ENTREGADA: { texto: "Marcar como entregada", clase: "btn-primary" },
    RECHAZADA: { texto: "Rechazar", clase: "btn-outline-danger" },
};
import { useCarga } from "../../hooks.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function DetalleOrden() {
    const { id } = useParams();
    const puedeCambiar = useAuth().rol === "ADMINISTRADOR";
    const { datos: orden, cargando, error, recargar } = useCarga(() => ordenesApi.obtener(id), [id]);
    const [mensaje, setMensaje] = useState(null);
    const [versionDespacho, setVersionDespacho] = useState(0);

    const cambiarEstado = async (estado) => {
        try {
            await ordenesApi.cambiarEstado(id, estado);
            setMensaje({ tipo: "success", texto: `La orden quedó ${estado}.` });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    if (cargando) return <Cargando />;
    if (error) return <Alerta tipo="danger">{error}</Alerta>;

    return (
        <>
            <h1 className="mb-3">Orden N° {orden.id} <span className={`badge text-bg-${COLOR_ESTADO[orden.estado]} fs-6 align-middle`}>{orden.estado}</span></h1>
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            <dl className="row">
                <dt className="col-sm-3">Fecha</dt><dd className="col-sm-9">{formatearFecha(orden.fecha)}</dd>
                <dt className="col-sm-3">Cliente</dt><dd className="col-sm-9">{orden.cliente} ({orden.correo})</dd>
                <dt className="col-sm-3">Entrega</dt><dd className="col-sm-9">{textoMetodo(orden.metodoEntrega)}</dd>
                <dt className="col-sm-3">Dirección</dt><dd className="col-sm-9">{orden.direccionEnvio}, {orden.comuna}</dd>
            </dl>
            <div className="table-responsive">
                <table className="table">
                    <thead><tr><th>Código</th><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr></thead>
                    <tbody>
                        {orden.detalles.map((d) => (
                            <tr key={d.productoId}><td>{d.codigo}</td><td>{d.nombre}</td><td>{d.cantidad}</td><td>{formatearPrecio(d.precioUnitario)}</td><td>{formatearPrecio(d.subtotal)}</td></tr>
                        ))}
                    </tbody>
                    <tfoot>
                        {Number(orden.descuento) > 0 && <tr><td colSpan="4">Descuento (cupón {orden.codigoCupon})</td><td>−{formatearPrecio(orden.descuento)}</td></tr>}
                        {orden.costoEnvio != null && <tr><td colSpan="4">Envío</td><td>{Number(orden.costoEnvio) === 0 ? "Gratis" : formatearPrecio(orden.costoEnvio)}</td></tr>}
                        <tr><th colSpan="4">Total</th><th>{formatearPrecio(orden.total)}</th></tr>
                    </tfoot>
                </table>
            </div>
            <section aria-labelledby="titulo-pagos" className="mb-4">
                <h2 id="titulo-pagos" className="h4">Pagos</h2>
                <PagosOrden ordenId={orden.id} puedeReembolsar={puedeCambiar} ordenAnulada={["CANCELADA", "RECHAZADA"].includes(orden.estado)} />
            </section>
            <section aria-labelledby="titulo-despacho" className="mb-4">
                <h2 id="titulo-despacho" className="h4">Despacho</h2>
                <SeguimientoDespacho ordenId={orden.id} version={versionDespacho} />
                {puedeCambiar && orden.metodoEntrega !== "RETIRO_TIENDA" && !["CANCELADA", "RECHAZADA"].includes(orden.estado) && (
                    <div className="mt-3"><FormDespacho ordenId={orden.id} onGuardado={() => setVersionDespacho((v) => v + 1)} /></div>
                )}
            </section>
            <div className="d-flex flex-wrap gap-2">
                {puedeCambiar && siguientesEstados(orden.estado).map((estado) => (
                    <button key={estado} type="button" className={`btn ${ACCION_ESTADO[estado].clase}`} onClick={() => cambiarEstado(estado)}>
                        {ACCION_ESTADO[estado].texto}
                    </button>
                ))}
                <Link to="/admin/ordenes" className="btn btn-outline-secondary">← Volver a órdenes</Link>
            </div>
        </>
    );
}
