import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import Login from "./Login.jsx";
import Contacto from "./Contacto.jsx";
import Carrito from "./Carrito.jsx";
import Blog from "./Blog.jsx";
import CompraFallida from "./CompraFallida.jsx";
import { filtrarProductos } from "./Productos.jsx";
import { participacion } from "./admin/Reportes.jsx";
import Encabezado from "../components/Encabezado.jsx";
import RutaProtegida from "../components/RutaProtegida.jsx";
import LayoutAdmin from "./admin/LayoutAdmin.jsx";
import { authApi, blogApi, mensajesApi } from "../services/api.js";
import InicioPanel from "./admin/InicioPanel.jsx";
import { montar, PRODUCTO, sesionDe } from "../test-utils.jsx";

describe("Login", () => {
    beforeEach(() => localStorage.clear());

    it("muestra el logo y el nombre de la tienda", () => {
        montar(<Login />, { ruta: "/login" });
        expect(document.querySelector("form img[src='/img/logo.svg']")).toBeTruthy();
    });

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
    it("abre el menú móvil y lo cierra al navegar a otra página", () => {
        montar(<Encabezado />);
        const boton = screen.getByRole("button", { name: "Abrir menú" });
        fireEvent.click(boton);
        expect(boton.getAttribute("aria-expanded")).toBe("true");
        expect(document.getElementById("menu").classList).toContain("show");
        fireEvent.click(screen.getByRole("link", { name: "Ofertas" }));
        expect(document.getElementById("menu").classList).not.toContain("show");
        expect(screen.getByRole("button", { name: "Abrir menú" }).getAttribute("aria-expanded")).toBe("false");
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
        expect(screen.getByText("Órdenes")).toBeTruthy();
        ["Usuarios", "Dashboard", "Reportes", "Mensajes", "Inventario", "Cupones"].forEach((t) => expect(screen.queryByText(t)).toBeNull());
        expect(screen.getByText("Panel vendedor")).toBeTruthy();
    });
    it("el vendedor entra al panel directo a productos", () => {
        sesionDe("VENDEDOR", "Bruno");
        montar(<Routes><Route path="/admin" element={<InicioPanel />} /><Route path="/admin/productos" element={<p>Lista de productos</p>} /></Routes>, { ruta: "/admin" });
        expect(screen.getByText("Lista de productos")).toBeTruthy();
    });
    it("el administrador ve todas las opciones", () => {
        sesionDe("ADMINISTRADOR");
        montar(<LayoutAdmin />, { ruta: "/admin" });
        ["Dashboard", "Productos", "Órdenes", "Inventario", "Cupones", "Usuarios", "Mensajes", "Reportes"].forEach((t) => expect(screen.getByText(t)).toBeTruthy());
    });
});

describe("Contacto", () => {
    beforeEach(() => localStorage.clear());

    it("valida en tiempo real al salir del campo", () => {
        montar(<Contacto />);
        const nombre = screen.getByLabelText("Nombre completo");
        expect(screen.queryByText("El campo nombre es obligatorio.")).toBeNull();
        fireEvent.blur(nombre);
        expect(screen.getByText("El campo nombre es obligatorio.")).toBeTruthy();
        fireEvent.change(nombre, { target: { name: "nombre", value: "Ana" } });
        expect(screen.queryByText("El campo nombre es obligatorio.")).toBeNull();
        fireEvent.change(screen.getByLabelText("Correo (opcional)"), { target: { name: "correo", value: "ana@hotmail.com" } });
        fireEvent.blur(screen.getByLabelText("Correo (opcional)"));
        expect(screen.getByText(/Solo se aceptan correos/)).toBeTruthy();
    });

    it("envía el mensaje a la API y limpia el formulario", async () => {
        spyOn(mensajesApi, "enviar").and.resolveTo({ id: 1 });
        montar(<Contacto />);
        fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
        expect(screen.getByText("El campo comentario es obligatorio.")).toBeTruthy();
        expect(mensajesApi.enviar).not.toHaveBeenCalled();
        fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { name: "nombre", value: "Ana" } });
        fireEvent.change(screen.getByLabelText("Comentario"), { target: { name: "comentario", value: "Hola" } });
        expect(screen.getByText("4/500 caracteres")).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" })));
        expect(mensajesApi.enviar).toHaveBeenCalledWith({ nombre: "Ana", correo: null, comentario: "Hola" });
        expect(screen.getByText("¡Gracias! Recibimos tu mensaje.")).toBeTruthy();
        expect(screen.getByLabelText("Nombre completo").value).toBe("");
        expect(screen.queryByText("El campo nombre es obligatorio.")).toBeNull();
    });

    it("muestra el error si la API rechaza el mensaje", async () => {
        spyOn(mensajesApi, "enviar").and.rejectWith({});
        montar(<Contacto />);
        fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { name: "nombre", value: "Ana" } });
        fireEvent.change(screen.getByLabelText("Comentario"), { target: { name: "comentario", value: "Hola" } });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" })));
        expect(screen.getByRole("alert").textContent).toContain("No se pudo conectar");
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
    it("abre un artículo por su ruta pidiéndolo al microservicio de Blog", async () => {
        montar(<Routes><Route path="/blog" element={<Blog />} /><Route path="/blog/:slug" element={<Blog />} /></Routes>, { ruta: "/blog/regreso-retro-gaming" });
        expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("El regreso del retro gaming");
        expect(blogApi.obtener).toHaveBeenCalledWith("regreso-retro-gaming");
        expect(screen.getByText(/18 de noviembre de 2026/)).toBeTruthy();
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
    it("calcula la participación de cada categoría en las ventas", () => {
        const ventas = [{ categoria: "Acción", unidades: 3, monto: 75000 }, { categoria: "Aventura", unidades: 1, monto: 25000 }];
        expect(participacion(ventas).map((v) => v.porcentaje)).toEqual([75, 25]);
        expect(participacion([{ categoria: "X", unidades: 0, monto: 0 }])[0].porcentaje).toBe(0);
    });
});
