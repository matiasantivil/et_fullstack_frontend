import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { mensajesApi } from "../../services/api.js";
import { formatearFecha } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

export default function Mensajes() {
    const { datos, cargando, error } = useCarga(() => mensajesApi.listar());
    return (
        <>
            <h1 className="mb-3">Mensajes de contacto</h1>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos?.length === 0 && <p>Aún no hay mensajes.</p>}
            {datos?.length > 0 && (
                <div className="table-responsive">
                    <table className="table align-middle tabla-apilada">
                        <thead><tr><th>Fecha</th><th>Nombre</th><th>Correo</th><th>Comentario</th></tr></thead>
                        <tbody>
                            {datos.map((m) => (
                                <tr key={m.id}><td className="text-nowrap" data-label="Fecha">{formatearFecha(m.fecha)}</td><td className="celda-titulo">{m.nombre}</td><td data-label="Correo">{m.correo ?? "—"}</td><td className="celda-texto">{m.comentario}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
