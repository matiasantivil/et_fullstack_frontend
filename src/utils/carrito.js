/*
 * Reglas del carrito (funciones puras, sin React, para poder probarlas):
 *  1. Solo se agregan productos con stock (> 0).
 *  2. Máximo 10 unidades por producto y nunca más que el stock.
 *  3. Los productos gratuitos se limitan a 1 unidad.
 *  4. Si el producto ya está, se suma la cantidad a la misma línea.
 */
import { precioFinal } from "./formato.js";

export const MAXIMO_POR_PRODUCTO = 10;

export function topePara(producto) {
    if (precioFinal(producto) === 0) return 1;
    return Math.min(producto.stock, MAXIMO_POR_PRODUCTO);
}

export function agregarLinea(lineas, producto, cantidad = 1) {
    if (producto.stock <= 0) return { lineas, ok: false, mensaje: `${producto.nombre} está agotado.` };
    const actual = lineas.find((l) => l.id === producto.id)?.cantidad ?? 0;
    const tope = topePara(producto);
    if (actual + cantidad > tope) {
        return { lineas, ok: false, mensaje: `Puedes llevar como máximo ${tope} unidad(es) de ${producto.nombre}.` };
    }
    const nuevas = actual > 0
        ? lineas.map((l) => (l.id === producto.id ? { ...l, cantidad: l.cantidad + cantidad } : l))
        : [...lineas, { id: producto.id, codigo: producto.codigo, nombre: producto.nombre, imagen: producto.imagen,
            precio: precioFinal(producto), stock: producto.stock, cantidad }];
    return { lineas: nuevas, ok: true, mensaje: `${producto.nombre} se agregó al carrito.` };
}

export function cambiarCantidadLinea(lineas, id, cantidad) {
    return lineas.map((l) => (l.id === id ? { ...l, cantidad: Math.max(1, Math.min(cantidad, topePara(l))) } : l));
}

export function quitarLinea(lineas, id) {
    return lineas.filter((l) => l.id !== id);
}

export function totalCarrito(lineas) {
    return lineas.reduce((total, l) => total + l.precio * l.cantidad, 0);
}

export function cantidadTotal(lineas) {
    return lineas.reduce((total, l) => total + l.cantidad, 0);
}
