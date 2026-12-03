import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alerta from "../../components/Alerta.jsx";
import CamposUsuario from "../../components/CamposUsuario.jsx";
import { usuariosApi, mensajeDeError } from "../../services/api.js";
import { USUARIO_VACIO, aPeticionUsuario, validarUsuario } from "../../utils/usuario.js";
import { useValidacion } from "../../hooks.js";

export default function FormUsuario() {
    const { id } = useParams();
    const editando = Boolean(id);
    const navegar = useNavigate();
    const [usuario, setUsuario] = useState(USUARIO_VACIO);
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);
    const { errores, onBlur, validarTodo } = useValidacion(usuario, (u) => validarUsuario(u, { requierePassword: !editando, conRol: true }));

    useEffect(() => {
        if (!editando) return;
        usuariosApi.obtener(id).then((u) => setUsuario({
            ...USUARIO_VACIO, ...u,
            fechaNacimiento: u.fechaNacimiento ?? "", regionId: u.regionId ?? "", comunaId: u.comunaId ?? "", direccion: u.direccion ?? "",
        })).catch((e) => setError(mensajeDeError(e)));
    }, [id, editando]);

    const guardar = async (e) => {
        e.preventDefault();
        setError("");
        if (!validarTodo()) return;
        setEnviando(true);
        try {
            const cuerpo = aPeticionUsuario(usuario);
            if (editando) await usuariosApi.actualizar(id, cuerpo);
            else await usuariosApi.crear(cuerpo);
            navegar("/admin/usuarios");
        } catch (err) {
            setError(mensajeDeError(err));
            setEnviando(false);
        }
    };

    return (
        <>
            <h1 className="mb-4">{editando ? "Editar usuario" : "Nuevo usuario"}</h1>
            <Alerta tipo="danger">{error}</Alerta>
            <form noValidate onSubmit={guardar} onBlur={onBlur} className="card p-4 contenedor-medio">
                <CamposUsuario usuario={usuario} errores={errores} onCambiar={setUsuario} conRol passwordOpcional={editando} />
                <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? "Guardando…" : "Guardar"}</button>
                    <Link to="/admin/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
                </div>
            </form>
        </>
    );
}
