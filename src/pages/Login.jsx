import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Campo from "../components/Campo.jsx";
import Alerta from "../components/Alerta.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { mensajeDeError } from "../services/api.js";
import { recolectarErrores, validarCorreo, validarPassword } from "../utils/validaciones.js";
import { useValidacion } from "../hooks.js";

export const validarLogin = (f) => recolectarErrores({
    correo: () => validarCorreo(f.correo),
    password: () => validarPassword(f.password),
});

export default function Login() {
    const { login } = useAuth();
    const navegar = useNavigate();
    const desde = useLocation().state?.desde;
    const [form, setForm] = useState({ correo: "", password: "" });
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    const { errores, onBlur, validarTodo } = useValidacion(form, validarLogin);
    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enviar = async (e) => {
        e.preventDefault();
        setError("");
        if (!validarTodo()) return;
        setEnviando(true);
        try {
            const usuario = await login(form.correo.trim(), form.password);
            navegar(desde ?? (usuario.rol === "CLIENTE" ? "/" : "/admin"), { replace: true });
        } catch (err) {
            setError(mensajeDeError(err));
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="container py-5 contenedor-angosto">
            <h1 className="mb-4">Iniciar sesión</h1>
            <Alerta tipo="danger">{error}</Alerta>
            <form noValidate onSubmit={enviar} onBlur={onBlur} className="card p-4">
                <div className="text-center mb-3">
                    <img src="/img/logo.svg" alt="" width="56" height="56" />
                    <p className="marca-texto h4 mt-2 mb-0">Pixel<span>Zone</span></p>
                </div>
                <Campo id="correo" type="email" etiqueta="Correo" value={form.correo} error={errores.correo}
                    autoComplete="email" maxLength={100} onChange={cambiar} />
                <Campo id="password" type="password" etiqueta="Contraseña" value={form.password} error={errores.password}
                    autoComplete="current-password" maxLength={10} onChange={cambiar} />
                <button type="submit" className="btn btn-primary w-100" disabled={enviando}>{enviando ? "Ingresando…" : "Ingresar"}</button>
            </form>
            <p className="mt-3">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        </div>
    );
}
