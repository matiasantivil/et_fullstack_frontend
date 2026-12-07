/*
 * Pruebas de las vistas que consumen la API. Los servicios se reemplazan con
 * espías de Jasmine (spyOn) que devuelven datos de ejemplo, así se prueba el
 * renderizado, los estados de carga/error y los eventos sin levantar el backend.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import Inicio from "./Inicio.jsx";
import Productos from "./Productos.jsx";
import Categorias from "./Categorias.jsx";
import Ofertas from "./Ofertas.jsx";
import DetalleProducto from "./DetalleProducto.jsx";
import Checkout from "./Checkout.jsx";
import CompraExitosa from "./CompraExitosa.jsx";
import MisCompras from "./MisCompras.jsx";
import Registro from "./Registro.jsx";
import Dashboard from "./admin/Dashboard.jsx";
import AdminProductos from "./admin/AdminProductos.jsx";
import FormProducto from "./admin/FormProducto.jsx";
import AdminUsuarios from "./admin/AdminUsuarios.jsx";
import FormUsuario from "./admin/FormUsuario.jsx";
import AdminOrdenes from "./admin/AdminOrdenes.jsx";
import DetalleOrden from "./admin/DetalleOrden.jsx";
import Reportes from "./admin/Reportes.jsx";
import Mensajes from "./admin/Mensajes.jsx";
import { authApi, categoriasApi, mensajesApi, ordenesApi, pagosApi, productosApi, regionesApi, reportesApi, usuariosApi } from "../services/api.js";
import { montar, PRODUCTO, sesionDe } from "../test-utils.jsx";

const OFERTA = { ...PRODUCTO, id: 2, codigo: "PZ-002", nombre: "Reino de Ceniza", precio: 34990, precioOferta: 27990, stock: 3, alertaStock: true, categoria: { id: 2, nombre: "Aventura" } };
const AGOTADO = { ...PRODUCTO, id: 3, nombre: "Circuito Turbo", stock: 0 };
const ORDEN = {
    id: 7, fecha: "2026-12-01T10:00:00", cliente: "Carla Muñoz", correo: "cliente@gmail.com", direccionEnvio: "Los Carrera 555",
    comuna: "Concepción", estado: "PAGADA", total: 59980,
    detalles: [{ productoId: 1, codigo: "PZ-001", nombre: "Galaxia Rota", cantidad: 2, precioUnitario: 29990, subtotal: 59980 }],
};
const USUARIO = { id: 5, run: "111111111", nombre: "Carla", apellidos: "Muñoz", correo: "cliente@gmail.com", rol: "CLIENTE", regionId: 8, comunaId: 9001, comuna: "Concepción", direccion: "Los Carrera 555", fechaNacimiento: null };

const esperar = () => act(() => new Promise((r) => setTimeout(r, 0)));
const escribir = (etiqueta, valor) => {
    const campo = screen.getByLabelText(etiqueta);
    fireEvent.change(campo, { target: { name: campo.name, value: valor } });
};

describe("vistas que consumen la API", () => {
beforeEach(() => {
    localStorage.clear();
    spyOn(productosApi, "listar").and.resolveTo([PRODUCTO, OFERTA, AGOTADO]);
    spyOn(productosApi, "ofertas").and.resolveTo([OFERTA]);
    spyOn(productosApi, "obtener").and.resolveTo(PRODUCTO);
    spyOn(productosApi, "stockCritico").and.resolveTo([OFERTA]);
    spyOn(categoriasApi, "listar").and.resolveTo([{ id: 1, nombre: "Acción" }, { id: 2, nombre: "Aventura" }]);
    spyOn(regionesApi, "listar").and.resolveTo([{ id: 8, nombre: "Biobío" }]);
    spyOn(regionesApi, "comunas").and.resolveTo([{ id: 9001, nombre: "Concepción" }]);
    spyOn(ordenesApi, "listar").and.resolveTo([ORDEN, { ...ORDEN, id: 8, estado: "RECHAZADA" }]);
    spyOn(ordenesApi, "obtener").and.resolveTo(ORDEN);
    spyOn(ordenesApi, "mias").and.resolveTo([ORDEN]);
    spyOn(usuariosApi, "listar").and.resolveTo([USUARIO]);
    spyOn(usuariosApi, "obtener").and.resolveTo(USUARIO);
    spyOn(authApi, "perfil").and.resolveTo(USUARIO);
    spyOn(window, "confirm").and.returnValue(true);
});

describe("vistas de la tienda", () => {
    it("Inicio muestra solo destacados con stock", async () => {
        montar(<Inicio />);
        expect(screen.getByRole("status").textContent).toContain("Cargando");
        await esperar();
        expect(screen.getByText("Galaxia Rota")).toBeTruthy();
        expect(screen.queryByText("Circuito Turbo")).toBeNull();
    });

    it("Inicio muestra el error si la API no responde", async () => {
        productosApi.listar.and.rejectWith({});
        montar(<Inicio />);
        await esperar();
        expect(screen.getByRole("alert").textContent).toContain("No se pudo conectar");
    });

    it("Productos filtra al escribir y agrega al carrito", async () => {
        montar(<Productos />, { ruta: "/productos?categoria=2" });
        await esperar();
        expect(screen.getAllByRole("heading", { level: 3 }).length).toBe(1);
        fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "" } });
        fireEvent.change(screen.getByLabelText("Buscar por nombre"), { target: { value: "galaxia" } });
        expect(screen.getAllByRole("heading", { level: 3 }).length).toBe(1);
        fireEvent.click(screen.getByRole("button", { name: "Añadir al carrito" }));
        expect(JSON.parse(localStorage.getItem("pz_carrito_react")).length).toBe(1);
        fireEvent.change(screen.getByLabelText("Buscar por nombre"), { target: { value: "zzz" } });
        expect(screen.getByText("No encontramos juegos con esos filtros.")).toBeTruthy();
    });

    it("Categorías cuenta los juegos de cada una", async () => {
        montar(<Categorias />);
        await esperar();
        expect(screen.getAllByText("2 juego(s)").length).toBe(1);
    });

    it("Ofertas lista los productos rebajados", async () => {
        montar(<Ofertas />);
        await esperar();
        expect(screen.getByText("Reino de Ceniza")).toBeTruthy();
        expect(screen.getByText("-20%")).toBeTruthy();
    });

    it("DetalleProducto muestra el producto, relacionados y agrega la cantidad elegida", async () => {
        montar(<Routes><Route path="/productos/:id" element={<DetalleProducto />} /></Routes>, { ruta: "/productos/1" });
        await esperar();
        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Galaxia Rota");
        expect(screen.getByText("También te puede gustar")).toBeTruthy();
        fireEvent.change(screen.getByLabelText("Cantidad"), { target: { value: "3" } });
        fireEvent.click(screen.getAllByRole("button", { name: "Añadir al carrito" })[0]);
        expect(JSON.parse(localStorage.getItem("pz_carrito_react"))[0].cantidad).toBe(3);
    });

    it("DetalleProducto informa cuando el producto no existe", async () => {
        productosApi.obtener.and.rejectWith({ response: { status: 404, data: { mensaje: "Producto no encontrado" } } });
        montar(<Routes><Route path="/productos/:id" element={<DetalleProducto />} /></Routes>, { ruta: "/productos/99" });
        await esperar();
        expect(screen.getByText("Producto no encontrado")).toBeTruthy();
    });
});

describe("flujo de compra", () => {
    beforeEach(() => {
        sesionDe("CLIENTE", "Carla");
        localStorage.setItem("pz_carrito_react", JSON.stringify([{ id: 1, nombre: "Galaxia Rota", precio: 29990, stock: 15, cantidad: 2, imagen: "x" }]));
    });

    const rutas = (
        <Routes>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/compra-exitosa" element={<CompraExitosa />} />
            <Route path="/compra-fallida" element={<p>Pantalla de compra fallida</p>} />
        </Routes>
    );

    it("precarga la dirección y muestra la compra exitosa", async () => {
        spyOn(ordenesApi, "crear").and.resolveTo(ORDEN);
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        await esperar();
        expect(screen.getByLabelText("Dirección").value).toBe("Los Carrera 555");
        escribir("Número de tarjeta", "4111 1111 1111 1111");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        await waitFor(() => expect(screen.getByText("¡Compra realizada con éxito!")).toBeTruthy());
        expect(screen.getByText(/fue pagada el/).textContent).not.toContain("..");
        expect(ordenesApi.crear).toHaveBeenCalledWith({ items: [{ productoId: 1, cantidad: 2 }], direccionEnvio: "Los Carrera 555", comunaId: 9001, metodoEntrega: "DESPACHO" });
        expect(pagosApi.pagar).toHaveBeenCalledWith({ ordenId: 7, medio: "TARJETA_CREDITO", numeroTarjeta: "4111111111111111" });
        expect(screen.getByTestId("datos-pago").textContent).toContain("AUT-123456");
        expect(JSON.parse(localStorage.getItem("pz_carrito_react"))).toEqual([]);
    });

    it("valida la dirección antes de pagar", async () => {
        authApi.perfil.and.rejectWith({});
        spyOn(ordenesApi, "crear");
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ }));
        expect(screen.getByText("El campo dirección es obligatorio.")).toBeTruthy();
        expect(ordenesApi.crear).not.toHaveBeenCalled();
    });

    it("envía a compra fallida si la API rechaza la orden", async () => {
        spyOn(ordenesApi, "crear").and.rejectWith({ response: { status: 409, data: { mensaje: "Stock insuficiente" } } });
        montar(rutas, { ruta: "/checkout" });
        await esperar();
        await esperar();
        escribir("Número de tarjeta", "4111111111111111");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })));
        await waitFor(() => expect(screen.getByText("Pantalla de compra fallida")).toBeTruthy());
    });

    it("muestra el historial de compras del cliente", async () => {
        montar(<MisCompras />);
        await esperar();
        expect(screen.getByText(/Orden N° 7/)).toBeTruthy();
    });

    it("pinta el estado de cada compra con el mismo color que el panel", async () => {
        ordenesApi.mias.and.resolveTo([{ ...ORDEN, id: 8, estado: "RECHAZADA" }, ORDEN]);
        montar(<MisCompras />);
        await esperar();
        expect(screen.getByText("RECHAZADA").classList).toContain("text-bg-danger");
        expect(screen.getByText("PAGADA").classList).toContain("text-bg-success");
    });
});

describe("registro", () => {
    it("registra un cliente válido usando la región y comuna de la API", async () => {
        spyOn(authApi, "registro").and.resolveTo({ accessToken: "a", refreshToken: "r", usuario: { nombre: "Nico", rol: "CLIENTE" } });
        montar(<Routes><Route path="/registro" element={<Registro />} /><Route path="/" element={<p>Inicio</p>} /></Routes>, { ruta: "/registro" });
        await esperar();
        escribir("RUN", "19.011.022-2");
        expect(screen.getByLabelText("RUN").value).toBe("190110222");
        escribir("Nombre", "Nico");
        escribir("Apellidos", "Pérez");
        escribir("Correo", "nico@gmial.com");
        fireEvent.click(screen.getByText("¿Quisiste decir nico@gmail.com?"));
        expect(screen.getByLabelText("Correo").value).toBe("nico@gmail.com");
        escribir("Contraseña", "clave1");
        escribir("Repetir contraseña", "clave1");
        escribir("Región", "8");
        await esperar();
        escribir("Comuna", "9001");
        escribir("Dirección", "Calle 1");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Registrarme" })));
        await waitFor(() => expect(screen.getByText("Inicio")).toBeTruthy());
        expect(authApi.registro.calls.mostRecent().args[0].correo).toBe("nico@gmail.com");
    });

    it("muestra el error de la API (por ejemplo, correo repetido)", async () => {
        spyOn(authApi, "registro").and.rejectWith({ response: { data: { mensaje: "El correo ya está registrado" } } });
        montar(<Registro />, { ruta: "/registro" });
        await esperar();
        escribir("RUN", "190110222"); escribir("Nombre", "A"); escribir("Apellidos", "B"); escribir("Correo", "a@duoc.cl");
        escribir("Contraseña", "1234"); escribir("Repetir contraseña", "1234"); escribir("Región", "8");
        await esperar();
        escribir("Comuna", "9001"); escribir("Dirección", "X");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Registrarme" })));
        expect(await screen.findByText("El correo ya está registrado")).toBeTruthy();
    });
});

describe("panel de administración", () => {
    beforeEach(() => sesionDe("ADMINISTRADOR"));

    it("Dashboard muestra indicadores y alerta de stock crítico", async () => {
        montar(<Dashboard />);
        await esperar();
        expect(screen.getByText("Stock crítico")).toBeTruthy();
        expect(screen.getByText(/Productos con stock crítico: Reino de Ceniza/)).toBeTruthy();
        expect(screen.getByText("Usuarios")).toBeTruthy();
    });

    it("Dashboard del vendedor muestra ventas en vez de usuarios", async () => {
        sesionDe("VENDEDOR", "Bruno");
        montar(<Dashboard />);
        await esperar();
        expect(screen.getByText("Ventas")).toBeTruthy();
        expect(usuariosApi.listar).not.toHaveBeenCalled();
    });

    it("AdminProductos lista, marca críticos y elimina", async () => {
        spyOn(productosApi, "eliminar").and.resolveTo();
        montar(<AdminProductos />);
        await esperar();
        expect(screen.getAllByText("Crítico").length).toBe(1);
        await act(async () => fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]));
        expect(productosApi.eliminar).toHaveBeenCalledWith(1);
        expect(screen.getByText("Galaxia Rota fue eliminado.")).toBeTruthy();
    });

    it("AdminProductos en modo vendedor solo permite ver el detalle", async () => {
        sesionDe("VENDEDOR", "Bruno");
        montar(<AdminProductos />);
        await esperar();
        expect(screen.getAllByText("Ver detalle").length).toBe(3);
        expect(screen.queryByText("Nuevo producto")).toBeNull();
        expect(screen.queryAllByRole("button", { name: "Eliminar" }).length).toBe(0);
    });

    it("FormProducto valida y crea un producto", async () => {
        spyOn(productosApi, "crear").and.resolveTo({});
        montar(<Routes><Route path="/nuevo" element={<FormProducto />} /><Route path="/admin/productos" element={<p>Listado</p>} /></Routes>, { ruta: "/nuevo" });
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
        expect(screen.getByText("El precio es obligatorio.")).toBeTruthy();
        escribir("Código", "pz-010"); escribir("Nombre", "Nuevo"); escribir("Precio", "1000"); escribir("Stock", "4"); escribir("Categoría", "1");
        escribir("Ruta de la imagen (opcional)", "/img/productos/pz-001.svg");
        expect(screen.getByAltText("Vista previa")).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
        await waitFor(() => expect(screen.getByText("Listado")).toBeTruthy());
        expect(productosApi.crear.calls.mostRecent().args[0].codigo).toBe("PZ-010");
    });

    it("FormProducto carga el producto al editar y muestra errores de la API", async () => {
        spyOn(productosApi, "actualizar").and.rejectWith({ response: { data: { errores: { codigo: "El código ya existe" } } } });
        montar(<Routes><Route path="/admin/productos/:id" element={<FormProducto />} /></Routes>, { ruta: "/admin/productos/1" });
        await esperar();
        expect(screen.getByLabelText("Nombre").value).toBe("Galaxia Rota");
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
        expect(await screen.findByText("El código ya existe")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Guardar" }).disabled).toBeFalse();
    });

    it("FormProducto deshabilita Guardar mientras envía para evitar el doble envío", async () => {
        let terminar;
        spyOn(productosApi, "actualizar").and.returnValue(new Promise((r) => { terminar = r; }));
        montar(<Routes><Route path="/admin/productos/:id" element={<FormProducto />} /><Route path="/admin/productos" element={<p>Listado</p>} /></Routes>, { ruta: "/admin/productos/1" });
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
        const boton = screen.getByRole("button", { name: "Guardando…" });
        expect(boton.disabled).toBeTrue();
        fireEvent.click(boton);
        expect(productosApi.actualizar).toHaveBeenCalledTimes(1);
        await act(async () => terminar({}));
        await waitFor(() => expect(screen.getByText("Listado")).toBeTruthy());
    });

    it("AdminUsuarios lista y elimina usuarios", async () => {
        spyOn(usuariosApi, "eliminar").and.rejectWith({ response: { data: { mensaje: "No puedes eliminar tu propia cuenta" } } });
        montar(<AdminUsuarios />);
        await esperar();
        expect(screen.getByText("cliente@gmail.com")).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Eliminar" })));
        expect(screen.getByText("No puedes eliminar tu propia cuenta")).toBeTruthy();
    });

    it("FormUsuario edita sin exigir contraseña y exige el tipo de usuario", async () => {
        spyOn(usuariosApi, "actualizar").and.resolveTo(USUARIO);
        montar(<Routes><Route path="/admin/usuarios/:id" element={<FormUsuario />} /><Route path="/admin/usuarios" element={<p>Lista de usuarios</p>} /></Routes>, { ruta: "/admin/usuarios/5" });
        await esperar();
        await esperar();
        expect(screen.getByLabelText("Nombre").value).toBe("Carla");
        expect(screen.getByLabelText("Nueva contraseña (opcional)")).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Guardar" })));
        await waitFor(() => expect(screen.getByText("Lista de usuarios")).toBeTruthy());
        expect(usuariosApi.actualizar.calls.mostRecent().args[1].password).toBeNull();
    });

    it("FormUsuario nuevo pide el tipo de usuario", async () => {
        montar(<Routes><Route path="/nuevo" element={<FormUsuario />} /></Routes>, { ruta: "/nuevo" });
        await esperar();
        fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
        expect(screen.getByText("Selecciona un tipo de usuario.")).toBeTruthy();
    });

    it("AdminOrdenes y DetalleOrden muestran y cambian el estado", async () => {
        spyOn(ordenesApi, "cambiarEstado").and.resolveTo({ ...ORDEN, estado: "ENVIADA" });
        const { unmount } = montar(<AdminOrdenes />);
        await esperar();
        expect(screen.getAllByText("Ver detalle").length).toBe(2);
        unmount();
        montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/7" });
        await esperar();
        expect(screen.getByText("Los Carrera 555, Concepción")).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Marcar como enviada" })));
        expect(ordenesApi.cambiarEstado).toHaveBeenCalledWith("7", "ENVIADA");
        expect(screen.getByText("La orden quedó ENVIADA.")).toBeTruthy();
    });

    it("el vendedor ve el detalle de la orden sin poder cambiar su estado", async () => {
        sesionDe("VENDEDOR", "Bruno");
        montar(<Routes><Route path="/admin/ordenes/:id" element={<DetalleOrden />} /></Routes>, { ruta: "/admin/ordenes/7" });
        await esperar();
        expect(screen.getByText("Galaxia Rota")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Marcar como enviada" })).toBeNull();
    });

    it("Mensajes lista lo enviado desde contacto", async () => {
        spyOn(mensajesApi, "listar").and.resolveTo([{ id: 1, fecha: "2026-12-03T10:00:00", nombre: "Ana", correo: null, comentario: "Hola" }]);
        montar(<Mensajes />);
        await esperar();
        expect(screen.getByText("Hola")).toBeTruthy();
        expect(screen.getByText("—")).toBeTruthy();
    });

    it("Reportes muestra los totales del microservicio de Reportes y el stock crítico", async () => {
        spyOn(reportesApi, "resumen").and.resolveTo({ ordenesTotales: 3, ordenesVigentes: 2, ventasTotales: 89970, ticketPromedio: 44985, unidadesVendidas: 3 });
        spyOn(reportesApi, "topProductos").and.resolveTo([{ productoId: 1, codigo: "PZ-001", nombre: "Galaxia Rota", unidades: 3, monto: 89970 }]);
        spyOn(reportesApi, "ventasPorCategoria").and.resolveTo([{ categoria: "Acción", unidades: 3, monto: 89970 }]);
        montar(<Reportes />);
        await esperar();
        expect(reportesApi.topProductos).toHaveBeenCalledWith(5);
        expect(screen.getByTestId("resumen-ventas").textContent).toContain("2 de 3");
        expect(screen.getByText("Galaxia Rota")).toBeTruthy();
        expect(screen.getByRole("progressbar", { name: /Acción: 100%/ })).toBeTruthy();
        expect(screen.getAllByText("Reino de Ceniza").length).toBe(1);
        expect(screen.getByText("Galaxia Rota")).toBeTruthy();
    });
});
});
