import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import Login from "./Login.jsx";
import Contacto from "./Contacto.jsx";
import Carrito from "./Carrito.jsx";
import Blog from "./Blog.jsx";
import CompraFallida from "./CompraFallida.jsx";
import { filtrarProductos } from "./Productos.jsx";
import { masVendidos } from "./admin/Reportes.jsx";
import Encabezado from "../components/Encabezado.jsx";
import RutaProtegida from "../components/RutaProtegida.jsx";
import LayoutAdmin from "./admin/LayoutAdmin.jsx";
import { authApi } from "../services/api.js";
import { montar, PRODUCTO, sesionDe } from "../test-utils.jsx";

describe("Login", () => {
    beforeEach(() => localStorage.clear());

    it("muestra los errores de validación al enviar vacío", () => {
        montar(<Login />, { ruta: "/login" });
        fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
        expect(screen.getByText("El correo es obligatorio.")).toBeTruthy();
        expect(screen.getByText("La contraseña es obligatoria.")).toBeTruthy();
    });

    it("muestra el mensaje de la API cuando las credenciales son incorrectas", async () => {
        spyOn(authApi, "login").and.rejectWith({ response: { status: 401, data: { mensaje: "Correo o contraseña incorrectos" } } });
        montar(<Login />, { ruta: "/login" });
        fireEvent.change(screen.getByLabelText("Correo"), { target: { name: "correo", value: "ana@duoc.cl" } });
        fireEvent.change(screen.getByLabelText("Contraseña"), { target: { name: "password", value: "malala" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ingresar" })));
        expect(await screen.findByText("Correo o contraseña incorrectos")).toBeTruthy();
    });

    it("redirige al panel cuando inicia sesión un administrador", async () => {
        spyOn(authApi, "login").and.resolveTo({ accessToken: "a", refreshToken: "r", usuario: { nombre: "Ana", rol: "ADMINISTRADOR" } });
        montar(
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/admin" element={<p>Panel cargado</p>} />
            </Routes>, { ruta: "/login" });
        fireEvent.change(screen.getByLabelText("Correo"), { target: { name: "correo", value: "admin@duoc.cl" } });
        fireEvent.change(screen.getByLabelText("Contraseña"), { target: { name: "password", value: "admin123" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ingresar" })));
        await waitFor(() => expect(screen.getByText("Panel cargado")).toBeTruthy());
        expect(authApi.login).toHaveBeenCalledWith("admin@duoc.cl", "admin123");
    });
});

describe("Encabezado (renderizado condicional según la sesión)", () => {
    beforeEach(() => localStorage.clear());

    it("muestra Iniciar sesión cuando no hay usuario", () => {
        montar(<Encabezado />);
        expect(screen.getByText("Iniciar sesión")).toBeTruthy();
        expect(screen.queryByText("Panel")).toBeNull();
        expect(screen.getByTestId("contador-carrito").textContent).toBe("0");
    });
    it("muestra el saludo y el Panel a un administrador", () => {
        sesionDe("ADMINISTRADOR");
        montar(<Encabezado />);
        expect(screen.getByText("Hola, Ana")).toBeTruthy();
        expect(screen.getByText("Panel")).toBeTruthy();
    });
    it("muestra Mis compras a un cliente y permite cerrar sesión", () => {
        sesionDe("CLIENTE", "Carla");
        montar(<Encabezado />);
        expect(screen.getByText("Mis compras")).toBeTruthy();
        fireEvent.click(screen.getByText("Cerrar sesión"));
        expect(screen.getByText("Iniciar sesión")).toBeTruthy();
    });
});

describe("RutaProtegida y menú por rol", () => {
    beforeEach(() => localStorage.clear());
    const rutas = (
        <Routes>
            <Route path="/login" element={<p>Pantalla de login</p>} />
            <Route path="/acceso-denegado" element={<p>Sin permiso</p>} />
            <Route path="/privado" element={<RutaProtegida roles={["ADMINISTRADOR"]}><p>Contenido privado</p></RutaProtegida>} />
        </Routes>
    );

    it("envía al login si no hay sesión", () => {
        montar(rutas, { ruta: "/privado" });
        expect(screen.getByText("Pantalla de login")).toBeTruthy();
    });
    it("bloquea a un rol no permitido", () => {
        sesionDe("VENDEDOR");
        montar(rutas, { ruta: "/privado" });
        expect(screen.getByText("Sin permiso")).toBeTruthy();
    });
    it("deja pasar al rol permitido", () => {
        sesionDe("ADMINISTRADOR");
        montar(rutas, { ruta: "/privado" });
        expect(screen.getByText("Contenido privado")).toBeTruthy();
    });
    it("el vendedor no ve el mantenedor de usuarios en el menú", () => {
        sesionDe("VENDEDOR", "Bruno");
        montar(<LayoutAdmin />, { ruta: "/admin" });
        expect(screen.getByText("Productos")).toBeTruthy();
        expect(screen.queryByText("Usuarios")).toBeNull();
        expect(screen.getByText("Panel vendedor")).toBeTruthy();
    });
    it("el administrador ve todas las opciones", () => {
        sesionDe("ADMINISTRADOR");
        montar(<LayoutAdmin />, { ruta: "/admin" });
        expect(screen.getByText("Usuarios")).toBeTruthy();
    });
});

describe("Contacto", () => {
    beforeEach(() => localStorage.clear());

    it("valida y guarda el mensaje, luego limpia el formulario", () => {
        montar(<Contacto />);
        fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
        expect(screen.getByText("El campo nombre es obligatorio.")).toBeTruthy();
        fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { name: "nombre", value: "Ana" } });
        fireEvent.change(screen.getByLabelText("Correo"), { target: { name: "correo", value: "ana@gmail.com" } });
        fireEvent.change(screen.getByLabelText("Comentario"), { target: { name: "comentario", value: "Hola" } });
        expect(screen.getByText("4/500 caracteres")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
        expect(screen.getByText("¡Gracias! Recibimos tu mensaje.")).toBeTruthy();
        expect(JSON.parse(localStorage.getItem("pz_mensajes")).length).toBe(1);
        expect(screen.getByLabelText("Nombre completo").value).toBe("");
    });
});

describe("Carrito", () => {
    beforeEach(() => localStorage.clear());

    it("muestra el mensaje de carrito vacío y deshabilita el pago", () => {
        montar(<Carrito />);
        expect(screen.getByTestId("carrito-vacio")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Ir a pagar" }).disabled).toBeTrue();
    });
    it("lista los productos y suma/resta unidades", () => {
        localStorage.setItem("pz_carrito_react", JSON.stringify([{ id: 1, nombre: "Galaxia Rota", precio: 1000, stock: 5, cantidad: 1, imagen: "x" }]));
        montar(<Carrito />);
        expect(screen.getByText("Galaxia Rota")).toBeTruthy();
        fireEvent.click(screen.getByLabelText("Agregar una unidad de Galaxia Rota"));
        expect(screen.getByTestId("total-carrito").textContent).toContain("2.000");
        fireEvent.click(screen.getByLabelText("Quitar una unidad de Galaxia Rota"));
        fireEvent.click(screen.getByLabelText("Quitar una unidad de Galaxia Rota"));
        expect(screen.getByTestId("carrito-vacio")).toBeTruthy();
    });
});

describe("Blog y compra fallida", () => {
    it("lista los artículos y abre uno por su ruta", () => {
        montar(<Routes><Route path="/blog" element={<Blog />} /><Route path="/blog/:slug" element={<Blog />} /></Routes>, { ruta: "/blog/regreso-retro-gaming" });
        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("El regreso del retro gaming");
    });
    it("muestra un mensaje genérico de compra fallida", () => {
        montar(<CompraFallida />);
        expect(screen.getByRole("alert").textContent).toContain("Ocurrió un problema");
    });
});

describe("funciones de páginas", () => {
    const lista = [PRODUCTO, { ...PRODUCTO, id: 2, nombre: "Reino de Ceniza", categoria: { id: 2, nombre: "Aventura" } }];
    it("filtra productos por texto y categoría", () => {
        expect(filtrarProductos(lista, "reino", "").length).toBe(1);
        expect(filtrarProductos(lista, "", "1").map((p) => p.id)).toEqual([1]);
        expect(filtrarProductos(lista, "  ", "").length).toBe(2);
    });
    it("calcula los más vendidos sin contar órdenes rechazadas", () => {
        const ordenes = [
            { estado: "PAGADA", detalles: [{ nombre: "A", cantidad: 2 }, { nombre: "B", cantidad: 1 }] },
            { estado: "ENVIADA", detalles: [{ nombre: "B", cantidad: 3 }] },
            { estado: "RECHAZADA", detalles: [{ nombre: "A", cantidad: 9 }] },
        ];
        expect(masVendidos(ordenes)).toEqual([{ nombre: "B", unidades: 4 }, { nombre: "A", unidades: 2 }]);
    });
});
