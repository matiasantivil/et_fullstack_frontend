import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Campo from "../components/Campo.jsx";
import SelectorRegionComuna from "../components/SelectorRegionComuna.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { authApi, cuponesApi, despachosApi, ordenesApi, pagosApi, mensajeDeError } from "../services/api.js";
import { formatearPrecio } from "../utils/formato.js";
import { METODOS_ENTREGA, costoEnvio, faltaParaEnvioGratis } from "../utils/entrega.js";
import { recolectarErrores, validarCupon, validarSelect, validarTarjeta, validarTexto } from "../utils/validaciones.js";
import { useValidacion } from "../hooks.js";

export const MEDIOS_PAGO = [
    { valor: "TARJETA_CREDITO", texto: "Tarjeta de crédito" },
    { valor: "TARJETA_DEBITO", texto: "Tarjeta de débito" },
    { valor: "TRANSFERENCIA", texto: "Transferencia bancaria" },
];

export const usaTarjeta = (medio) => medio !== "TRANSFERENCIA";

export const validarEntrega = (f) => recolectarErrores({
    direccion: () => validarTexto(f.direccion, { campo: "Dirección", max: 300 }),
    regionId: () => validarSelect(f.regionId, "una región"),
    comunaId: () => validarSelect(f.comunaId, "una comuna"),
    medioPago: () => validarSelect(f.medioPago, "un medio de pago"),
    tarjeta: () => (usaTarjeta(f.medioPago) ? validarTarjeta(f.tarjeta) : ""),
});

/*
 * Checkout. Usa cuatro microservicios:
 * - Despachos: GET /despachos/cotizar calcula el costo de envío según el método elegido.
 * - Cupones: GET /cupones/validar calcula el descuento antes de pagar.
 * - Órdenes: POST /ordenes crea la orden (con el cupón) y descuenta el stock.
 * - Pagos: POST /pagos cobra la orden en la pasarela simulada. Si el banco rechaza, la orden se cancela
 *   (PUT /ordenes/{id}/cancelar) para devolver el stock y se muestra la pantalla de pago fallido.
 */
