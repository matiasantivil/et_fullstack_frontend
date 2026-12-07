/*
 * Pruebas de las vistas que consumen los microservicios agregados: Blog, Reseñas, Favoritos,
 * Cupones, Carrito, Pagos, Despachos, Reportes e Inventario. La API se reemplaza con espías de
 * Jasmine (las respuestas por defecto están en test/index.cjs) para probar renderizado, estado,
 * eventos y las llamadas REST que hace cada vista.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import Blog, { fechaArticulo } from "./Blog.jsx";
import Checkout from "./Checkout.jsx";
import CompraExitosa from "./CompraExitosa.jsx";
import MisCompras from "./MisCompras.jsx";
import MisFavoritos from "./MisFavoritos.jsx";
import DetalleOrden from "./admin/DetalleOrden.jsx";
import Inventario, { validarMovimiento } from "./admin/Inventario.jsx";
import Cupones, { validarFormCupon } from "./admin/Cupones.jsx";
import Resenas from "../components/Resenas.jsx";
import BotonFavorito from "../components/BotonFavorito.jsx";
import { validarDespacho } from "../components/FormDespacho.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import {
    authApi, blogApi, carritoApi, cuponesApi, despachosApi, favoritosApi, inventarioApi, ordenesApi, pagosApi,
    productosApi, regionesApi, resenasApi,
} from "../services/api.js";
import { cambiosCarrito, unirCarritos } from "../utils/carrito.js";
import { validarCupon, validarTarjeta } from "../utils/validaciones.js";
import { montar, PRODUCTO, sesionDe } from "../test-utils.jsx";

const ORDEN = {
    id: 7, fecha: "2026-12-01T10:00:00", cliente: "Carla Muñoz", correo: "cliente@gmail.com", direccionEnvio: "Los Carrera 555",
    comuna: "Concepción", estado: "PAGADA", metodoEntrega: "DESPACHO", subtotal: 59980, descuento: 0, codigoCupon: null,
    costoEnvio: 0, total: 59980,
    detalles: [{ productoId: 1, codigo: "PZ-001", nombre: "Galaxia Rota", cantidad: 2, precioUnitario: 29990, subtotal: 59980 }],
};
const PERFIL = { id: 5, nombre: "Carla", apellidos: "Muñoz", correo: "cliente@gmail.com", rol: "CLIENTE", regionId: 8, comunaId: 9001, direccion: "Los Carrera 555" };

const esperar = () => act(() => new Promise((r) => setTimeout(r, 0)));
const escribir = (etiqueta, valor) => {
    const campo = screen.getByLabelText(etiqueta);
    fireEvent.change(campo, { target: { name: campo.name, value: valor } });
};

beforeEach(() => localStorage.clear());

describe("reglas de los microservicios (funciones puras)", () => {
    it("valida tarjetas con largo y dígito verificador Luhn", () => {
        expect(validarTarjeta("4111 1111 1111 1111")).toBe("");
        expect(validarTarjeta("4111-1111-1111-1112")).toContain("no es válido");
        expect(validarTarjeta("")).toContain("obligatorio");
        expect(validarTarjeta("4111abc")).toContain("solo puede tener números");
        expect(validarTarjeta("411111")).toContain("entre 13 y 19");
    });

    it("valida el código de cupón con la misma regla del backend", () => {
        expect(validarCupon("")).toBe("");
        expect(validarCupon("DUOC10")).toBe("");
        expect(validarCupon("A")).toContain("entre 3 y 30");
        expect(validarCupon("DUOC 10")).toContain("sin espacios");
    });

    it("une el carrito local con el del servidor respetando el tope", () => {
        const locales = [{ id: 1, nombre: "Galaxia Rota", precio: 29990, stock: 15, cantidad: 2 }];
        const remotos = [
            { productoId: 1, cantidad: 4, precioUnitario: 29990 },
            { productoId: 2, codigo: "PZ-002", nombre: "Reino de Ceniza", imagen: "x", precioUnitario: 27990, cantidad: 1, stockDisponible: 3 },
        ];
        const unidas = unirCarritos(locales, remotos);
        expect(unidas.map((l) => [l.id, l.cantidad])).toEqual([[1, 4], [2, 1]]);
        expect(unidas[1].precio).toBe(27990);
        expect(locales[0].cantidad).toBe(2);
    });

    it("calcula qué cambios del carrito enviar al servidor", () => {
        const previas = [{ id: 1, cantidad: 1 }, { id: 2, cantidad: 2 }];
        const actuales = [{ id: 1, cantidad: 3 }, { id: 3, cantidad: 1 }];
        const { fijar, quitar } = cambiosCarrito(previas, actuales);
        expect(fijar.map((l) => l.id)).toEqual([1, 3]);
        expect(quitar).toEqual([2]);
    });

    it("valida movimientos de inventario, cupones y despachos", () => {
        expect(validarMovimiento({ productoId: "", tipo: "ENTRADA", cantidad: "0", motivo: "" })).toEqual(jasmine.objectContaining({
            productoId: "Selecciona un producto.", cantidad: "La cantidad debe ser 1 o mayor.",
        }));
        expect(validarMovimiento({ productoId: "1", tipo: "AJUSTE", cantidad: "0", motivo: "Conteo" })).toEqual({});
        expect(validarFormCupon({ codigo: "VERANO 15", porcentaje: "95", montoMinimo: "" })).toEqual({
            codigo: "El código solo admite letras y números, sin espacios.", porcentaje: "El porcentaje máximo es 90.",
        });
        expect(validarDespacho({ empresa: "Starken", codigo: "AB12", fecha: "2026-01-01" }, "2026-12-07").fecha).toContain("anterior a hoy");
        expect(validarDespacho({ empresa: "Starken", codigo: "AB12", fecha: "" }, "2026-12-07")).toEqual({});
    });

    it("formatea la fecha ISO de un artículo", () => {
        expect(fechaArticulo("2026-11-18")).toBe("18 de noviembre de 2026");
        expect(fechaArticulo(null)).toBe("");
    });
});

describe("Blog (microservicio de Blog)", () => {
    it("muestra el error si la API no entrega el artículo", async () => {
        montar(<Routes><Route path="/blog/:slug" element={<Blog />} /></Routes>, { ruta: "/blog/no-existe" });
        expect((await screen.findByRole("alert")).textContent).toContain("Artículo no encontrado");
    });

    it("avisa cuando no hay artículos publicados", async () => {
        blogApi.listar.and.resolveTo([]);
        montar(<Blog />);
        expect(await screen.findByText("Aún no hay artículos publicados.")).toBeTruthy();
    });
});

describe("Reseñas (microservicio de Reseñas)", () => {
    const RESUMEN = {
        productoId: 1, cantidad: 2, promedio: 4.5,
        resenas: [
            { id: 1, productoId: 1, autor: "Carla", calificacion: 5, comentario: "Excelente", fecha: "2026-12-01T10:00:00" },
            { id: 2, productoId: 1, autor: "Pedro", calificacion: 4, comentario: null, fecha: "2026-12-02T10:00:00" },
        ],
    };

    it("lista las reseñas con su promedio e invita a iniciar sesión", async () => {
        resenasApi.delProducto.and.resolveTo(RESUMEN);
        montar(<Resenas productoId={1} />);
        await esperar();
        expect(resenasApi.delProducto).toHaveBeenCalledWith(1);
        expect(screen.getByTestId("resumen-resenas").textContent).toContain("4.5");
        expect(screen.getByText("Excelente")).toBeTruthy();
        expect(screen.getByRole("img", { name: "5.0 de 5 estrellas" })).toBeTruthy();
        expect(screen.getByText(/para dejar tu reseña/)).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Publicar reseña" })).toBeNull();
    });

    it("el cliente publica una reseña y la lista se recarga", async () => {
        sesionDe("CLIENTE", "Carla");
        spyOn(resenasApi, "crear").and.resolveTo({ id: 3 });
        montar(<Resenas productoId={1} />);
        await esperar();
        expect(screen.getByText("Este producto aún no tiene reseñas.")).toBeTruthy();
        escribir("Calificación", "4");
        escribir("Comentario (opcional)", "  Muy entretenido  ");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publicar reseña" })));
        expect(resenasApi.crear).toHaveBeenCalledWith(1, { calificacion: 4, comentario: "Muy entretenido" });
        expect(screen.getByText("¡Gracias! Tu reseña fue publicada.")).toBeTruthy();
        expect(resenasApi.delProducto).toHaveBeenCalledTimes(2);
    });

    it("muestra la regla de negocio si el cliente no compró el producto", async () => {
        sesionDe("CLIENTE", "Carla");
        spyOn(resenasApi, "crear").and.rejectWith({ response: { status: 409, data: { mensaje: "Solo puedes reseñar productos que hayas comprado" } } });
        montar(<Resenas productoId={1} />);
        await esperar();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publicar reseña" })));
        expect(screen.getByRole("alert").textContent).toContain("Solo puedes reseñar productos que hayas comprado");
    });

    it("no deja enviar un comentario de más de 500 caracteres", async () => {
        sesionDe("CLIENTE", "Carla");
        spyOn(resenasApi, "crear");
        montar(<Resenas productoId={1} />);
        await esperar();
        escribir("Comentario (opcional)", "x".repeat(501));
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Publicar reseña" })));
        expect(resenasApi.crear).not.toHaveBeenCalled();
        expect(screen.getByText(/no puede superar 500 caracteres/)).toBeTruthy();
    });

    it("el vendedor puede leer pero no publicar reseñas", async () => {
        sesionDe("VENDEDOR", "Bruno");
        montar(<Resenas productoId={1} />);
        await esperar();
        expect(screen.queryByRole("button", { name: "Publicar reseña" })).toBeNull();
    });
});

describe("Favoritos (microservicio de Favoritos)", () => {
    it("no se muestra sin sesión", () => {
        montar(<BotonFavorito productoId={1} />);
        expect(screen.queryByRole("button")).toBeNull();
    });

    it("marca y desmarca un producto como favorito", async () => {
        sesionDe("CLIENTE", "Carla");
        spyOn(favoritosApi, "agregar").and.resolveTo(PRODUCTO);
        spyOn(favoritosApi, "quitar").and.resolveTo(undefined);
        montar(<BotonFavorito productoId={1} />);
        await esperar();
        const boton = screen.getByRole("button", { name: /Agregar a favoritos/ });
        expect(boton.getAttribute("aria-pressed")).toBe("false");
        await act(async () => fireEvent.click(boton));
        expect(favoritosApi.agregar).toHaveBeenCalledWith(1);
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /En favoritos/ })));
        expect(favoritosApi.quitar).toHaveBeenCalledWith(1);
    });

    it("parte marcado si el producto ya está en la lista y muestra errores de la API", async () => {
        sesionDe("CLIENTE", "Carla");
        favoritosApi.listar.and.resolveTo([PRODUCTO]);
        spyOn(favoritosApi, "quitar").and.rejectWith({ response: { status: 404, data: { mensaje: "El producto no está en favoritos" } } });
        montar(<BotonFavorito productoId={1} />);
        await esperar();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /En favoritos/ })));
        expect(screen.getByRole("alert").textContent).toContain("no está en favoritos");
    });

    it("Mis favoritos lista los productos y permite agregarlos al carrito", async () => {
        sesionDe("CLIENTE", "Carla");
        favoritosApi.listar.and.resolveTo([PRODUCTO]);
        montar(<MisFavoritos />);
        await esperar();
        expect(screen.getByText("Galaxia Rota")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Añadir al carrito" }));
        expect(JSON.parse(localStorage.getItem("pz_carrito_react"))[0].id).toBe(1);
    });

    it("Mis favoritos avisa cuando la lista está vacía", async () => {
        sesionDe("CLIENTE", "Carla");
        montar(<MisFavoritos />);
        await esperar();
        expect(screen.getByTestId("sin-productos").textContent).toContain("Aún no tienes favoritos");
    });
});

describe("Carrito sincronizado (microservicio de Carrito)", () => {
    function VerCarrito() {
        const { lineas, agregar, quitar, vaciar } = useCarrito();
        return (
            <div>
                <span data-testid="lineas">{lineas.map((l) => `${l.id}x${l.cantidad}`).join(",")}</span>
                <button type="button" onClick={() => agregar(PRODUCTO, 1)}>agregar</button>
                <button type="button" onClick={() => quitar(2)}>quitar</button>
                <button type="button" onClick={vaciar}>vaciar</button>
            </div>
        );
    }

    it("sin sesión no llama al servidor", async () => {
        montar(<VerCarrito />);
        await esperar();
        fireEvent.click(screen.getByText("agregar"));
        await esperar();
        expect(carritoApi.ver).not.toHaveBeenCalled();
        expect(carritoApi.fijar).not.toHaveBeenCalled();
    });

    it("con sesión une el carrito remoto y replica cada cambio", async () => {
        sesionDe("CLIENTE", "Carla");
        localStorage.setItem("pz_carrito_react", JSON.stringify([{ id: 1, nombre: "Galaxia Rota", precio: 29990, stock: 15, cantidad: 1 }]));
        carritoApi.ver.and.resolveTo({ items: [{ productoId: 2, codigo: "PZ-002", nombre: "Reino de Ceniza", imagen: "x", precioUnitario: 27990, cantidad: 2, stockDisponible: 3 }] });
        montar(<VerCarrito />);
        await esperar();
        expect(screen.getByTestId("lineas").textContent).toBe("1x1,2x2");
        expect(carritoApi.fijar).toHaveBeenCalledWith(1, 1);

        fireEvent.click(screen.getByText("agregar"));
        await esperar();
        expect(carritoApi.fijar).toHaveBeenCalledWith(1, 2);

        fireEvent.click(screen.getByText("quitar"));
        await esperar();
        expect(carritoApi.quitar).toHaveBeenCalledWith(2);

        fireEvent.click(screen.getByText("vaciar"));
        await esperar();
        expect(carritoApi.vaciar).toHaveBeenCalled();
    });

    it("si el servidor no responde, el carrito sigue funcionando local", async () => {
        sesionDe("CLIENTE", "Carla");
        carritoApi.ver.and.rejectWith({});
        montar(<VerCarrito />);
        await esperar();
        fireEvent.click(screen.getByText("agregar"));
        await esperar();
        expect(screen.getByTestId("lineas").textContent).toBe("1x1");
        expect(carritoApi.fijar).not.toHaveBeenCalled();
    });
});

describe("Checkout con Cupones, Despachos y Pagos", () => {
    beforeEach(() => {
        sesionDe("CLIENTE", "Carla");
        localStorage.setItem("pz_carrito_react", JSON.stringify([{ id: 1, nombre: "Galaxia Rota", precio: 29990, stock: 15, cantidad: 2, imagen: "x" }]));
        spyOn(authApi, "perfil").and.resolveTo(PERFIL);
        spyOn(regionesApi, "listar").and.resolveTo([{ id: 8, nombre: "Biobío" }]);
        spyOn(regionesApi, "comunas").and.resolveTo([{ id: 9001, nombre: "Concepción" }]);
    });

    const rutas = (
        <Routes>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/compra-exitosa" element={<CompraExitosa />} />
            <Route path="/compra-fallida" element={<p>Pantalla de compra fallida</p>} />
        </Routes>
    );

    it("cotiza el envío en el microservicio de Despachos", async () => {
        despachosApi.cotizar.and.resolveTo({ metodo: "DESPACHO", subtotal: 59980, costoEnvio: 0, total: 59980, faltaParaEnvioGratis: 0 });
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        expect(despachosApi.cotizar).toHaveBeenCalledWith(59980, "DESPACHO");
        expect(screen.getByTestId("costo-envio").textContent).toContain("Gratis");
        fireEvent.click(screen.getByLabelText(/Retiro en tienda/));
        await esperar();
        expect(despachosApi.cotizar).toHaveBeenCalledWith(59980, "RETIRO_TIENDA");
    });

    it("aplica un cupón válido, descuenta el total y lo envía con la orden", async () => {
        spyOn(cuponesApi, "validar").and.resolveTo({ codigo: "DUOC10", porcentaje: 10, subtotal: 59980, descuento: 5998, totalConDescuento: 53982 });
        spyOn(ordenesApi, "crear").and.resolveTo({ ...ORDEN, descuento: 5998, codigoCupon: "DUOC10", total: 53982 });
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        await esperar();
        fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "duoc10" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Aplicar" })));
        expect(cuponesApi.validar).toHaveBeenCalledWith("DUOC10", 59980);
        expect(screen.getByTestId("descuento").textContent).toContain("5.998");
        expect(screen.getByRole("button", { name: /Pagar ahora/ }).textContent).toContain("53.982");

        escribir("Número de tarjeta", "4111111111111111");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        expect(ordenesApi.crear.calls.mostRecent().args[0].codigoCupon).toBe("DUOC10");
        await waitFor(() => expect(screen.getByText(/Descuento \(cupón DUOC10\)/)).toBeTruthy());
    });

    it("muestra el motivo si el cupón no se puede usar", async () => {
        spyOn(cuponesApi, "validar").and.rejectWith({ response: { status: 409, data: { mensaje: "El cupón requiere una compra mínima de $40000" } } });
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
        expect(screen.getByText("Escribe el código del cupón.")).toBeTruthy();
        fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "PIXEL20" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Aplicar" })));
        expect(screen.getByText("El cupón requiere una compra mínima de $40000")).toBeTruthy();
        expect(screen.queryByTestId("descuento")).toBeNull();
    });

    it("valida la tarjeta antes de crear la orden", async () => {
        spyOn(ordenesApi, "crear");
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        await esperar();
        escribir("Número de tarjeta", "1234 5678 9012 3456");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        expect(screen.getByText(/El número de tarjeta no es válido/)).toBeTruthy();
        expect(ordenesApi.crear).not.toHaveBeenCalled();
    });

    it("si el banco rechaza el pago, cancela la orden y no vacía el carrito", async () => {
        spyOn(ordenesApi, "crear").and.resolveTo(ORDEN);
        spyOn(ordenesApi, "cancelar").and.resolveTo({ ...ORDEN, estado: "CANCELADA" });
        pagosApi.pagar.and.resolveTo({ id: 2, ordenId: 7, estado: "RECHAZADO", medio: "TARJETA_DEBITO", ultimosDigitos: "0000" });
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        await esperar();
        escribir("Medio de pago", "TARJETA_DEBITO");
        escribir("Número de tarjeta", "4111111111090000");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        await waitFor(() => expect(screen.getByText("Pantalla de compra fallida")).toBeTruthy());
        expect(pagosApi.pagar).toHaveBeenCalledWith({ ordenId: 7, medio: "TARJETA_DEBITO", numeroTarjeta: "4111111111090000" });
        expect(ordenesApi.cancelar).toHaveBeenCalledWith(7);
        expect(JSON.parse(localStorage.getItem("pz_carrito_react")).length).toBe(1);
    });

    it("si el pago falla por un error de la API, también anula la orden", async () => {
        spyOn(ordenesApi, "crear").and.resolveTo(ORDEN);
        spyOn(ordenesApi, "cancelar").and.resolveTo({});
        pagosApi.pagar.and.rejectWith({});
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        await esperar();
        escribir("Medio de pago", "TRANSFERENCIA");
        expect(screen.queryByLabelText("Número de tarjeta")).toBeNull();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        await waitFor(() => expect(screen.getByText("Pantalla de compra fallida")).toBeTruthy());
        expect(pagosApi.pagar.calls.mostRecent().args[0].numeroTarjeta).toBeNull();
        expect(ordenesApi.cancelar).toHaveBeenCalledWith(7);
    });
});

describe("Seguimiento del despacho (microservicio de Despachos)", () => {
    it("el cliente abre el seguimiento de su compra", async () => {
        sesionDe("CLIENTE", "Carla");
        spyOn(ordenesApi, "mias").and.resolveTo([{ ...ORDEN, descuento: 2000, codigoCupon: "DUOC10" }]);
        despachosApi.seguimiento.and.resolveTo({
            ordenId: 7, estado: "ENVIADA", metodoEntrega: "DESPACHO", empresa: "Starken", codigoSeguimiento: "STK123", fechaEstimada: "2026-12-10",
            etapas: [{ nombre: "Pagada", completada: true }, { nombre: "Enviada", completada: true }, { nombre: "Entregada", completada: false }],
        });
        montar(<MisCompras />);
        await esperar();
        expect(screen.getByText(/Descuento cupón DUOC10/)).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ver seguimiento" })));
        await esperar();
        expect(despachosApi.seguimiento).toHaveBeenCalledWith(7);
        expect(screen.getByTestId("seguimiento-7").textContent).toContain("STK123");
        expect(screen.getByText("(pendiente)", { exact: false })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Ocultar seguimiento" }));
        expect(screen.queryByTestId("seguimiento-7")).toBeNull();
    });
});

describe("Detalle de orden con Pagos y Despachos", () => {
    const PAGO = { id: 4, ordenId: 7, monto: 59980, medio: "TARJETA_CREDITO", estado: "APROBADO", codigoAutorizacion: "AUT-111111", ultimosDigitos: "1111", fecha: "2026-12-01T10:00:00" };
    const ver = () => montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/7" });

    it("el administrador ve el pago y registra el despacho", async () => {
        sesionDe("ADMINISTRADOR");
        spyOn(ordenesApi, "obtener").and.resolveTo(ORDEN);
        pagosApi.deOrden.and.resolveTo([PAGO]);
        spyOn(despachosApi, "registrar").and.resolveTo({});
        ver();
        await esperar();
        await esperar();
        expect(pagosApi.deOrden).toHaveBeenCalledWith(7);
        expect(screen.getByText("AUT-111111")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Reembolsar" })).toBeNull();

        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar despacho" })));
        expect(screen.getByText("Selecciona…", { selector: "option" })).toBeTruthy();
        expect(despachosApi.registrar).not.toHaveBeenCalled();
        escribir("Empresa", "Starken");
        escribir("Código de seguimiento", "STK123");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar despacho" })));
        expect(despachosApi.registrar).toHaveBeenCalledWith(7, { empresa: "Starken", codigoSeguimiento: "STK123", fechaEstimada: null });
        expect(screen.getByText("Despacho registrado.")).toBeTruthy();
        expect(despachosApi.seguimiento).toHaveBeenCalledTimes(2);
    });

    it("el administrador reembolsa el pago de una orden cancelada", async () => {
        sesionDe("ADMINISTRADOR");
        spyOn(ordenesApi, "obtener").and.resolveTo({ ...ORDEN, estado: "CANCELADA" });
        pagosApi.deOrden.and.resolveTo([PAGO]);
        spyOn(pagosApi, "reembolsar").and.resolveTo({ ...PAGO, estado: "REEMBOLSADO" });
        ver();
        await esperar();
        await esperar();
        expect(screen.queryByRole("button", { name: "Guardar despacho" })).toBeNull();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Reembolsar" })));
        expect(pagosApi.reembolsar).toHaveBeenCalledWith(4);
        expect(screen.getByText(/Se reembolsaron/)).toBeTruthy();
    });

    it("el vendedor ve pagos y seguimiento pero no puede registrar ni reembolsar", async () => {
        sesionDe("VENDEDOR", "Bruno");
        spyOn(ordenesApi, "obtener").and.resolveTo({ ...ORDEN, estado: "CANCELADA" });
        pagosApi.deOrden.and.resolveTo([]);
        ver();
        await esperar();
        await esperar();
        expect(screen.getByText("La orden no tiene pagos registrados.")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Guardar despacho" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Reembolsar" })).toBeNull();
    });
});

describe("Compra exitosa con datos del pago", () => {
    it("muestra el código de autorización y los últimos dígitos", () => {
        const pago = { estado: "APROBADO", medio: "TARJETA_CREDITO", ultimosDigitos: "1111", codigoAutorizacion: "AUT-999999" };
        montar(<Routes><Route path="/" element={<CompraExitosa />} /></Routes>, { ruta: { pathname: "/", state: { orden: ORDEN, pago } } });
        expect(screen.getByTestId("datos-pago").textContent).toContain("tarjeta de crédito terminada en 1111");
        expect(screen.getByText("AUT-999999")).toBeTruthy();
    });
});

describe("Inventario (microservicio de Inventario)", () => {
    const MOV = { id: 1, producto: { id: 1, nombre: "Galaxia Rota" }, tipo: "ENTRADA", cantidad: 5, stockAnterior: 15, stockNuevo: 20, motivo: "Compra a proveedor", responsable: "admin@duoc.cl", fecha: "2026-12-01T10:00:00" };

    beforeEach(() => {
        sesionDe("ADMINISTRADOR");
        spyOn(productosApi, "listar").and.resolveTo([PRODUCTO]);
    });

    it("lista los movimientos, filtra por producto y registra una entrada", async () => {
        spyOn(inventarioApi, "movimientos").and.resolveTo([MOV]);
        spyOn(inventarioApi, "registrar").and.resolveTo({ ...MOV, id: 2 });
        montar(<Inventario />);
        await esperar();
        expect(screen.getByText("Compra a proveedor")).toBeTruthy();
        expect(screen.getByText("15 → 20")).toBeTruthy();

        fireEvent.change(screen.getByLabelText("Filtrar por producto"), { target: { value: "1" } });
        await esperar();
        expect(inventarioApi.movimientos).toHaveBeenCalledWith("1");

        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Registrar" })));
        expect(inventarioApi.registrar).not.toHaveBeenCalled();
        escribir("Producto", "1");
        escribir("Cantidad", "5");
        escribir("Motivo", "Compra a proveedor");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Registrar" })));
        expect(inventarioApi.registrar).toHaveBeenCalledWith({ productoId: 1, tipo: "ENTRADA", cantidad: 5, motivo: "Compra a proveedor" });
        expect(screen.getByText("Stock de Galaxia Rota: 15 → 20.")).toBeTruthy();
    });

    it("en un ajuste la cantidad es el stock contado y muestra los errores de la API", async () => {
        spyOn(inventarioApi, "movimientos").and.resolveTo([]);
        spyOn(inventarioApi, "registrar").and.rejectWith({ response: { status: 409, data: { mensaje: "No hay stock suficiente para la salida (disponible: 15)" } } });
        montar(<Inventario />);
        await esperar();
        expect(screen.getByText("No hay movimientos registrados.")).toBeTruthy();
        escribir("Tipo", "AJUSTE");
        expect(screen.getByLabelText("Stock contado")).toBeTruthy();
        escribir("Tipo", "SALIDA");
        escribir("Producto", "1");
        escribir("Cantidad", "99");
        escribir("Motivo", "Merma");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Registrar" })));
        expect(screen.getByRole("alert").textContent).toContain("No hay stock suficiente");
    });
});

describe("Cupones (microservicio de Cupones)", () => {
    const CUPON = { id: 1, codigo: "DUOC10", porcentaje: 10, montoMinimo: 0, vence: null, activo: true };

    beforeEach(() => sesionDe("ADMINISTRADOR"));

    it("crea un cupón validando el formulario", async () => {
        spyOn(cuponesApi, "listar").and.resolveTo([CUPON]);
        spyOn(cuponesApi, "crear").and.resolveTo({ ...CUPON, id: 2, codigo: "VERANO15" });
        montar(<Cupones />);
        await esperar();
        expect(screen.getByText("Sin mínimo")).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Crear cupón" })));
        expect(cuponesApi.crear).not.toHaveBeenCalled();
        escribir("Código", "verano15");
        escribir("Descuento (%)", "15");
        escribir("Compra mínima (opcional)", "20000");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Crear cupón" })));
        expect(cuponesApi.crear).toHaveBeenCalledWith({ codigo: "VERANO15", porcentaje: 15, montoMinimo: 20000, vence: null, activo: true });
        expect(screen.getByText("Cupón VERANO15 creado.")).toBeTruthy();
    });

    it("edita, desactiva y elimina un cupón", async () => {
        spyOn(cuponesApi, "listar").and.resolveTo([CUPON]);
        spyOn(cuponesApi, "actualizar").and.resolveTo({ ...CUPON, activo: false });
        spyOn(cuponesApi, "eliminar").and.resolveTo(undefined);
        spyOn(window, "confirm").and.returnValue(true);
        montar(<Cupones />);
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: "Editar" }));
        expect(screen.getByLabelText("Código").disabled).toBeTrue();
        fireEvent.click(screen.getByLabelText("Activo"));
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })));
        expect(cuponesApi.actualizar).toHaveBeenCalledWith(1, { codigo: "DUOC10", porcentaje: 10, montoMinimo: 0, vence: null, activo: false });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Eliminar" })));
        expect(cuponesApi.eliminar).toHaveBeenCalledWith(1);
        expect(screen.getByText("Cupón DUOC10 eliminado.")).toBeTruthy();
    });

    it("muestra el error de la API y permite cancelar la edición", async () => {
        spyOn(cuponesApi, "listar").and.resolveTo([CUPON]);
        spyOn(cuponesApi, "eliminar").and.rejectWith({ response: { status: 403, data: { mensaje: "Acceso denegado" } } });
        spyOn(window, "confirm").and.returnValues(false, true);
        montar(<Cupones />);
        await esperar();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Eliminar" })));
        expect(cuponesApi.eliminar).not.toHaveBeenCalled();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Eliminar" })));
        expect(screen.getByRole("alert").textContent).toContain("Acceso denegado");
        fireEvent.click(screen.getByRole("button", { name: "Editar" }));
        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(screen.getByRole("button", { name: "Crear cupón" })).toBeTruthy();
    });
});
