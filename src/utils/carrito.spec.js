import { agregarLinea, cambiarCantidadLinea, cantidadTotal, quitarLinea, topePara, totalCarrito } from "./carrito.js";

const juego = { id: 1, codigo: "PZ-001", nombre: "Galaxia Rota", precio: 10000, precioOferta: null, stock: 15, imagen: "x" };

describe("reglas del carrito", () => {
    it("agrega una línea nueva y suma cantidades si el producto ya está", () => {
        let r = agregarLinea([], juego, 2);
        expect(r.ok).toBeTrue();
        expect(r.lineas.length).toBe(1);
        r = agregarLinea(r.lineas, juego, 1);
        expect(r.lineas.length).toBe(1);
        expect(r.lineas[0].cantidad).toBe(3);
    });

    it("usa el precio de oferta cuando existe", () => {
        const r = agregarLinea([], { ...juego, precioOferta: 8000 });
        expect(r.lineas[0].precio).toBe(8000);
    });

    it("no agrega productos agotados", () => {
        const r = agregarLinea([], { ...juego, stock: 0 });
        expect(r.ok).toBeFalse();
        expect(r.mensaje).toContain("agotado");
    });

    it("respeta el tope de 10 unidades, el stock y 1 unidad para juegos gratis", () => {
        expect(topePara(juego)).toBe(10);
        expect(topePara({ ...juego, stock: 3 })).toBe(3);
        expect(topePara({ ...juego, precio: 0 })).toBe(1);
        const r = agregarLinea([], juego, 11);
        expect(r.ok).toBeFalse();
        expect(r.mensaje).toContain("como máximo 10");
    });

    it("cambia la cantidad dentro de los límites y quita líneas", () => {
        const { lineas } = agregarLinea([], juego, 2);
        expect(cambiarCantidadLinea(lineas, 1, 50)[0].cantidad).toBe(10);
        expect(cambiarCantidadLinea(lineas, 1, 0)[0].cantidad).toBe(1);
        expect(cambiarCantidadLinea(lineas, 99, 5)).toEqual(lineas);
        expect(quitarLinea(lineas, 1)).toEqual([]);
    });

    it("calcula el total y la cantidad", () => {
        const { lineas } = agregarLinea([], juego, 3);
        expect(totalCarrito(lineas)).toBe(30000);
        expect(cantidadTotal(lineas)).toBe(3);
        expect(totalCarrito([])).toBe(0);
    });
});
