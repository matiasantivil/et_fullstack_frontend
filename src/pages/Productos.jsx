import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ListaProductos from "../components/ListaProductos.jsx";
import Cargando from "../components/Cargando.jsx";
import Alerta from "../components/Alerta.jsx";
import { categoriasApi, productosApi } from "../services/api.js";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useCarga } from "../hooks.js";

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
    const categoriaId = parametros.get("categoria") ?? "";
    const productos = useCarga(() => productosApi.listar());
    const categorias = useCarga(() => categoriasApi.listar());

    const lista = useMemo(() => filtrarProductos(productos.datos ?? [], texto, categoriaId), [productos.datos, texto, categoriaId]);

    return (
        <div className="container py-4">
            <h1 className="mb-4">Productos</h1>
            <form className="row g-3 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
                <div className="col-md-8">
                    <label htmlFor="filtro-texto" className="form-label">Buscar por nombre</label>
                    <input id="filtro-texto" type="search" className="form-control" placeholder="Ej: Galaxia Rota"
                        value={texto} onChange={(e) => setTexto(e.target.value)} />
                </div>
                <div className="col-md-4">
                    <label htmlFor="filtro-categoria" className="form-label">Categoría</label>
                    <select id="filtro-categoria" className="form-select" value={categoriaId}
                        onChange={(e) => setParametros(e.target.value ? { categoria: e.target.value } : {})}>
                        <option value="">Todas</option>
                        {(categorias.datos ?? []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                </div>
            </form>
            {productos.cargando && <Cargando />}
            <Alerta tipo="danger">{productos.error}</Alerta>
            {productos.datos && (
                <ListaProductos productos={lista} onAgregar={(p) => agregar(p)} vacio="No encontramos juegos con esos filtros." />
            )}
        </div>
    );
}
