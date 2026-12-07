import { useState } from "react";
import { Link } from "react-router-dom";
import Alerta from "./Alerta.jsx";
import Campo from "./Campo.jsx";
import Cargando from "./Cargando.jsx";
import Estrellas from "./Estrellas.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { mensajeDeError, resenasApi } from "../services/api.js";
import { formatearFecha } from "../utils/formato.js";
import { validarTexto } from "../utils/validaciones.js";
import { useCarga } from "../hooks.js";

/*
 * Reseñas de un producto (microservicio de Reseñas).
 * Cualquiera puede leerlas; el cliente que compró el producto puede publicar una (la API valida la compra).
 */
export default function Resenas({ productoId }) {
    const { autenticado, rol } = useAuth();
    const { datos, cargando, error, recargar } = useCarga(() => resenasApi.delProducto(productoId), [productoId]);
    const [form, setForm] = useState({ calificacion: "5", comentario: "" });
    const [mensaje, setMensaje] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const errorComentario = validarTexto(form.comentario, { campo: "Comentario", requerido: false, max: 500 });
    const puedeOpinar = autenticado && (rol === "CLIENTE" || rol === "ADMINISTRADOR");

    const publicar = async (e) => {
        e.preventDefault();
        if (errorComentario) return;
        setEnviando(true);
        try {
            await resenasApi.crear(productoId, { calificacion: Number(form.calificacion), comentario: form.comentario.trim() || null });
            setMensaje({ tipo: "success", texto: "¡Gracias! Tu reseña fue publicada." });
            setForm({ calificacion: "5", comentario: "" });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        } finally {
            setEnviando(false);
        }
    };

    return (
        <section aria-labelledby="titulo-resenas" className="mb-5">
            <h2 id="titulo-resenas" className="h3 mb-3">Reseñas</h2>
            {cargando && <Cargando texto="Cargando reseñas…" />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <p data-testid="resumen-resenas">
                    {datos.cantidad > 0
                        ? <><Estrellas valor={datos.promedio} /> <strong>{Number(datos.promedio).toFixed(1)}</strong> de 5 · {datos.cantidad} reseña(s)</>
                        : "Este producto aún no tiene reseñas."}
                </p>
            )}
            {datos?.resenas.map((r) => (
                <article className="card p-3 mb-2" key={r.id}>
                    <p className="mb-1"><Estrellas valor={r.calificacion} /> <strong>{r.autor}</strong> <small className="text-body-secondary">· {formatearFecha(r.fecha)}</small></p>
                    {r.comentario && <p className="mb-0">{r.comentario}</p>}
                </article>
            ))}
            {puedeOpinar && (
                <form className="card p-3 mt-3" noValidate onSubmit={publicar}>
                    <h3 className="h5">Escribe tu reseña</h3>
                    <p className="small text-body-secondary">Solo puedes reseñar productos que hayas comprado, una vez por producto.</p>
                    <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
                    <Campo id="calificacion" etiqueta="Calificación" value={form.calificacion}
                        opciones={[5, 4, 3, 2, 1].map((n) => ({ valor: String(n), texto: `${"★".repeat(n)} (${n})` }))}
                        onChange={(e) => setForm({ ...form, calificacion: e.target.value })} />
                    <Campo id="comentario" etiqueta="Comentario (opcional)" multilinea maxLength={500} value={form.comentario}
                        error={errorComentario} ayuda={`${form.comentario.length}/500 caracteres`}
                        onChange={(e) => setForm({ ...form, comentario: e.target.value })} />
                    <button type="submit" className="btn btn-primary align-self-start" disabled={enviando || !form.calificacion}>
                        {enviando ? "Publicando…" : "Publicar reseña"}
                    </button>
                </form>
            )}
            {!autenticado && <p className="mt-3"><Link to="/login">Inicia sesión</Link> para dejar tu reseña.</p>}
        </section>
    );
}