export default function Checkout() {
    const { usuario } = useAuth();
    const { lineas, total, vaciar } = useCarrito();
    const navegar = useNavigate();
    const [form, setForm] = useState({ direccion: "", regionId: "", comunaId: "", medioPago: "TARJETA_CREDITO", tarjeta: "" });
    const [metodoEntrega, setMetodoEntrega] = useState("DESPACHO");
    const [cotizacion, setCotizacion] = useState(null);
    const [codigoCupon, setCodigoCupon] = useState("");
    const [cupon, setCupon] = useState(null);
    const [errorCupon, setErrorCupon] = useState("");
    const [enviando, setEnviando] = useState(false);
    const { errores, onBlur, validarTodo } = useValidacion(form, validarEntrega);

    // Precarga la dirección registrada del cliente.
    useEffect(() => {
        authApi.perfil().then((p) => setForm((f) => ({
            ...f, direccion: p.direccion ?? "", regionId: p.regionId ?? "", comunaId: p.comunaId ?? "",
        }))).catch(() => {});
    }, []);

    // Cotiza el envío en el microservicio de Despachos cada vez que cambia el método o el subtotal.
    useEffect(() => {
        let vigente = true;
        setCotizacion(null);
        if (total > 0) {
            despachosApi.cotizar(total, metodoEntrega).then((c) => vigente && setCotizacion(c)).catch(() => {});
        }
        return () => { vigente = false; };
    }, [total, metodoEntrega]);

    // Si cambia el carrito, el descuento calculado deja de ser válido.
    useEffect(() => setCupon(null), [total]);

    // Si la API de despachos no responde se muestra la misma regla calculada localmente (el backend recalcula igual).
    const envio = cotizacion ? Number(cotizacion.costoEnvio) : costoEnvio(metodoEntrega, total);
    const falta = cotizacion ? Number(cotizacion.faltaParaEnvioGratis ?? 0) : faltaParaEnvioGratis(total);
    const descuento = cupon ? Number(cupon.descuento) : 0;
    const totalAPagar = total - descuento + envio;
    const pesos = (valor) => formatearPrecio(valor).replace("GRATIS", "$0");

    if (lineas.length === 0) {
        return <div className="container py-4"><h1>Finalizar compra</h1><p>Tu carrito está vacío. <Link to="/productos">Ver productos</Link></p></div>;
    }

    const aplicarCupon = async () => {
        setCupon(null);
        const error = validarCupon(codigoCupon) || (codigoCupon.trim() === "" ? "Escribe el código del cupón." : "");
        if (error) { setErrorCupon(error); return; }
        try {
            setCupon(await cuponesApi.validar(codigoCupon.trim(), total));
            setErrorCupon("");
        } catch (err) {
            setErrorCupon(mensajeDeError(err));
        }
    };

    const pagar = async (e) => {
        e.preventDefault();
        if (!validarTodo()) return;

        setEnviando(true);
        let orden = null;
        try {
            orden = await ordenesApi.crear({
                items: lineas.map((l) => ({ productoId: l.id, cantidad: l.cantidad })),
                direccionEnvio: form.direccion.trim(),
                comunaId: Number(form.comunaId),
                metodoEntrega,
                ...(cupon ? { codigoCupon: cupon.codigo } : {}),
            });
            const pago = await pagosApi.pagar({
                ordenId: orden.id,
                medio: form.medioPago,
                numeroTarjeta: usaTarjeta(form.medioPago) ? form.tarjeta.replace(/[\s-]/g, "") : null,
            });
            if (pago.estado !== "APROBADO") {
                await ordenesApi.cancelar(orden.id).catch(() => {});
                navegar("/compra-fallida", { state: { mensaje: "El banco rechazó el pago. No se realizó ningún cargo; puedes intentar con otro medio de pago." } });
                return;
            }
            vaciar();
            navegar("/compra-exitosa", { state: { orden, pago } });
        } catch (error) {
            // Si la orden se creó pero el pago falló por un error, se anula para no dejar stock tomado.
            if (orden) await ordenesApi.cancelar(orden.id).catch(() => {});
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
                        {metodoEntrega === "DESPACHO" && falta > 0 && (
                            <p className="small text-info mb-0">Te faltan {pesos(falta)} para tener despacho gratis.</p>
                        )}
                    </fieldset>
                    <h2 className="h4 mt-4">{metodoEntrega === "DESPACHO" ? "Dirección de entrega" : "Dirección de facturación"}</h2>
                    <Campo id="direccion" etiqueta="Dirección" value={form.direccion} error={errores.direccion} maxLength={300}
                        autoComplete="street-address" onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
                    <SelectorRegionComuna regionId={form.regionId} comunaId={form.comunaId} errores={errores}
                        onCambiar={(rc) => setForm({ ...form, ...rc })} />

                    <h2 className="h4 mt-4">Pago</h2>
                    <Campo id="medioPago" etiqueta="Medio de pago" value={form.medioPago} error={errores.medioPago} opciones={MEDIOS_PAGO}
                        onChange={(e) => setForm({ ...form, medioPago: e.target.value })} />
                    {usaTarjeta(form.medioPago) ? (
                        <Campo id="tarjeta" etiqueta="Número de tarjeta" value={form.tarjeta} error={errores.tarjeta} inputMode="numeric"
                            autoComplete="cc-number" maxLength={23} placeholder="4111 1111 1111 1111"
                            ayuda="Pasarela de prueba: usa 4111 1111 1111 1111. Una tarjeta terminada en 0000 simula un rechazo del banco."
                            onChange={(e) => setForm({ ...form, tarjeta: e.target.value })} />
                    ) : (
                        <p className="small text-body-secondary">Recibirás los datos de transferencia en tu correo. La orden queda registrada como pagada en esta demo.</p>
                    )}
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
                        <div className="mb-3">
                            <label htmlFor="cupon" className="form-label">Cupón de descuento</label>
                            <div className="input-group">
                                <input id="cupon" className={`form-control${errorCupon ? " is-invalid" : ""}`} value={codigoCupon} maxLength={30}
                                    autoComplete="off" placeholder="Ej: DUOC10" aria-describedby={errorCupon ? "cupon-error" : undefined}
                                    onChange={(e) => { setCodigoCupon(e.target.value.toUpperCase()); setCupon(null); setErrorCupon(""); }} />
                                <button type="button" className="btn btn-outline-info" onClick={aplicarCupon}>Aplicar</button>
                            </div>
                            {errorCupon && <div id="cupon-error" className="invalid-feedback d-block">{errorCupon}</div>}
                            {cupon && <div className="form-text text-success" role="status">Cupón {cupon.codigo}: {cupon.porcentaje}% de descuento.</div>}
                        </div>
                        <p className="d-flex justify-content-between mb-1">Subtotal <span>{pesos(total)}</span></p>
                        {descuento > 0 && <p className="d-flex justify-content-between mb-1 text-success" data-testid="descuento">Descuento <span>−{pesos(descuento)}</span></p>}
                        <p className="d-flex justify-content-between mb-2" data-testid="costo-envio">Envío <span>{envio === 0 ? "Gratis" : pesos(envio)}</span></p>
                        <p className="h5 d-flex justify-content-between mb-0">Total <span className="precio">{pesos(totalAPagar)}</span></p>
                    </div>
                </aside>
            </div>
        </div>
    );
}
