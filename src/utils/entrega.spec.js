import { COSTO_DESPACHO, costoEnvio, faltaParaEnvioGratis, textoMetodo } from "./entrega.js";
import { puedeCancelar, siguientesEstados } from "./estados.js";

describe("reglas de entrega", () => {
    it("cobra despacho bajo $50.000 y es gratis desde ese monto", () => {
        expect(costoEnvio("DESPACHO", 10000)).toBe(COSTO_DESPACHO);
        expect(costoEnvio("DESPACHO", 50000)).toBe(0);
    });

    it("el retiro en tienda siempre es gratis", () => {
        expect(costoEnvio("RETIRO_TIENDA", 1000)).toBe(0);
    });

    it("calcula cuánto falta para el envío gratis", () => {
        expect(faltaParaEnvioGratis(45000)).toBe(5000);
        expect(faltaParaEnvioGratis(60000)).toBe(0);
    });

    it("muestra el nombre del método de entrega", () => {
        expect(textoMetodo("RETIRO_TIENDA")).toBe("Retiro en tienda");
        expect(textoMetodo(undefined)).toBe("Despacho a domicilio");
    });
});

describe("estados de la orden", () => {
    it("solo una orden PAGADA se puede cancelar", () => {
        expect(puedeCancelar({ estado: "PAGADA" })).toBeTrue();
        expect(puedeCancelar({ estado: "ENVIADA" })).toBeFalse();
    });

    it("define las transiciones del administrador", () => {
        expect(siguientesEstados("PAGADA")).toEqual(["ENVIADA", "RECHAZADA"]);
        expect(siguientesEstados("ENVIADA")).toEqual(["ENTREGADA"]);
        expect(siguientesEstados("CANCELADA")).toEqual([]);
    });
});
