import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alerta from "../components/Alerta.jsx";
import CamposUsuario from "../components/CamposUsuario.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { mensajeDeError } from "../services/api.js";
import { USUARIO_VACIO, aPeticionUsuario, validarUsuario } from "../utils/usuario.js";

export default function Registro() {
    const { registrar } = useAuth();
    const navegar = useNavigate();
    const [usuario, setUsuario] = useState(USUARIO_VACIO);
    const [errores, setErrores] = useState({});
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    const enviar = async (e) => {
        e.preventDefault();
        setError("");
        const encontrados = validarUsuario(usuario);
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;
        setEnviando(true);
        try {
            await registrar(aPeticionUsuario(usuario));
            navegar("/", { replace: true });
        } catch (err) {
            setError(mensajeDeError(err));
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="container py-5 contenedor-medio">
            <h1 className="mb-4">Crear cuenta</h1>
            <Alerta tipo="danger">{error}</Alerta>
            <form noValidate onSubmit={enviar} className="card p-4">
                <CamposUsuario usuario={usuario} errores={errores} onCambiar={setUsuario} />
                <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? "Registrando…" : "Registrarme"}</button>
            </form>
            <p className="mt-3">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
        </div>
    );
}
