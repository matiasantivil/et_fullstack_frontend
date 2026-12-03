import { PRODUCTO_VACIO, aPeticionProducto, deProducto, validarProducto } from "./producto.js";

const valido = { ...PRODUCTO_VACIO, codigo: "pz-010", nombre: "Nuevo", precio: "9990", stock: "5", categoriaId: "2" };

describe("formulario de producto", () => {
    it("marca los campos obligatorios", () => {
        const e = validarProducto(PRODUCTO_VACIO);
        expect(Object.keys(e)).toEqual(jasmine.arrayContaining(["codigo", "nombre", "precio", "stock", "categoriaId"]));
    });
    it("acepta un producto válido", () => {
        expect(validarProducto(valido)).toEqual({});
    });
    it("no permite una oferta mayor que el precio", () => {
        expect(validarProducto({ ...valido, precioOferta: "12000" }).precioOferta).toContain("no puede ser mayor");
        expect(validarProducto({ ...valido, precioOferta: "5000" })).toEqual({});
    });
    it("convierte el formulario a la petición y la respuesta al formulario", () => {
        const peticion = aPeticionProducto({ ...valido, precio: "9990,5" });
        expect(peticion.codigo).toBe("PZ-010");
        expect(peticion.precio).toBe(9990.5);
        expect(peticion.precioOferta).toBeNull();
        expect(peticion.imagen).toBeNull();
        expect(peticion.categoriaId).toBe(2);
        const form = deProducto({ codigo: "A", nombre: "B", precio: 1, stock: 2, categoria: { id: 3 } });
        expect(form.categoriaId).toBe("3");
        expect(form.precioOferta).toBe("");
    });
});
