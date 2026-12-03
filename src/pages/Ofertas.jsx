import ListaProductos from "../components/ListaProductos.jsx";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { productosApi } from "../services/api.js";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useCarga } from "../hooks.js";

export default function Ofertas() {
    const { agregar } = useCarrito();
    const { datos, cargando, error } = useCarga(() => productosApi.ofertas());
    return (
        <div className="container py-4">
            <h1>Ofertas</h1>
            <p className="text-body-secondary mb-4">Juegos con precio rebajado por tiempo limitado.</p>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos && <ListaProductos productos={datos} onAgregar={(p) => agregar(p)} vacio="No hay ofertas vigentes." />}
        </div>
    );
}
