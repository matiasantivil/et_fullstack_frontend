/*
 * Pruebas de flujos completos y casos de error que no cubren las otras suites:
 * la aplicación completa con sus rutas, el carrito, el checkout y los mensajes
 * de error del panel cuando la API rechaza una operación.
 */
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import App from "../App.jsx";
import Carrito from "./Carrito.jsx";
import Checkout from "./Checkout.jsx";
import AdminProductos from "./admin/AdminProductos.jsx";
import AdminUsuarios from "./admin/AdminUsuarios.jsx";
import DetalleOrden from "./admin/DetalleOrden.jsx";
import FormUsuario from "./admin/FormUsuario.jsx";
import SelectorRegionComuna from "../components/SelectorRegionComuna.jsx";
import { authApi, ordenesApi, productosApi, regionesApi, usuariosApi } from "../services/api.js";
import { agregarLinea } from "../utils/carrito.js";
import { montar, PRODUCTO, sesionDe } from "../test-utils.jsx";

const OFERTA = { ...PRODUCTO, id: 2, codigo: "PZ-002", nombre: "Reino de Ceniza", precio: 34990, precioOferta: 27990 };
const ORDEN = {
    id: 7, fecha: "2026-12-01T10:00:00", cliente: "Carla Muñoz", correo: "cliente@gmail.com", direccionEnvio: "Los Carrera 555",
    comuna: "Concepción", estado: "PAGADA", total: 59980,
    detalles: [{ productoId: 1, codigo: "PZ-001", nombre: "Galaxia Rota", cantidad: 2, precioUnitario: 29990, subtotal: 59980 }],
};
const USUARIO = { id: 5, run: "111111111", nombre: "Carla", apellidos: "Muñoz", correo: "cliente@gmail.com", rol: "CLIENTE", regionId: 8, comunaId: 9001, direccion: "Los Carrera 555" };
const ERROR_409 = { response: { status: 409, data: { mensaje: "No se puede eliminar un producto que ya tiene órdenes" } } };

const esperar = () => act(() => new Promise((r) => setTimeout(r, 0)));
const carritoCon = (producto, cantidad) =>
    localStorage.setItem("pz_carrito_react", JSON.stringify(agregarLinea([], producto, cantidad).lineas));
const carritoGuardado = () => JSON.parse(localStorage.getItem("pz_carrito_react"));

