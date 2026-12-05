/* Estados de una orden y cómo se muestran (mismo ciclo que EstadoOrden en el backend). */
export const ESTADOS_ORDEN = ["PAGADA", "ENVIADA", "ENTREGADA", "CANCELADA", "RECHAZADA"];

export { COLOR_ESTADO } from "./formato.js";

/* El cliente puede cancelar solo mientras la orden no ha sido enviada. */
export const puedeCancelar = (orden) => orden?.estado === "PAGADA";

/* Siguientes estados que el administrador puede asignar desde el estado actual. */
export function siguientesEstados(estado) {
    if (estado === "PAGADA") return ["ENVIADA", "RECHAZADA"];
    if (estado === "ENVIADA") return ["ENTREGADA"];
    return [];
}
