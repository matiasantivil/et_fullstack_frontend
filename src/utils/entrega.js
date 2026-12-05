/*
 * Reglas de entrega (las mismas que valida el backend en OrdenService):
 * - Despacho a domicilio: $3.990, gratis desde $50.000 en productos.
 * - Retiro en tienda: siempre gratis.
 * El backend recalcula el costo; aquí solo se muestra al cliente antes de pagar.
 */
export const COSTO_DESPACHO = 3990;
export const ENVIO_GRATIS_DESDE = 50000;

export const METODOS_ENTREGA = [
    { valor: "DESPACHO", texto: "Despacho a domicilio", detalle: "Llega en 2 a 4 días hábiles." },
    { valor: "RETIRO_TIENDA", texto: "Retiro en tienda", detalle: "Gratis. Retira en PixelZone Concepción desde el día siguiente." },
];

export function costoEnvio(metodo, subtotal) {
    if (metodo === "RETIRO_TIENDA") return 0;
    return Number(subtotal) >= ENVIO_GRATIS_DESDE ? 0 : COSTO_DESPACHO;
}

/* Cuánto le falta al cliente para tener envío gratis (0 si ya lo tiene). */
export function faltaParaEnvioGratis(subtotal) {
    return Math.max(0, ENVIO_GRATIS_DESDE - Number(subtotal));
}

export const textoMetodo = (valor) => METODOS_ENTREGA.find((m) => m.valor === valor)?.texto ?? "Despacho a domicilio";
