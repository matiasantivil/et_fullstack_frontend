/* Punto de entrada de Karma: carga todas las pruebas de src/ y todos los módulos (para medir cobertura). */
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

/*
 * Respuestas por defecto de los microservicios que se consultan en segundo plano (carrito remoto,
 * favoritos, cotización de despacho, blog, reseñas y pagos). Así ninguna prueba llama al backend real;
 * cada prueba puede cambiar la respuesta con, por ejemplo, despachosApi.cotizar.and.resolveTo(...).
 */
const api = require("../src/services/api.js");
const { costoEnvio, faltaParaEnvioGratis } = require("../src/utils/entrega.js");
const { ARTICULOS } = require("../src/data/articulos.js");

beforeEach(() => {
    spyOn(api.carritoApi, "ver").and.resolveTo({ items: [], unidades: 0, subtotal: 0 });
    spyOn(api.carritoApi, "fijar").and.resolveTo({});
    spyOn(api.carritoApi, "quitar").and.resolveTo({});
    spyOn(api.carritoApi, "vaciar").and.resolveTo(undefined);
    spyOn(api.favoritosApi, "listar").and.resolveTo([]);
    spyOn(api.despachosApi, "cotizar").and.callFake(async (subtotal, metodo) => {
        const envio = costoEnvio(metodo, subtotal);
        return { metodo, subtotal, costoEnvio: envio, total: subtotal + envio,
            faltaParaEnvioGratis: metodo === "DESPACHO" ? faltaParaEnvioGratis(subtotal) : 0 };
    });
    spyOn(api.blogApi, "listar").and.resolveTo(ARTICULOS);
    spyOn(api.blogApi, "obtener").and.callFake(async (slug) => {
        const articulo = ARTICULOS.find((a) => a.slug === slug);
        if (!articulo) throw { response: { status: 404, data: { mensaje: "Artículo no encontrado" } } };
        return articulo;
    });
    spyOn(api.resenasApi, "delProducto").and.resolveTo({ productoId: 1, cantidad: 0, promedio: 0, resenas: [] });
    spyOn(api.pagosApi, "deOrden").and.resolveTo([]);
    spyOn(api.despachosApi, "seguimiento").and.callFake(async (ordenId) => ({
        ordenId, estado: "PAGADA", metodoEntrega: "DESPACHO", empresa: null, codigoSeguimiento: null, fechaEstimada: null,
        etapas: [{ nombre: "Pagada", completada: true }, { nombre: "Enviada", completada: false }, { nombre: "Entregada", completada: false }],
    }));
    spyOn(api.pagosApi, "pagar").and.callFake(async ({ ordenId, medio }) => ({
        id: 1, ordenId, monto: 0, medio, estado: "APROBADO", codigoAutorizacion: "AUT-123456", ultimosDigitos: "1111",
    }));
});

const pruebas = require.context("../src", true, /\.spec\.jsx?$/);
pruebas.keys().forEach(pruebas);

const fuentes = require.context("../src", true, /^(?!.*(\.spec\.|main\.jsx)).*\.jsx?$/);
fuentes.keys().forEach(fuentes);
