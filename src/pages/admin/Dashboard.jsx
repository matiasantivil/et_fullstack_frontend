import { Link } from "react-router-dom";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import { ordenesApi, productosApi, usuariosApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatearPrecio } from "../../utils/formato.js";
import { useCarga } from "../../hooks.js";

function Indicador({ titulo, valor, alerta }) {
    return (
        <div className="col">
            <div className={`card p-3 indicador${alerta ? " alerta" : ""}`}>
                <span className="text-body-secondary">{titulo}</span>
                <strong>{valor}</strong>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const { rol } = useAuth();
    const esAdmin = rol === "ADMINISTRADOR";
    const { datos, cargando, error } = useCarga(async () => {
        const [productos, ordenes, usuarios] = await Promise.all([
            productosApi.listar(), ordenesApi.listar(), esAdmin ? usuariosApi.listar() : Promise.resolve(null),
        ]);
        return { productos, ordenes, usuarios };
    }, [esAdmin]);

    if (cargando) return <Cargando />;
    if (error) return <Alerta tipo="danger">{error}</Alerta>;

    const criticos = datos.productos.filter((p) => p.alertaStock);
    const ventas = datos.ordenes.filter((o) => o.estado !== "RECHAZADA").reduce((t, o) => t + Number(o.total), 0);

    return (
        <>
            <h1 className="mb-4">Dashboard</h1>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 mb-4">
                <Indicador titulo="Productos" valor={datos.productos.length} />
                <Indicador titulo="Stock crítico" valor={criticos.length} alerta={criticos.length > 0} />
                <Indicador titulo="Órdenes" valor={datos.ordenes.length} />
                {esAdmin ? <Indicador titulo="Usuarios" valor={datos.usuarios.length} /> : <Indicador titulo="Ventas" valor={formatearPrecio(ventas)} />}
            </div>
            {esAdmin && <p>Ventas acumuladas: <strong>{formatearPrecio(ventas)}</strong></p>}
            {criticos.length > 0 && (
                <Alerta tipo="warning">
                    Productos con stock crítico: {criticos.map((p) => p.nombre).join(", ")}. <Link to="/admin/reportes">Ver reporte</Link>
                </Alerta>
            )}
        </>
    );
}
