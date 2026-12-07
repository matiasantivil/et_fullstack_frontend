import { Route, Routes } from "react-router-dom";
import Encabezado from "./components/Encabezado.jsx";
import PiePagina from "./components/PiePagina.jsx";
import Aviso from "./components/Aviso.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";
import { useCarrito } from "./context/CarritoContext.jsx";
import Inicio from "./pages/Inicio.jsx";
import Productos from "./pages/Productos.jsx";
import Categorias from "./pages/Categorias.jsx";
import Ofertas from "./pages/Ofertas.jsx";
import DetalleProducto from "./pages/DetalleProducto.jsx";
import Carrito from "./pages/Carrito.jsx";
import Checkout from "./pages/Checkout.jsx";
import CompraExitosa from "./pages/CompraExitosa.jsx";
import CompraFallida from "./pages/CompraFallida.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Nosotros from "./pages/Nosotros.jsx";
import Blog from "./pages/Blog.jsx";
import Contacto from "./pages/Contacto.jsx";
import MisCompras from "./pages/MisCompras.jsx";
import MiPerfil from "./pages/MiPerfil.jsx";
import MisFavoritos from "./pages/MisFavoritos.jsx";
import AccesoDenegado from "./pages/AccesoDenegado.jsx";
import NoEncontrado from "./pages/NoEncontrado.jsx";
import LayoutAdmin from "./pages/admin/LayoutAdmin.jsx";
import AdminProductos from "./pages/admin/AdminProductos.jsx";
import FormProducto from "./pages/admin/FormProducto.jsx";
import AdminUsuarios from "./pages/admin/AdminUsuarios.jsx";
import FormUsuario from "./pages/admin/FormUsuario.jsx";
import AdminOrdenes from "./pages/admin/AdminOrdenes.jsx";
import DetalleOrden from "./pages/admin/DetalleOrden.jsx";
import Reportes from "./pages/admin/Reportes.jsx";
import Mensajes from "./pages/admin/Mensajes.jsx";
import Inventario from "./pages/admin/Inventario.jsx";
import Cupones from "./pages/admin/Cupones.jsx";
import InicioPanel from "./pages/admin/InicioPanel.jsx";

const STAFF = ["ADMINISTRADOR", "VENDEDOR"];
const ADMIN = ["ADMINISTRADOR"];

export default function App() {
    const { aviso, cerrarAviso } = useCarrito();
    return (
        <>
            <Encabezado />
            <main>
                <Routes>
                    <Route path="/" element={<Inicio />} />
                    <Route path="/productos" element={<Productos />} />
                    <Route path="/productos/:id" element={<DetalleProducto />} />
                    <Route path="/categorias" element={<Categorias />} />
                    <Route path="/ofertas" element={<Ofertas />} />
                    <Route path="/carrito" element={<Carrito />} />
                    <Route path="/checkout" element={<RutaProtegida><Checkout /></RutaProtegida>} />
                    <Route path="/compra-exitosa" element={<RutaProtegida><CompraExitosa /></RutaProtegida>} />
                    <Route path="/compra-fallida" element={<CompraFallida />} />
                    <Route path="/mis-compras" element={<RutaProtegida><MisCompras /></RutaProtegida>} />
                    <Route path="/favoritos" element={<RutaProtegida><MisFavoritos /></RutaProtegida>} />
                    <Route path="/mi-perfil" element={<RutaProtegida><MiPerfil /></RutaProtegida>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />
                    <Route path="/nosotros" element={<Nosotros />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:slug" element={<Blog />} />
                    <Route path="/contacto" element={<Contacto />} />
                    <Route path="/acceso-denegado" element={<AccesoDenegado />} />
                    <Route path="/admin" element={<RutaProtegida roles={STAFF}><LayoutAdmin /></RutaProtegida>}>
                        <Route index element={<InicioPanel />} />
                        <Route path="productos" element={<AdminProductos />} />
                        <Route path="productos/nuevo" element={<RutaProtegida roles={ADMIN}><FormProducto /></RutaProtegida>} />
                        <Route path="productos/:id" element={<RutaProtegida roles={ADMIN}><FormProducto /></RutaProtegida>} />
                        <Route path="ordenes" element={<AdminOrdenes />} />
                        <Route path="ordenes/:id" element={<DetalleOrden />} />
                        <Route path="reportes" element={<RutaProtegida roles={ADMIN}><Reportes /></RutaProtegida>} />
                        <Route path="inventario" element={<RutaProtegida roles={ADMIN}><Inventario /></RutaProtegida>} />
                        <Route path="cupones" element={<RutaProtegida roles={ADMIN}><Cupones /></RutaProtegida>} />
                        <Route path="mensajes" element={<RutaProtegida roles={ADMIN}><Mensajes /></RutaProtegida>} />
                        <Route path="usuarios" element={<RutaProtegida roles={ADMIN}><AdminUsuarios /></RutaProtegida>} />
                        <Route path="usuarios/nuevo" element={<RutaProtegida roles={ADMIN}><FormUsuario /></RutaProtegida>} />
                        <Route path="usuarios/:id" element={<RutaProtegida roles={ADMIN}><FormUsuario /></RutaProtegida>} />
                    </Route>
                    <Route path="*" element={<NoEncontrado />} />
                </Routes>
            </main>
            <PiePagina />
            <Aviso aviso={aviso} onCerrar={cerrarAviso} />
        </>
    );
}
