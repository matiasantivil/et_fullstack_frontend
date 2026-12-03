import { useState } from "react";
import Campo from "../components/Campo.jsx";
import Alerta from "../components/Alerta.jsx";
import { recolectarErrores, validarCorreo, validarTexto } from "../utils/validaciones.js";

const VACIO = { nombre: "", correo: "", comentario: "" };

export default function Contacto() {
    const [form, setForm] = useState(VACIO);
    const [errores, setErrores] = useState({});
    const [enviado, setEnviado] = useState(false);
    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enviar = (e) => {
        e.preventDefault();
        const encontrados = recolectarErrores({
            nombre: () => validarTexto(form.nombre, { campo: "Nombre", max: 100 }),
            correo: () => validarCorreo(form.correo),
            comentario: () => validarTexto(form.comentario, { campo: "Comentario", max: 500 }),
        });
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;
        const mensajes = JSON.parse(localStorage.getItem("pz_mensajes") ?? "[]");
        localStorage.setItem("pz_mensajes", JSON.stringify([...mensajes, { ...form, fecha: new Date().toISOString() }]));
        setForm(VACIO);
        setEnviado(true);
    };

    return (
        <div className="container py-4 contenedor-medio">
            <h1>Contacto</h1>
            <p>¿Dudas con tu compra o sugerencias? Escríbenos y te responderemos dentro de 48 horas.</p>
            <Alerta tipo="success" onCerrar={() => setEnviado(false)}>{enviado && "¡Gracias! Recibimos tu mensaje."}</Alerta>
            <form noValidate onSubmit={enviar} className="card p-4">
                <Campo id="nombre" etiqueta="Nombre completo" value={form.nombre} error={errores.nombre} maxLength={100} onChange={cambiar} />
                <Campo id="correo" type="email" etiqueta="Correo" value={form.correo} error={errores.correo} maxLength={100} onChange={cambiar} />
                <Campo id="comentario" etiqueta="Comentario" multilinea value={form.comentario} error={errores.comentario}
                    maxLength={500} ayuda={`${form.comentario.length}/500 caracteres`} onChange={cambiar} />
                <button type="submit" className="btn btn-primary">Enviar mensaje</button>
            </form>
        </div>
    );
}
