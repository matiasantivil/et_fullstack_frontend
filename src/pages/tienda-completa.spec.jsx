/*
 * Pruebas de las funciones de tienda agregadas en la versión final:
 * opciones de entrega en el checkout, cancelar una compra, editar el perfil,
 * cambiar la contraseña y filtrar/gestionar órdenes en el panel.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import Checkout from "./Checkout.jsx";
import MisCompras from "./MisCompras.jsx";
import MiPerfil, { validarCambioPassword, validarPerfil } from "./MiPerfil.jsx";
import AdminOrdenes, { filtrarOrdenes } from "./admin/AdminOrdenes.jsx";
import DetalleOrden from "./admin/DetalleOrden.jsx";
import Encabezado from "../components/Encabezado.jsx";
import Productos, { ordenarProductos } from "./Productos.jsx";
import { authApi, categoriasApi, ordenesApi, productosApi, regionesApi } from "../services/api.js";
import { montar, sesionDe } from "../test-utils.jsx";

const esperar = () => act(() => new Promise((r) => setTimeout(r, 0)));
const ORDEN = {
    id: 7, fecha: "2026-12-01T10:00:00", cliente: "Carla Muñoz", correo: "cliente@gmail.com", direccionEnvio: "Los Carrera 555",
    comuna: "Concepción", estado: "PAGADA", metodoEntrega: "DESPACHO", subtotal: 29990, costoEnvio: 3990, total: 33980,
    detalles: [{ productoId: 1, codigo: "PZ-001", nombre: "Galaxia Rota", cantidad: 1, precioUnitario: 29990, subtotal: 29990 }],
};
const PERFIL = { id: 5, run: "111111111", nombre: "Carla", apellidos: "Muñoz", correo: "cliente@gmail.com", rol: "CLIENTE", regionId: 8, comunaId: 9001, comuna: "Concepción", direccion: "Los Carrera 555", fechaNacimiento: null };

describe("funciones de tienda completa", () => {
beforeEach(() => {
    localStorage.clear();
    spyOn(regionesApi, "listar").and.resolveTo([{ id: 8, nombre: "Biobío" }]);
    spyOn(regionesApi, "comunas").and.resolveTo([{ id: 9001, nombre: "Concepción" }]);
    spyOn(authApi, "perfil").and.resolveTo(PERFIL);
});

describe("checkout con opciones de entrega", () => {
    beforeEach(() => {
        sesionDe("CLIENTE", "Carla");
        localStorage.setItem("pz_carrito_react", JSON.stringify([{ id: 1, nombre: "Galaxia Rota", precio: 29990, stock: 15, cantidad: 1, imagen: "x" }]));
    });

    it("suma el despacho bajo $50.000 y avisa cuánto falta para el envío gratis", async () => {
        montar(<Checkout />);
        await esperar();
        expect(screen.getByTestId("costo-envio").textContent).toContain("3.990");
        expect(screen.getByText(/para tener despacho gratis/)).toBeTruthy();
        expect(screen.getByRole("button", { name: /Pagar ahora/ }).textContent).toContain("33.980");
    });

    it("el retiro en tienda es gratis y se envía a la API", async () => {
        spyOn(ordenesApi, "crear").and.resolveTo({ ...ORDEN, metodoEntrega: "RETIRO_TIENDA", costoEnvio: 0, total: 29990 });
        montar(<Routes><Route path="/" element={<Checkout />} /><Route path="/compra-exitosa" element={<p>ok</p>} /></Routes>);
        await esperar();
        await esperar();
        fireEvent.click(screen.getByLabelText(/Retiro en tienda/));
        expect(screen.getByTestId("costo-envio").textContent).toContain("Gratis");
        fireEvent.change(screen.getByLabelText("Medio de pago"), { target: { name: "medioPago", value: "TRANSFERENCIA" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        expect(ordenesApi.crear.calls.mostRecent().args[0].metodoEntrega).toBe("RETIRO_TIENDA");
    });
});

describe("mis compras", () => {
    beforeEach(() => sesionDe("CLIENTE", "Carla"));

    it("permite cancelar una orden pagada y recarga el historial", async () => {
        const mias = spyOn(ordenesApi, "mias").and.resolveTo([ORDEN, { ...ORDEN, id: 8, estado: "ENVIADA" }]);
        spyOn(ordenesApi, "cancelar").and.resolveTo({ ...ORDEN, estado: "CANCELADA" });
        spyOn(window, "confirm").and.returnValue(true);
        montar(<MisCompras />);
        await esperar();
        const botones = screen.getAllByRole("button", { name: "Cancelar orden" });
        expect(botones.length).toBe(1);
        await act(async () => fireEvent.click(botones[0]));
        expect(ordenesApi.cancelar).toHaveBeenCalledWith(7);
        expect(screen.getByText("La orden N° 7 fue cancelada.")).toBeTruthy();
        expect(mias).toHaveBeenCalledTimes(2);
    });

    it("no cancela si el cliente no confirma y muestra el error de la API", async () => {
        spyOn(ordenesApi, "mias").and.resolveTo([ORDEN]);
        const cancelar = spyOn(ordenesApi, "cancelar").and.rejectWith({ response: { status: 409, data: { mensaje: "Ya fue enviada" } } });
        const confirmar = spyOn(window, "confirm").and.returnValue(false);
        montar(<MisCompras />);
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: "Cancelar orden" }));
        expect(cancelar).not.toHaveBeenCalled();
        confirmar.and.returnValue(true);
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancelar orden" })));
        expect(screen.getByText("Ya fue enviada")).toBeTruthy();
    });
});

describe("mi perfil", () => {
    beforeEach(() => sesionDe("CLIENTE", "Carla"));

    it("valida los datos personales y la contraseña", () => {
        expect(validarPerfil({ ...PERFIL, nombre: "" }).nombre).toBeTruthy();
        expect(validarPerfil(PERFIL)).toEqual({});
        expect(validarCambioPassword({ actual: "", nueva: "12", confirmacion: "13" })).toEqual(jasmine.objectContaining({
            actual: jasmine.any(String), nueva: jasmine.any(String), confirmacion: jasmine.any(String),
        }));
    });

    it("guarda los cambios y actualiza el nombre en la sesión", async () => {
        spyOn(authApi, "actualizarPerfil").and.callFake(async (p) => ({ ...PERFIL, ...p }));
        montar(<><Encabezado /><MiPerfil /></>);
        await esperar();
        await esperar();
        fireEvent.change(screen.getByLabelText("Nombre"), { target: { name: "nombre", value: "Camila" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })));
        expect(authApi.actualizarPerfil).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: "Camila", comunaId: 9001 }));
        expect(screen.getByText("Tus datos fueron actualizados.")).toBeTruthy();
        expect(JSON.parse(localStorage.getItem("pz_sesion")).usuario.nombre).toBe("Camila");
    });

    it("cambia la contraseña y muestra el error si la actual es incorrecta", async () => {
        const cambiar = spyOn(authApi, "cambiarPassword").and.rejectWith({ response: { status: 409, data: { mensaje: "La contraseña actual no es correcta" } } });
        montar(<MiPerfil />);
        await esperar();
        fireEvent.change(screen.getByLabelText("Contraseña actual"), { target: { value: "mala" } });
        fireEvent.change(screen.getByLabelText("Nueva contraseña"), { target: { value: "nueva1" } });
        fireEvent.change(screen.getByLabelText("Repetir nueva contraseña"), { target: { value: "nueva1" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" })));
        expect(cambiar).toHaveBeenCalledWith("mala", "nueva1");
        expect(screen.getByText("La contraseña actual no es correcta")).toBeTruthy();
        cambiar.and.resolveTo(undefined);
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" })));
        expect(screen.getByText("Tu contraseña fue cambiada.")).toBeTruthy();
        expect(screen.getByLabelText("Contraseña actual").value).toBe("");
    });

    it("muestra un error si no se puede cargar el perfil", async () => {
        authApi.perfil.and.rejectWith({ response: { status: 401, data: { mensaje: "Debes iniciar sesión" } } });
        montar(<MiPerfil />);
        await esperar();
        expect(screen.getByText("Debes iniciar sesión")).toBeTruthy();
    });
});

describe("gestión de órdenes en el panel", () => {
    const ORDENES = [ORDEN, { ...ORDEN, id: 8, estado: "ENVIADA", cliente: "Pedro Pérez", correo: "pedro@gmail.com" }];

    it("filtra por estado y por texto", () => {
        expect(filtrarOrdenes(ORDENES, "ENVIADA", "").map((o) => o.id)).toEqual([8]);
        expect(filtrarOrdenes(ORDENES, "", "carla").map((o) => o.id)).toEqual([7]);
        expect(filtrarOrdenes(ORDENES, "", "8").map((o) => o.id)).toEqual([8]);
    });

    it("la tabla aplica los filtros", async () => {
        sesionDe("ADMINISTRADOR");
        spyOn(ordenesApi, "listar").and.resolveTo(ORDENES);
        montar(<AdminOrdenes />);
        await esperar();
        fireEvent.change(screen.getByLabelText("Estado"), { target: { value: "ENTREGADA" } });
        expect(screen.getByText("No hay órdenes con esos filtros.")).toBeTruthy();
    });

    it("una orden enviada se puede marcar como entregada", async () => {
        sesionDe("ADMINISTRADOR");
        spyOn(ordenesApi, "obtener").and.resolveTo({ ...ORDEN, estado: "ENVIADA" });
        spyOn(ordenesApi, "cambiarEstado").and.resolveTo({ ...ORDEN, estado: "ENTREGADA" });
        montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/7" });
        await esperar();
        expect(screen.getByText("Despacho a domicilio")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Rechazar" })).toBeNull();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Marcar como entregada" })));
        await waitFor(() => expect(ordenesApi.cambiarEstado).toHaveBeenCalledWith("7", "ENTREGADA"));
    });
});

describe("ordenar y filtrar el catálogo", () => {
    const A = { id: 1, nombre: "Zeta", precio: 1000, precioOferta: null, stock: 0, categoria: { id: 1 } };
    const B = { id: 2, nombre: "Alfa", precio: 5000, precioOferta: 500, stock: 3, categoria: { id: 1 } };
    const C = { id: 3, nombre: "Beta", precio: 3000, precioOferta: null, stock: 2, categoria: { id: 1 } };

    it("ordena por nombre y por precio final (considera ofertas)", () => {
        expect(ordenarProductos([A, B, C], "nombre").map((p) => p.id)).toEqual([2, 3, 1]);
        expect(ordenarProductos([A, B, C], "precio-asc").map((p) => p.id)).toEqual([2, 1, 3]);
        expect(ordenarProductos([A, B, C], "precio-desc").map((p) => p.id)).toEqual([3, 1, 2]);
        expect(ordenarProductos([A, B, C], "").map((p) => p.id)).toEqual([1, 2, 3]);
    });

    it("oculta los agotados con el filtro de disponibilidad", async () => {
        spyOn(productosApi, "listar").and.resolveTo([
            { ...A, imagen: "x" }, { ...B, imagen: "x" }, { ...C, imagen: "x" },
        ]);
        spyOn(categoriasApi, "listar").and.resolveTo([{ id: 1, nombre: "Acción" }]);
        montar(<Productos />);
        await esperar();
        expect(screen.getByText("3 resultado(s)")).toBeTruthy();
        fireEvent.click(screen.getByLabelText("Solo productos con stock"));
        expect(screen.getByText("2 resultado(s)")).toBeTruthy();
        fireEvent.change(screen.getByLabelText("Ordenar por"), { target: { value: "nombre" } });
        expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent).slice(0, 2)).toEqual(["Alfa", "Beta"]);
    });
});
});
