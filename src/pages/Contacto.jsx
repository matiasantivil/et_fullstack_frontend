import { useState } from "react";
import Campo from "../components/Campo.jsx";
import Alerta from "../components/Alerta.jsx";
import { recolectarErrores, validarCorreo, validarTexto } from "../utils/validaciones.js";
import { mensajesApi, mensajeDeError } from "../services/api.js";
import { useValidacion } from "../hooks.js";

export const validarContacto = (f) => recolectarErrores({
    nombre: () => validarTexto(f.nombre, { campo: "Nombre", max: 100 }),
    correo: () => validarCorreo(f.correo, { requerido: false }),
    comentario: () => validarTexto(f.comentario, { campo: "Comentario", max: 500 }),
});

const VACIO = { nombre: "", correo: "", comentario: "" };

export default function Contacto() {
    const [form, setForm] = useState(VACIO);
    const [enviado, setEnviado] = useState(false);
    const [error, setError] = useState("");
    const { errores, onBlur, validarTodo, reiniciar } = useValidacion(form, validarContacto);
    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enviar = async (e) => {
        e.preventDefault();
        setError("");
        if (!validarTodo()) return;
        try {
            await mensajesApi.enviar({ ...form, correo: form.correo.trim() || null });
            setForm(VACIO);
            reiniciar();
            setEnviado(true);
        } catch (err) {
            setError(mensajeDeError(err));
        }
    };

    return (
        <div className="container py-4 contenedor-medio">
            <h1>Contacto</h1>
            <p>¿Dudas con tu compra o sugerencias? Escríbenos y te responderemos dentro de 48 horas.</p>
            <Alerta tipo="success" onCerrar={() => setEnviado(false)}>{enviado && "¡Gracias! Recibimos tu mensaje."}</Alerta>
            <Alerta tipo="danger">{error}</Alerta>
            <form noValidate onSubmit={enviar} onBlur={onBlur} className="card p-4">
                <Campo id="nombre" etiqueta="Nombre completo" value={form.nombre} error={errores.nombre} maxLength={100} onChange={cambiar} />
                <Campo id="correo" type="email" etiqueta="Correo (opcional)" value={form.correo} error={errores.correo} maxLength={100} onChange={cambiar} />
                <Campo id="comentario" etiqueta="Comentario" multilinea value={form.comentario} error={errores.comentario}
                    maxLength={500} ayuda={`${form.comentario.length}/500 caracteres`} onChange={cambiar} />
                <button type="submit" className="btn btn-primary">Enviar mensaje</button>
            </form>
        </div>
    );
}
