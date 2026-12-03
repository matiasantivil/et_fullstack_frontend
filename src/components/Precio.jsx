import { formatearPrecio, porcentajeDescuento } from "../utils/formato.js";

/* Muestra el precio y, si hay oferta, el precio anterior tachado y el % de descuento. */
export default function Precio({ producto }) {
    const descuento = porcentajeDescuento(producto);
    if (descuento <= 0) return <p className="precio mb-1">{formatearPrecio(producto.precio)}</p>;
    return (
        <p className="mb-1 d-flex flex-wrap align-items-center gap-2">
            <span className="precio">{formatearPrecio(producto.precioOferta)}</span>
            <span className="precio-antes">{formatearPrecio(producto.precio)}</span>
            <span className="badge text-bg-success">-{descuento}%</span>
        </p>
    );
}
