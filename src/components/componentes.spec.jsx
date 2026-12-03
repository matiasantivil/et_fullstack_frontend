import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Alerta from "./Alerta.jsx";
import Campo from "./Campo.jsx";
import Precio from "./Precio.jsx";
import TarjetaProducto from "./TarjetaProducto.jsx";
import ListaProductos from "./ListaProductos.jsx";
import Cargando from "./Cargando.jsx";
import Aviso from "./Aviso.jsx";
import { PRODUCTO } from "../test-utils.jsx";

const conRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("Precio", () => {
    it("muestra solo el precio normal cuando no hay oferta", () => {
        render(<Precio producto={PRODUCTO} />);
        expect(screen.getByText(/29\.990/)).toBeTruthy();
        expect(screen.queryByText(/%/)).toBeNull();
    });
    it("muestra oferta, precio anterior y descuento cuando hay oferta", () => {
        render(<Precio producto={{ ...PRODUCTO, precioOferta: 23992 }} />);
        expect(screen.getByText("-20%")).toBeTruthy();
        expect(document.querySelector(".precio-antes").textContent).toContain("29.990");
    });
});

describe("TarjetaProducto", () => {
    it("renderiza los datos recibidos por props", () => {
        conRouter(<TarjetaProducto producto={PRODUCTO} onAgregar={() => {}} />);
        expect(screen.getByRole("heading", { name: "Galaxia Rota" })).toBeTruthy();
        expect(screen.getByText("Acción")).toBeTruthy();
        expect(screen.getByAltText("Portada de Galaxia Rota").getAttribute("src")).toBe("/img/productos/pz-001.svg");
    });
    it("llama a onAgregar con el producto al hacer clic", () => {
        const onAgregar = jasmine.createSpy("onAgregar");
        conRouter(<TarjetaProducto producto={PRODUCTO} onAgregar={onAgregar} />);
        fireEvent.click(screen.getByRole("button", { name: "Añadir al carrito" }));
        expect(onAgregar).toHaveBeenCalledOnceWith(PRODUCTO);
    });
    it("deshabilita el botón y muestra Agotado si no hay stock", () => {
        conRouter(<TarjetaProducto producto={{ ...PRODUCTO, stock: 0 }} onAgregar={() => {}} />);
        expect(screen.getByText("Agotado")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Sin stock" }).disabled).toBeTrue();
    });
});

describe("ListaProductos", () => {
    it("dibuja una tarjeta por producto", () => {
        conRouter(<ListaProductos productos={[PRODUCTO, { ...PRODUCTO, id: 2, nombre: "Otro" }]} onAgregar={() => {}} />);
        expect(document.querySelectorAll(".card-producto").length).toBe(2);
    });
    it("muestra el mensaje de vacío cuando no hay productos", () => {
        conRouter(<ListaProductos productos={[]} onAgregar={() => {}} vacio="Nada por aquí" />);
        expect(screen.getByTestId("sin-productos").textContent).toBe("Nada por aquí");
    });
});

describe("Campo", () => {
    it("asocia la etiqueta y muestra el error con aria-invalid", () => {
        render(<Campo id="nombre" etiqueta="Nombre" value="" onChange={() => {}} error="Obligatorio" ayuda="Tu nombre" />);
        const input = screen.getByLabelText("Nombre");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(input.className).toContain("is-invalid");
        expect(input.getAttribute("aria-describedby")).toBe("nombre-ayuda nombre-error");
        expect(screen.getByText("Obligatorio")).toBeTruthy();
    });
    it("dibuja un select con opciones o un textarea", () => {
        const { unmount } = render(<Campo id="cat" etiqueta="Categoría" value="" onChange={() => {}} opciones={[{ valor: 1, texto: "Acción" }]} />);
        expect(screen.getByLabelText("Categoría").tagName).toBe("SELECT");
        expect(screen.getAllByRole("option").length).toBe(2);
        unmount();
        render(<Campo id="com" etiqueta="Comentario" multilinea value="" onChange={() => {}} />);
        expect(screen.getByLabelText("Comentario").tagName).toBe("TEXTAREA");
    });
    it("notifica los cambios del usuario", () => {
        const onChange = jasmine.createSpy("onChange");
        render(<Campo id="x" etiqueta="X" value="" onChange={onChange} />);
        fireEvent.change(screen.getByLabelText("X"), { target: { value: "hola" } });
        expect(onChange).toHaveBeenCalled();
    });
});

describe("Alerta, Cargando y Aviso", () => {
    it("no dibuja la alerta sin contenido y la cierra al hacer clic", () => {
        const { container, rerender } = render(<Alerta tipo="danger">{""}</Alerta>);
        expect(container.innerHTML).toBe("");
        const onCerrar = jasmine.createSpy("onCerrar");
        rerender(<Alerta tipo="danger" onCerrar={onCerrar}>Error grave</Alerta>);
        expect(screen.getByRole("alert").textContent).toContain("Error grave");
        fireEvent.click(screen.getByLabelText("Cerrar"));
        expect(onCerrar).toHaveBeenCalled();
    });
    it("muestra el texto de carga", () => {
        render(<Cargando texto="Buscando juegos" />);
        expect(screen.getByRole("status").textContent).toContain("Buscando juegos");
    });
    it("muestra el aviso y se cierra solo", () => {
        jasmine.clock().install();
        const onCerrar = jasmine.createSpy("onCerrar");
        render(<Aviso aviso={{ ok: true, mensaje: "Agregado" }} onCerrar={onCerrar} />);
        expect(screen.getByText("Agregado")).toBeTruthy();
        jasmine.clock().tick(3100);
        expect(onCerrar).toHaveBeenCalled();
        jasmine.clock().uninstall();
    });
    it("no muestra nada si no hay aviso", () => {
        const { container } = render(<Aviso aviso={null} onCerrar={() => {}} />);
        expect(container.innerHTML).toBe("");
    });
});
