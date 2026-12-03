import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Campo from "../components/Campo.jsx";
import Alerta from "../components/Alerta.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { mensajeDeError } from "../services/api.js";
import { recolectarErrores, validarCorreo, validarPassword } from "../utils/validaciones.js";

export default function Login() {
    const { login } = useAuth();
    const navegar = useNavigate();
    const desde = useLocation().state?.desde;
    const [form, setForm] = useState({ correo: "", password: "" });
    const [errores, setErrores] = useState({});
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enviar = async (e) => {
        e.preventDefault();
        setError("");
        const encontrados = recolectarErrores({
            correo: () => validarCorreo(form.correo),
            password: () => validarPassword(form.password),
        });
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;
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
            <form noValidate onSubmit={enviar} className="card p-4">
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
