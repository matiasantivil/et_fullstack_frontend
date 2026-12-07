import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { productosApi, reportesApi } from "../../services/api.js";
import { formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

/* Porcentaje de cada categoría sobre el total vendido (para la barra de progreso). */
export function participacion(ventas) {
    const total = ventas.reduce((t, v) => t + Number(v.monto), 0);
    return ventas.map((v) => ({ ...v, porcentaje: total === 0 ? 0 : Math.round((Number(v.monto) / total) * 100) }));
}

function Tarjeta({ titulo, valor }) {
    return (
        <div className="col"><div className="card p-3 indicador"><span className="text-body-secondary">{titulo}</span><strong>{valor}</strong></div></div>
    );
}

/*
 * Reportes del panel. Los totales los calcula el microservicio de Reportes en el servidor
 * (GET /reportes/resumen, /reportes/top-productos y /reportes/ventas-por-categoria).
 */
export default function Reportes() {
    const reporte = useCarga(async () => {
        const [resumen, top, categorias] = await Promise.all([
            reportesApi.resumen(), reportesApi.topProductos(5), reportesApi.ventasPorCategoria(),
        ]);
        return { resumen, top, categorias };
    });
    const criticos = useCarga(() => productosApi.stockCritico());
    const r = reporte.datos?.resumen;

    return (
        <>
            <h1 className="mb-4">Reportes</h1>
            {reporte.cargando && <Cargando />}
            <Alerta tipo="danger">{reporte.error}</Alerta>
            {r && (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-4" data-testid="resumen-ventas">
                    <Tarjeta titulo="Ventas" valor={formatearPrecio(r.ventasTotales).replace("GRATIS", "$0")} />
                    <Tarjeta titulo="Órdenes vigentes" valor={`${r.ordenesVigentes} de ${r.ordenesTotales}`} />
                    <Tarjeta titulo="Ticket promedio" valor={formatearPrecio(r.ticketPromedio).replace("GRATIS", "$0")} />
                    <Tarjeta titulo="Unidades vendidas" valor={r.unidadesVendidas} />
                </div>
            )}
            {reporte.datos && (
                <div className="row g-4 mb-5">
                    <section className="col-lg-6" aria-labelledby="titulo-top">
                        <h2 id="titulo-top" className="h4">Productos más vendidos</h2>
                        {reporte.datos.top.length === 0 ? <p>Aún no hay ventas.</p> : (
                            <div className="table-responsive"><table className="table">
                                <thead><tr><th>Producto</th><th>Unidades</th><th>Monto</th></tr></thead>
                                <tbody>
                                    {reporte.datos.top.map((p) => <tr key={p.productoId}><td>{p.nombre}</td><td>{p.unidades}</td><td>{formatearPrecio(p.monto)}</td></tr>)}
                                </tbody>
                            </table></div>
                        )}
                    </section>
                    <section className="col-lg-6" aria-labelledby="titulo-categorias">
                        <h2 id="titulo-categorias" className="h4">Ventas por categoría</h2>
                        {participacion(reporte.datos.categorias).map((c) => (
                            <div className="mb-3" key={c.categoria}>
                                <div className="d-flex justify-content-between small"><span>{c.categoria}</span><span>{formatearPrecio(c.monto)} · {c.unidades} u.</span></div>
                                <div className="progress" role="progressbar" aria-label={`${c.categoria}: ${c.porcentaje}% de las ventas`}
                                    aria-valuenow={c.porcentaje} aria-valuemin="0" aria-valuemax="100">
                                    <div className="progress-bar bg-info" style={{ width: `${c.porcentaje}%` }} />
                                </div>
                            </div>
                        ))}
                    </section>
                </div>
            )}
            <h2 className="h4">Productos con stock crítico</h2>
            {criticos.cargando && <Cargando />}
            <Alerta tipo="danger">{criticos.error}</Alerta>
            {criticos.datos?.length === 0 && <p>No hay productos con stock crítico.</p>}
            {criticos.datos?.length > 0 && (
                <div className="table-responsive"><table className="table mb-0">
                    <thead><tr><th>Código</th><th>Nombre</th><th>Stock</th><th>Stock crítico</th><th>Precio</th></tr></thead>
                    <tbody>
                        {criticos.datos.map((p) => (
                            <tr key={p.id} className="fila-critica"><td>{p.codigo}</td><td>{p.nombre}</td><td>{p.stock}</td><td>{p.stockCritico}</td><td>{formatearPrecio(p.precio)}</td></tr>
                        ))}
                    </tbody>
                </table></div>
            )}
        </>
    );
}
