import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { ordenesApi, productosApi } from "../../services/api.js";
import { formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

/* Suma unidades vendidas por producto (excluye órdenes rechazadas). */
export function masVendidos(ordenes) {
    const conteo = {};
    ordenes.filter((o) => o.estado !== "RECHAZADA").forEach((o) => o.detalles.forEach((d) => {
        conteo[d.nombre] = (conteo[d.nombre] ?? 0) + d.cantidad;
    }));
    return Object.entries(conteo).map(([nombre, unidades]) => ({ nombre, unidades })).sort((a, b) => b.unidades - a.unidades);
}

export default function Reportes() {
    const criticos = useCarga(() => productosApi.stockCritico());
    const ordenes = useCarga(() => ordenesApi.listar());

    return (
        <>
            <h1 className="mb-4">Reportes</h1>
            <h2 className="h4">Productos con stock crítico</h2>
            {criticos.cargando && <Cargando />}
            <Alerta tipo="danger">{criticos.error}</Alerta>
            {criticos.datos?.length === 0 && <p>No hay productos con stock crítico.</p>}
            {criticos.datos?.length > 0 && (
                <div className="table-responsive mb-5"><table className="table mb-0">
                    <thead><tr><th>Código</th><th>Nombre</th><th>Stock</th><th>Stock crítico</th><th>Precio</th></tr></thead>
                    <tbody>
                        {criticos.datos.map((p) => (
                            <tr key={p.id} className="fila-critica"><td>{p.codigo}</td><td>{p.nombre}</td><td>{p.stock}</td><td>{p.stockCritico}</td><td>{formatearPrecio(p.precio)}</td></tr>
                        ))}
                    </tbody>
                </table></div>
            )}
            <h2 className="h4">Productos más vendidos</h2>
            {ordenes.cargando && <Cargando />}
            {ordenes.datos && (
                <div className="table-responsive"><table className="table">
                    <thead><tr><th>Producto</th><th>Unidades vendidas</th></tr></thead>
                    <tbody>
                        {masVendidos(ordenes.datos).map((f) => <tr key={f.nombre}><td>{f.nombre}</td><td>{f.unidades}</td></tr>)}
                    </tbody>
                </table></div>
            )}
        </>
    );
}
