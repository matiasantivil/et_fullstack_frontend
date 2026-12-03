import { recolectarErrores, validarEntero, validarPrecio, validarSelect, validarTexto } from "./validaciones.js";

export const PRODUCTO_VACIO = {
    codigo: "", nombre: "", descripcion: "", precio: "", precioOferta: "", stock: "", stockCritico: "", categoriaId: "", imagen: "",
};

export function validarProducto(p) {
    const errores = recolectarErrores({
        codigo: () => validarTexto(p.codigo, { campo: "Código", min: 3, max: 50 }),
        nombre: () => validarTexto(p.nombre, { campo: "Nombre", max: 100 }),
        descripcion: () => validarTexto(p.descripcion, { campo: "Descripción", requerido: false, max: 500 }),
        precio: () => validarPrecio(p.precio),
        precioOferta: () => validarPrecio(p.precioOferta, { campo: "El precio de oferta", requerido: false }),
        stock: () => validarEntero(p.stock, { campo: "El stock" }),
        stockCritico: () => validarEntero(p.stockCritico, { campo: "El stock crítico", requerido: false }),
        categoriaId: () => validarSelect(p.categoriaId, "una categoría"),
    });
    const numero = (v) => Number(String(v).replace(",", "."));
    if (!errores.precio && !errores.precioOferta && p.precioOferta !== "" && numero(p.precioOferta) > numero(p.precio)) {
        errores.precioOferta = "El precio de oferta no puede ser mayor que el precio normal.";
    }
    return errores;
}

export function aPeticionProducto(p) {
    const numero = (v) => (v === "" || v == null ? null : Number(String(v).replace(",", ".")));
    return {
        codigo: p.codigo.trim().toUpperCase(),
        nombre: p.nombre.trim(),
        descripcion: p.descripcion.trim(),
        precio: numero(p.precio),
        precioOferta: numero(p.precioOferta),
        stock: numero(p.stock),
        stockCritico: numero(p.stockCritico),
        categoriaId: Number(p.categoriaId),
        imagen: p.imagen.trim() || null,
    };
}

export function deProducto(p) {
    const texto = (v) => (v == null ? "" : String(v));
    return {
        codigo: p.codigo, nombre: p.nombre, descripcion: texto(p.descripcion), precio: texto(p.precio),
        precioOferta: texto(p.precioOferta), stock: texto(p.stock), stockCritico: texto(p.stockCritico),
        categoriaId: texto(p.categoria?.id), imagen: texto(p.imagen),
    };
}
