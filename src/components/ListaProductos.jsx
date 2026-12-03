import TarjetaProducto from "./TarjetaProducto.jsx";

export default function ListaProductos({ productos, onAgregar, vacio = "No hay productos para mostrar." }) {
    if (productos.length === 0) return <p className="text-body-secondary" data-testid="sin-productos">{vacio}</p>;
    return (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {productos.map((p) => (
                <div className="col" key={p.id}>
                    <TarjetaProducto producto={p} onAgregar={onAgregar} />
                </div>
            ))}
        </div>
    );
}
