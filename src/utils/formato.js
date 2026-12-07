/* Color de Bootstrap para cada estado de una orden (mismo criterio en la tienda y el panel). */
export const COLOR_ESTADO = {
    PAGADA: "success", ENVIADA: "info", ENTREGADA: "primary", CANCELADA: "secondary", RECHAZADA: "danger",
};

export function formatearPrecio(valor) {
    const numero = Number(valor ?? 0);
    if (numero === 0) return "GRATIS";
    return numero.toLocaleString("es-CL", { style: "currency", currency: "CLP" });
}

export function formatearFecha(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "short" });
}

/* Cierra una oración con punto sin duplicarlo: la hora en es-CL ya termina en "a. m." o "p. m.". */
export function cerrarOracion(texto) {
    return /[.!?]$/.test(texto) ? texto : `${texto}.`;
}

/* Precio que realmente paga el cliente: el de oferta si existe. */
export function precioFinal(producto) {
    return producto.precioOferta != null ? Number(producto.precioOferta) : Number(producto.precio);
}

export function porcentajeDescuento(producto) {
    if (producto.precioOferta == null || Number(producto.precio) === 0) return 0;
    return Math.round((1 - Number(producto.precioOferta) / Number(producto.precio)) * 100);
}

/* Nombre legible de cada medio de pago del microservicio de Pagos. */
export const TEXTO_MEDIO_PAGO = { TARJETA_CREDITO: "tarjeta de crédito", TARJETA_DEBITO: "tarjeta de débito", TRANSFERENCIA: "transferencia" };
