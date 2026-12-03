import { useState } from "react";
import { Link } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { usuariosApi, mensajeDeError } from "../../services/api.js";
import { useCarga } from "../../hooks.js";

export default function AdminUsuarios() {
    const { datos, cargando, error, recargar } = useCarga(() => usuariosApi.listar());
    const [mensaje, setMensaje] = useState(null);

    const eliminar = async (u) => {
        if (!window.confirm(`¿Eliminar a ${u.nombre} ${u.apellidos}?`)) return;
        try {
            await usuariosApi.eliminar(u.id);
            setMensaje({ tipo: "success", texto: "Usuario eliminado." });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h1 className="mb-0">Usuarios</h1>
                <Link to="/admin/usuarios/nuevo" className="btn btn-primary">Nuevo usuario</Link>
            </div>
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <div className="table-responsive">
                    <table className="table table-hover align-middle tabla-apilada">
                        <thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Tipo</th><th>Comuna</th><th>Acciones</th></tr></thead>
                        <tbody>
                            {datos.map((u) => (
                                <tr key={u.id}>
                                    <td data-label="RUN">{u.run}</td>
                                    <td className="celda-titulo">{u.nombre} {u.apellidos}</td>
                                    <td data-label="Correo">{u.correo}</td>
                                    <td data-label="Tipo"><span className="badge text-bg-secondary">{u.rol}</span></td>
                                    <td data-label="Comuna">{u.comuna}</td>
                                    <td className="text-nowrap celda-acciones">
                                        <Link to={`/admin/usuarios/${u.id}`} className="btn btn-sm btn-outline-info me-1">Editar</Link>
                                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(u)}>Eliminar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
