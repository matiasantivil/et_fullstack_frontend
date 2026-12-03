import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

/* Menú lateral del panel. El vendedor solo ve productos y órdenes (en modo lectura). */
export const MENU_ADMIN = [
    { a: "/admin", texto: "Dashboard", roles: ["ADMINISTRADOR"], fin: true },
    { a: "/admin/productos", texto: "Productos", roles: ["ADMINISTRADOR", "VENDEDOR"] },
    { a: "/admin/ordenes", texto: "Órdenes", roles: ["ADMINISTRADOR", "VENDEDOR"] },
    { a: "/admin/usuarios", texto: "Usuarios", roles: ["ADMINISTRADOR"] },
    { a: "/admin/mensajes", texto: "Mensajes", roles: ["ADMINISTRADOR"] },
    { a: "/admin/reportes", texto: "Reportes", roles: ["ADMINISTRADOR"] },
];

export default function LayoutAdmin() {
    const { usuario, rol } = useAuth();
    return (
        <div className="container-fluid">
            <div className="row">
                <aside className="col-md-3 col-xl-2 admin-lateral p-3">
                    <h2 className="h6 text-uppercase text-body-secondary">Panel {rol === "VENDEDOR" ? "vendedor" : "administrador"}</h2>
                    <nav aria-label="Menú del panel">
                        <ul className="nav flex-md-column gap-1">
                            {MENU_ADMIN.filter((m) => m.roles.includes(rol)).map((m) => (
                                <li className="nav-item" key={m.a}>
                                    <NavLink to={m.a} end={m.fin} className="nav-link">{m.texto}</NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <p className="small text-body-secondary mt-4 mb-0">Conectado como<br /><strong>{usuario?.nombre} {usuario?.apellidos}</strong><br />{rol}</p>
                </aside>
                <section className="col-md-9 col-xl-10 p-4">
                    <Outlet />
                </section>
            </div>
        </div>
    );
}
