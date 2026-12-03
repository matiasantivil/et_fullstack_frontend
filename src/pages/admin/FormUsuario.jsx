import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alerta from "../../components/Alerta.jsx";
import CamposUsuario from "../../components/CamposUsuario.jsx";
import { usuariosApi, mensajeDeError } from "../../services/api.js";
import { USUARIO_VACIO, aPeticionUsuario, validarUsuario } from "../../utils/usuario.js";

export default function FormUsuario() {
    const { id } = useParams();
    const editando = Boolean(id);
    const navegar = useNavigate();
    const [usuario, setUsuario] = useState(USUARIO_VACIO);
    const [errores, setErrores] = useState({});
    const [error, setError] = useState("");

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
        const encontrados = validarUsuario(usuario, { requierePassword: !editando, conRol: true });
        setErrores(encontrados);
        if (Object.keys(encontrados).length > 0) return;
        try {
            const cuerpo = aPeticionUsuario(usuario);
            if (editando) await usuariosApi.actualizar(id, cuerpo);
            else await usuariosApi.crear(cuerpo);
            navegar("/admin/usuarios");
        } catch (err) {
            setError(mensajeDeError(err));
        }
    };

    return (
        <>
            <h1 className="mb-4">{editando ? "Editar usuario" : "Nuevo usuario"}</h1>
            <Alerta tipo="danger">{error}</Alerta>
            <form noValidate onSubmit={guardar} className="card p-4 contenedor-medio">
                <CamposUsuario usuario={usuario} errores={errores} onCambiar={setUsuario} conRol passwordOpcional={editando} />
                <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary">Guardar</button>
                    <Link to="/admin/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
                </div>
            </form>
        </>
    );
}
