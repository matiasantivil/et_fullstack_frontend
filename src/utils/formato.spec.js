import { formatearFecha, formatearPrecio, porcentajeDescuento, precioFinal } from "./formato.js";

describe("formato", () => {
    it("formatea precios en pesos chilenos y muestra GRATIS para 0", () => {
        expect(formatearPrecio(0)).toBe("GRATIS");
        expect(formatearPrecio(29990)).toContain("29.990");
        expect(formatearPrecio(null)).toBe("GRATIS");
    });
    it("formatea fechas y tolera valores vacíos", () => {
        expect(formatearFecha(null)).toBe("");
        expect(formatearFecha("2026-12-01T10:00:00")).toContain("2026");
    });
    it("calcula el precio final y el porcentaje de descuento", () => {
        expect(precioFinal({ precio: 100, precioOferta: null })).toBe(100);
        expect(precioFinal({ precio: 100, precioOferta: 80 })).toBe(80);
        expect(porcentajeDescuento({ precio: 100, precioOferta: 80 })).toBe(20);
        expect(porcentajeDescuento({ precio: 100, precioOferta: null })).toBe(0);
        expect(porcentajeDescuento({ precio: 0, precioOferta: 0 })).toBe(0);
    });
});
