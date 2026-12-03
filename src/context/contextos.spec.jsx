import { act, fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import { CarritoProvider, useCarrito } from "./CarritoContext.jsx";
import { authApi } from "../services/api.js";
import { PRODUCTO } from "../test-utils.jsx";

function PruebaCarrito() {
    const { lineas, cantidad, total, agregar, quitar, vaciar, cambiarCantidad } = useCarrito();
    return (
        <div>
            <span data-testid="cantidad">{cantidad}</span>
            <span data-testid="total">{total}</span>
            <span data-testid="lineas">{lineas.length}</span>
            <button type="button" onClick={() => agregar(PRODUCTO, 2)}>agregar</button>
            <button type="button" onClick={() => cambiarCantidad(1, 5)}>cinco</button>
            <button type="button" onClick={() => quitar(1)}>quitar</button>
            <button type="button" onClick={vaciar}>vaciar</button>
        </div>
    );
}

describe("CarritoContext", () => {
    beforeEach(() => localStorage.clear());

    it("actualiza el estado al agregar, cambiar, quitar y vaciar", () => {
        render(<CarritoProvider><PruebaCarrito /></CarritoProvider>);
        expect(screen.getByTestId("cantidad").textContent).toBe("0");
        fireEvent.click(screen.getByText("agregar"));
        expect(screen.getByTestId("cantidad").textContent).toBe("2");
        expect(screen.getByTestId("total").textContent).toBe("59980");
        fireEvent.click(screen.getByText("cinco"));
        expect(screen.getByTestId("cantidad").textContent).toBe("5");
        fireEvent.click(screen.getByText("quitar"));
        expect(screen.getByTestId("lineas").textContent).toBe("0");
        fireEvent.click(screen.getByText("agregar"));
        fireEvent.click(screen.getByText("vaciar"));
        expect(screen.getByTestId("cantidad").textContent).toBe("0");
    });

    it("persiste el carrito en localStorage y lo recupera", () => {
        const { unmount } = render(<CarritoProvider><PruebaCarrito /></CarritoProvider>);
        fireEvent.click(screen.getByText("agregar"));
        unmount();
        render(<CarritoProvider><PruebaCarrito /></CarritoProvider>);
        expect(screen.getByTestId("cantidad").textContent).toBe("2");
    });

    it("ignora datos corruptos en localStorage", () => {
        localStorage.setItem("pz_carrito_react", "{malo");
        render(<CarritoProvider><PruebaCarrito /></CarritoProvider>);
        expect(screen.getByTestId("cantidad").textContent).toBe("0");
    });
});

function PruebaAuth() {
    const { usuario, rol, autenticado, login, logout } = useAuth();
    return (
        <div>
            <span data-testid="estado">{autenticado ? `${usuario.nombre}-${rol}` : "anonimo"}</span>
            <button type="button" onClick={() => login("ana@duoc.cl", "1234")}>entrar</button>
            <button type="button" onClick={logout}>salir</button>
        </div>
    );
}

describe("AuthContext", () => {
    beforeEach(() => localStorage.clear());

    it("inicia y cierra sesión guardando los tokens", async () => {
        spyOn(authApi, "login").and.resolveTo({ accessToken: "a", refreshToken: "r", usuario: { nombre: "Ana", rol: "ADMINISTRADOR" } });
        render(<AuthProvider><PruebaAuth /></AuthProvider>);
        expect(screen.getByTestId("estado").textContent).toBe("anonimo");
        await act(async () => fireEvent.click(screen.getByText("entrar")));
        expect(screen.getByTestId("estado").textContent).toBe("Ana-ADMINISTRADOR");
        expect(JSON.parse(localStorage.getItem("pz_sesion")).accessToken).toBe("a");
        fireEvent.click(screen.getByText("salir"));
        expect(screen.getByTestId("estado").textContent).toBe("anonimo");
        expect(localStorage.getItem("pz_sesion")).toBeNull();
    });

    it("recupera la sesión guardada y reacciona al evento de renovación", () => {
        localStorage.setItem("pz_sesion", JSON.stringify({ accessToken: "a", usuario: { nombre: "Carla", rol: "CLIENTE" } }));
        render(<AuthProvider><PruebaAuth /></AuthProvider>);
        expect(screen.getByTestId("estado").textContent).toBe("Carla-CLIENTE");
        localStorage.removeItem("pz_sesion");
        act(() => { window.dispatchEvent(new Event("pz-sesion")); });
        expect(screen.getByTestId("estado").textContent).toBe("anonimo");
    });
});
