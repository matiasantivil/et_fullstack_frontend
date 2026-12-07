import { screen } from "@testing-library/react";
import Nosotros from "./Nosotros.jsx";
import NoEncontrado from "./NoEncontrado.jsx";
import AccesoDenegado from "./AccesoDenegado.jsx";
import Blog from "./Blog.jsx";
import PiePagina from "../components/PiePagina.jsx";
import { montar } from "../test-utils.jsx";

describe("páginas informativas", () => {
    it("Nosotros presenta misión, video y desarrollador", () => {
        montar(<Nosotros />);
        expect(screen.getByText("Nuestra misión")).toBeTruthy();
        expect(document.querySelector("video source").getAttribute("src")).toBe("/media/trailer.mp4");
        expect(screen.getByText("Matías")).toBeTruthy();
    });
    it("Blog lista los artículos de la API con enlace a su detalle", async () => {
        montar(<Blog />);
        expect(await screen.findAllByText("Leer más")).toHaveSize(2);
    });
    it("muestra las páginas de error y el pie", () => {
        montar(<><NoEncontrado /><AccesoDenegado /><PiePagina /></>);
        expect(screen.getByText("Página no encontrada")).toBeTruthy();
        expect(screen.getByText("Acceso denegado")).toBeTruthy();
        expect(screen.getByText(/Tienda de videojuegos digitales/)).toBeTruthy();
    });
});
