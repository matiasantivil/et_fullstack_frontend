import { useState } from "react";
import { Link } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { productosApi, mensajeDeError } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

export default function AdminProductos() {
    const { rol } = useAuth();
    const puedeEditar = rol === "ADMINISTRADOR";
    const { datos, cargando, error, recargar } = useCarga(() => productosApi.listar());
    const [mensaje, setMensaje] = useState(null);

    const eliminar = async (p) => {
        if (!window.confirm(`¿Eliminar ${p.nombre}?`)) return;
        try {
            await productosApi.eliminar(p.id);
            setMensaje({ tipo: "success", texto: `${p.nombre} fue eliminado.` });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h1 className="mb-0">Productos</h1>
                {puedeEditar && <Link to="/admin/productos/nuevo" className="btn btn-primary">Nuevo producto</Link>}
            </div>
            {!puedeEditar && <p className="text-body-secondary">Como vendedor puedes consultar los productos y su detalle, pero no modificarlos.</p>}
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && (
                <div className="table-responsive">
                    <table className="table table-hover align-middle tabla-apilada">
                        <thead>
                            <tr><th>Imagen</th><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Oferta</th><th>Stock</th><th>Acciones</th></tr>
                        </thead>
                        <tbody>
                            {datos.map((p) => (
                                <tr key={p.id} className={p.alertaStock ? "fila-critica" : ""}>
                                    <td className="celda-imagen"><img src={p.imagen || "/img/logo.svg"} alt="" className="miniatura" /></td>
                                    <td data-label="Código">{p.codigo}</td>
                                    <td className="celda-titulo">{p.nombre}</td>
                                    <td data-label="Categoría">{p.categoria?.nombre}</td>
                                    <td data-label="Precio">{formatearPrecio(p.precio)}</td>
                                    <td data-label="Oferta">{p.precioOferta != null ? formatearPrecio(p.precioOferta) : "—"}</td>
                                    <td data-label="Stock"><span>{p.stock}{p.alertaStock && <span className="badge text-bg-warning ms-2">Crítico</span>}</span></td>
                                    <td className="text-nowrap celda-acciones">
                                        <Link to={`/productos/${p.id}`} className="btn btn-sm btn-outline-secondary me-1">Ver detalle</Link>
                                        {puedeEditar && (
                                            <>
                                                <Link to={`/admin/productos/${p.id}`} className="btn btn-sm btn-outline-info me-1">Editar</Link>
                                                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p)}>Eliminar</button>
                                            </>
                                        )}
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