describe("flujos completos y casos de error", () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(productosApi, "listar").and.resolveTo([PRODUCTO, OFERTA]);
        spyOn(productosApi, "ofertas").and.resolveTo([OFERTA]);
        spyOn(regionesApi, "listar").and.resolveTo([{ id: 8, nombre: "Biobío" }, { id: 13, nombre: "Metropolitana" }]);
        spyOn(regionesApi, "comunas").and.callFake((id) => Promise.resolve(
            Number(id) === 13 ? [{ id: 13101, nombre: "Santiago" }] : [{ id: 9001, nombre: "Concepción" }]));
        spyOn(authApi, "perfil").and.resolveTo(USUARIO);
        spyOn(window, "confirm").and.returnValue(true);
    });

    describe("aplicación completa", () => {
        it("muestra encabezado, contenido y pie, y el aviso al agregar se puede cerrar", async () => {
            montar(<App />, { ruta: "/ofertas" });
            await esperar();
            expect(screen.getByRole("banner")).toBeTruthy();
            expect(screen.getByRole("main")).toBeTruthy();
            expect(screen.getByRole("contentinfo")).toBeTruthy();

            fireEvent.click((await screen.findAllByRole("button", { name: /añadir al carrito/i }))[0]);
            const aviso = await screen.findByRole("status");
            expect(aviso.textContent).toContain("Reino de Ceniza");
            fireEvent.click(within(aviso).getByRole("button", { name: "Cerrar" }));
            expect(screen.queryByRole("status")).toBeNull();
            expect(carritoGuardado()[0].cantidad).toBe(1);
        });

        it("agrega desde los destacados de la página de inicio", async () => {
            montar(<App />, { ruta: "/" });
            fireEvent.click((await screen.findAllByRole("button", { name: /añadir al carrito/i }))[0]);
            expect(carritoGuardado().length).toBe(1);
        });

        it("muestra la página no encontrada para una ruta desconocida", async () => {
            montar(<App />, { ruta: "/no-existe" });
            await esperar();
            expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/no encontr/i);
        });
    });

    describe("carrito", () => {
        it("cambia cantidades, elimina una línea y recalcula el total", async () => {
            carritoCon(PRODUCTO, 2);
            montar(<Carrito />);
            expect(screen.getByTestId("total-carrito").textContent).toContain("59.980");

            fireEvent.click(screen.getByRole("button", { name: /agregar una unidad/i }));
            expect(carritoGuardado()[0].cantidad).toBe(3);
            expect(screen.getByTestId("total-carrito").textContent).toContain("89.970");

            fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
            expect(screen.getByTestId("carrito-vacio")).toBeTruthy();
            expect(carritoGuardado()).toEqual([]);
        });

        it("vacía el carrito y lleva al pago con Ir a pagar", async () => {
            carritoCon(PRODUCTO, 1);
            montar(
                <Routes>
                    <Route path="/" element={<Carrito />} />
                    <Route path="/checkout" element={<p>pantalla de pago</p>} />
                </Routes>,
            );
            fireEvent.click(screen.getByRole("button", { name: "Ir a pagar" }));
            expect(screen.getByText("pantalla de pago")).toBeTruthy();
        });

        it("deshabilita los botones cuando el carrito está vacío", () => {
            carritoCon(PRODUCTO, 1);
            montar(<Carrito />);
            fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
            expect(screen.getByRole("button", { name: "Ir a pagar" }).disabled).toBeTrue();
        });
    });

    describe("checkout", () => {
        it("avisa que el carrito está vacío", async () => {
            sesionDe("CLIENTE");
            montar(<Checkout />);
            await esperar();
            expect(screen.getByText(/tu carrito está vacío/i)).toBeTruthy();
        });

        it("al cambiar de región carga sus comunas y limpia la comuna elegida", async () => {
            sesionDe("CLIENTE");
            carritoCon(PRODUCTO, 1);
            montar(<Checkout />);
            await esperar();
            expect(screen.getByLabelText("Comuna").value).toBe("9001");

            fireEvent.change(screen.getByLabelText("Región"), { target: { value: "13" } });
            await esperar();
            expect(regionesApi.comunas).toHaveBeenCalledWith("13");
            expect(screen.getByLabelText("Comuna").value).toBe("");
            fireEvent.change(screen.getByLabelText("Comuna"), { target: { value: "13101" } });
            expect(screen.getByLabelText("Comuna").value).toBe("13101");

            fireEvent.change(screen.getByLabelText("Dirección"), { target: { value: "Av. Libertador 1" } });
            expect(screen.getByLabelText("Dirección").value).toBe("Av. Libertador 1");
        });
    });

    describe("selector de región y comuna", () => {
        it("deja la comuna deshabilitada sin región y tolera que la API falle", async () => {
            regionesApi.listar.and.rejectWith(new Error("sin conexión"));
            const onCambiar = jasmine.createSpy("onCambiar");
            montar(<SelectorRegionComuna regionId="" comunaId="" onCambiar={onCambiar} />);
            await esperar();
            expect(screen.getByLabelText("Comuna").disabled).toBeTrue();
            expect(screen.getByLabelText("Región").querySelectorAll("option").length).toBe(1);
        });

        it("si fallan las comunas deja la lista vacía", async () => {
            regionesApi.comunas.and.rejectWith(new Error("sin conexión"));
            montar(<SelectorRegionComuna regionId="8" comunaId="" onCambiar={() => {}} errores={{ comunaId: "Selecciona una comuna" }} />);
            await esperar();
            expect(screen.getByText("Selecciona una comuna")).toBeTruthy();
            expect(screen.getByLabelText("Comuna").querySelectorAll("option").length).toBe(1);
        });
    });

    describe("errores del panel", () => {
        beforeEach(() => sesionDe("ADMINISTRADOR"));

        it("muestra el 409 al eliminar un producto con órdenes", async () => {
            spyOn(productosApi, "eliminar").and.rejectWith(ERROR_409);
            montar(<AdminProductos />);
            await esperar();
            fireEvent.click(screen.getAllByRole("button", { name: /eliminar/i })[0]);
            expect((await screen.findByRole("alert")).textContent).toContain("ya tiene órdenes");
        });

        it("no elimina un usuario si se cancela la confirmación", async () => {
            spyOn(usuariosApi, "listar").and.resolveTo([USUARIO]);
            const eliminar = spyOn(usuariosApi, "eliminar").and.resolveTo();
            window.confirm.and.returnValue(false);
            montar(<AdminUsuarios />);
            await esperar();
            fireEvent.click(screen.getByRole("button", { name: /eliminar/i }));
            expect(eliminar).not.toHaveBeenCalled();
        });

        it("elimina un usuario confirmado y recarga la lista", async () => {
            const listar = spyOn(usuariosApi, "listar").and.resolveTo([USUARIO]);
            const eliminar = spyOn(usuariosApi, "eliminar").and.resolveTo();
            montar(<AdminUsuarios />);
            await esperar();
            fireEvent.click(screen.getByRole("button", { name: /eliminar/i }));
            expect(await screen.findByText("Usuario eliminado.")).toBeTruthy();
            expect(eliminar).toHaveBeenCalledWith(5);
            expect(listar).toHaveBeenCalledTimes(2);
        });

        it("muestra el error de la API al eliminar un usuario y permite cerrarlo", async () => {
            spyOn(usuariosApi, "listar").and.resolveTo([USUARIO]);
            spyOn(usuariosApi, "eliminar").and.rejectWith({ response: { status: 409, data: { mensaje: "No puedes eliminar tu propia cuenta" } } });
            montar(<AdminUsuarios />);
            await esperar();
            fireEvent.click(screen.getByRole("button", { name: /eliminar/i }));
            const alerta = await screen.findByRole("alert");
            expect(alerta.textContent).toContain("propia cuenta");
            fireEvent.click(within(alerta).getByRole("button"));
            expect(screen.queryByRole("alert")).toBeNull();
        });

        it("marca una orden como enviada y muestra el resultado", async () => {
            spyOn(ordenesApi, "obtener").and.resolveTo(ORDEN);
            const cambiar = spyOn(ordenesApi, "cambiarEstado").and.resolveTo({ ...ORDEN, estado: "ENVIADA" });
            montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/7" });
            await esperar();
            fireEvent.click(screen.getByRole("button", { name: "Marcar como enviada" }));
            expect(cambiar).toHaveBeenCalledWith("7", "ENVIADA");
            expect(await screen.findByText("La orden quedó ENVIADA.")).toBeTruthy();
        });

        it("muestra el error si la API no puede cambiar el estado", async () => {
            spyOn(ordenesApi, "obtener").and.resolveTo(ORDEN);
            spyOn(ordenesApi, "cambiarEstado").and.rejectWith(new Error("sin conexión"));
            montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/7" });
            await esperar();
            fireEvent.click(screen.getByRole("button", { name: "Rechazar" }));
            expect((await screen.findByRole("alert")).textContent).toContain("No se pudo conectar");
        });

        it("muestra el error si no existe la orden", async () => {
            spyOn(ordenesApi, "obtener").and.rejectWith({ response: { status: 404, data: { mensaje: "Orden no encontrada" } } });
            montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/99" });
            await esperar();
            expect(screen.getByRole("alert").textContent).toContain("Orden no encontrada");
        });

        it("muestra el error si no se puede cargar el usuario a editar", async () => {
            spyOn(usuariosApi, "obtener").and.rejectWith({ response: { status: 404, data: { mensaje: "Usuario no encontrado" } } });
            montar(<Routes><Route path="/admin/usuarios/:id" element={<FormUsuario />} /></Routes>, { ruta: "/admin/usuarios/99" });
            await esperar();
            await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Usuario no encontrado"));
        });
    });
});
