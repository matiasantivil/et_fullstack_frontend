/* Utilidades para las pruebas: monta un componente con router, sesión y carrito. */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CarritoProvider } from "./context/CarritoContext.jsx";

export function montar(ui, { ruta = "/" } = {}) {
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <AuthProvider>
                <CarritoProvider>{ui}</CarritoProvider>
            </AuthProvider>
        </MemoryRouter>,
    );
}

export const PRODUCTO = {
    id: 1, codigo: "PZ-001", nombre: "Galaxia Rota", descripcion: "Shooter", precio: 29990, precioOferta: null,
    stock: 15, stockCritico: 5, imagen: "/img/productos/pz-001.svg", categoria: { id: 1, nombre: "Acción" },
};

export function sesionDe(rol, nombre = "Ana") {
    localStorage.setItem("pz_sesion", JSON.stringify({
        accessToken: "a", refreshToken: "r", usuario: { id: 1, nombre, apellidos: "Rojas", correo: "admin@duoc.cl", rol },
    }));
}
