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

/*
 * Une el carrito local con el guardado en el servidor (microservicio de Carrito).
 * Si un producto está en ambos se conserva la cantidad mayor, respetando el tope por producto.
 */
export function unirCarritos(locales, remotos) {
    const unidas = locales.map((l) => ({ ...l }));
    remotos.forEach((r) => {
        const local = unidas.find((l) => l.id === r.productoId);
        if (local) {
            local.cantidad = Math.min(Math.max(local.cantidad, r.cantidad), topePara(local));
        } else {
            unidas.push({ id: r.productoId, codigo: r.codigo, nombre: r.nombre, imagen: r.imagen,
                precio: Number(r.precioUnitario), stock: r.stockDisponible, cantidad: r.cantidad });
        }
    });
    return unidas;
}

/* Qué hay que enviar al servidor para pasar del carrito `previas` al carrito `actuales`. */
export function cambiosCarrito(previas, actuales) {
    const fijar = actuales.filter((a) => previas.find((p) => p.id === a.id)?.cantidad !== a.cantidad);
    const quitar = previas.filter((p) => !actuales.some((a) => a.id === p.id)).map((p) => p.id);
    return { fijar, quitar };
}
