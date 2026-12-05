import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Campo from "../components/Campo.jsx";
import SelectorRegionComuna from "../components/SelectorRegionComuna.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { authApi, ordenesApi, mensajeDeError } from "../services/api.js";
import { formatearPrecio } from "../utils/formato.js";
import { METODOS_ENTREGA, costoEnvio, faltaParaEnvioGratis } from "../utils/entrega.js";
import { recolectarErrores, validarSelect, validarTexto } from "../utils/validaciones.js";
import { useValidacion } from "../hooks.js";

export const validarEntrega = (f) => recolectarErrores({
    direccion: () => validarTexto(f.direccion, { campo: "Dirección", max: 300 }),
    regionId: () => validarSelect(f.regionId, "una región"),
    comunaId: () => validarSelect(f.comunaId, "una comuna"),
});

export default function Checkout() {
    const { usuario } = useAuth();
    const { lineas, total, vaciar } = useCarrito();
    const navegar = useNavigate();
    const [form, setForm] = useState({ direccion: "", regionId: "", comunaId: "" });
    const [metodoEntrega, setMetodoEntrega] = useState("DESPACHO");
    const [enviando, setEnviando] = useState(false);
    const { errores, onBlur, validarTodo } = useValidacion(form, validarEntrega);

    // Precarga la dirección registrada del cliente.
    useEffect(() => {
        authApi.perfil().then((p) => setForm({
            direccion: p.direccion ?? "", regionId: p.regionId ?? "", comunaId: p.comunaId ?? "",
        })).catch(() => {});
    }, []);

    const envio = costoEnvio(metodoEntrega, total);
    const totalAPagar = total + envio;
    const pesos = (valor) => formatearPrecio(valor).replace("GRATIS", "$0");

    if (lineas.length === 0) {
        return <div className="container py-4"><h1>Finalizar compra</h1><p>Tu carrito está vacío. <Link to="/productos">Ver productos</Link></p></div>;
    }

    const pagar = async (e) => {
        e.preventDefault();
        if (!validarTodo()) return;

        setEnviando(true);
        try {
            const orden = await ordenesApi.crear({
                items: lineas.map((l) => ({ productoId: l.id, cantidad: l.cantidad })),
                direccionEnvio: form.direccion.trim(),
                comunaId: Number(form.comunaId),
                metodoEntrega,
            });
            vaciar();
            navegar("/compra-exitosa", { state: { orden } });
        } catch (error) {
            navegar("/compra-fallida", { state: { mensaje: mensajeDeError(error) } });
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="container py-4">
            <h1 className="mb-4">Finalizar compra</h1>
            <div className="row g-4">
                <form className="col-lg-7" noValidate onSubmit={pagar} onBlur={onBlur}>
                    <h2 className="h4">Datos del cliente</h2>
                    <p className="mb-1"><strong>{usuario.nombre} {usuario.apellidos}</strong></p>
                    <p className="text-body-secondary">{usuario.correo}</p>
                    <fieldset className="mt-4">
                        <legend className="h4">Opciones de entrega</legend>
                        {METODOS_ENTREGA.map((m) => (
                            <div className="form-check mb-2" key={m.valor}>
                                <input className="form-check-input" type="radio" name="metodoEntrega" id={`entrega-${m.valor}`}
                                    value={m.valor} checked={metodoEntrega === m.valor} onChange={() => setMetodoEntrega(m.valor)} />
                                <label className="form-check-label" htmlFor={`entrega-${m.valor}`}>
                                    <strong>{m.texto}</strong> · {pesos(costoEnvio(m.valor, total))}
                                    <small className="d-block text-body-secondary">{m.detalle}</small>
                                </label>
                            </div>
                        ))}
                        {metodoEntrega === "DESPACHO" && faltaParaEnvioGratis(total) > 0 && (
                            <p className="small text-info mb-0">Te faltan {pesos(faltaParaEnvioGratis(total))} para tener despacho gratis.</p>
                        )}
                    </fieldset>
                    <h2 className="h4 mt-4">{metodoEntrega === "DESPACHO" ? "Dirección de entrega" : "Dirección de facturación"}</h2>
                    <Campo id="direccion" etiqueta="Dirección" value={form.direccion} error={errores.direccion} maxLength={300}
                        autoComplete="street-address" onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
                    <SelectorRegionComuna regionId={form.regionId} comunaId={form.comunaId} errores={errores}
                        onCambiar={(rc) => setForm({ ...form, ...rc })} />
                    <button type="submit" className="btn btn-primary btn-lg" disabled={enviando}>
                        {enviando ? "Procesando pago…" : `Pagar ahora ${pesos(totalAPagar)}`}
                    </button>
                </form>
                <aside className="col-lg-5 order-first order-lg-last">
                    <div className="card p-3">
                        <h2 className="h4">Resumen</h2>
                        <ul className="list-group list-group-flush mb-3">
                            {lineas.map((l) => (
                                <li key={l.id} className="list-group-item bg-transparent d-flex justify-content-between">
                                    <span>{l.nombre} × {l.cantidad}</span>
                                    <span>{formatearPrecio(l.precio * l.cantidad)}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="d-flex justify-content-between mb-1">Subtotal <span>{pesos(total)}</span></p>
                        <p className="d-flex justify-content-between mb-2" data-testid="costo-envio">Envío <span>{envio === 0 ? "Gratis" : pesos(envio)}</span></p>
                        <p className="h5 d-flex justify-content-between mb-0">Total <span className="precio">{pesos(totalAPagar)}</span></p>
                    </div>
                </aside>
            </div>
        </div>
    );
}
