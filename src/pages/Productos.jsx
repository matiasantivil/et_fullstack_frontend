import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ListaProductos from "../components/ListaProductos.jsx";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { categoriasApi, productosApi } from "../services/api.js";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useCarga } from "../hooks.js";
import { precioFinal } from "../utils/formato.js";

export const ORDENES_PRODUCTO = [
    { valor: "", texto: "Destacados" },
    { valor: "nombre", texto: "Nombre (A-Z)" },
    { valor: "precio-asc", texto: "Precio: menor a mayor" },
    { valor: "precio-desc", texto: "Precio: mayor a menor" },
];

/* Ordena sin modificar la lista original. Función pura para poder probarla. */
export function ordenarProductos(productos, orden) {
    const copia = [...productos];
    if (orden === "nombre") return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (orden === "precio-asc") return copia.sort((a, b) => precioFinal(a) - precioFinal(b));
    if (orden === "precio-desc") return copia.sort((a, b) => precioFinal(b) - precioFinal(a));
    return copia;
}

/* Filtra por texto (nombre) y por categoría. Función pura para poder probarla. */
export function filtrarProductos(productos, texto, categoriaId) {
    const busqueda = texto.trim().toLowerCase();
    return productos.filter((p) =>
        (!categoriaId || String(p.categoria?.id) === String(categoriaId)) &&
        p.nombre.toLowerCase().includes(busqueda));
}

export default function Productos() {
    const { agregar } = useCarrito();
    const [parametros, setParametros] = useSearchParams();
    const [texto, setTexto] = useState("");
    const [orden, setOrden] = useState("");
    const [soloDisponibles, setSoloDisponibles] = useState(false);
    const categoriaId = parametros.get("categoria") ?? "";
    const productos = useCarga(() => productosApi.listar());
    const categorias = useCarga(() => categoriasApi.listar());

    const lista = useMemo(() => {
        const filtrados = filtrarProductos(productos.datos ?? [], texto, categoriaId)
            .filter((p) => !soloDisponibles || p.stock > 0);
        return ordenarProductos(filtrados, orden);
    }, [productos.datos, texto, categoriaId, orden, soloDisponibles]);

    return (
        <div className="container py-4">
            <h1 className="mb-4">Productos</h1>
            <form className="row g-3 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
                <div className="col-md-5">
                    <label htmlFor="filtro-texto" className="form-label">Buscar por nombre</label>
                    <input id="filtro-texto" type="search" className="form-control" placeholder="Ej: Galaxia Rota"
                        value={texto} onChange={(e) => setTexto(e.target.value)} />
                </div>
                <div className="col-md-3">
                    <label htmlFor="filtro-categoria" className="form-label">Categoría</label>
                    <select id="filtro-categoria" className="form-select" value={categoriaId}
                        onChange={(e) => setParametros(e.target.value ? { categoria: e.target.value } : {})}>
                        <option value="">Todas</option>
                        {(categorias.datos ?? []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                </div>
                <div className="col-md-4">
                    <label htmlFor="orden-productos" className="form-label">Ordenar por</label>
                    <select id="orden-productos" className="form-select" value={orden} onChange={(e) => setOrden(e.target.value)}>
                        {ORDENES_PRODUCTO.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
                    </select>
                </div>
                <div className="col-12">
                    <div className="form-check">
                        <input id="solo-disponibles" type="checkbox" className="form-check-input" checked={soloDisponibles}
                            onChange={(e) => setSoloDisponibles(e.target.checked)} />
                        <label htmlFor="solo-disponibles" className="form-check-label">Solo productos con stock</label>
                    </div>
                </div>
            </form>
            {productos.datos && <p className="text-body-secondary small" aria-live="polite">{lista.length} resultado(s)</p>}
            {productos.cargando && <Cargando />}
            <Alerta tipo="danger">{productos.error}</Alerta>
            {productos.datos && (
                <ListaProductos productos={lista} onAgregar={(p) => agregar(p)} vacio="No encontramos juegos con esos filtros." />
            )}
        </div>
    );
}
