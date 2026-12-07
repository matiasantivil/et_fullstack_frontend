import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";

const ENLACES = [
    { a: "/", texto: "Inicio", fin: true },
    { a: "/productos", texto: "Productos" },
    { a: "/categorias", texto: "Categorías" },
    { a: "/ofertas", texto: "Ofertas" },
    { a: "/nosotros", texto: "Nosotros" },
    { a: "/blog", texto: "Blog" },
    { a: "/contacto", texto: "Contacto" },
];

export default function Encabezado() {
    const { usuario, rol, logout } = useAuth();
    const { cantidad } = useCarrito();
    const navegar = useNavigate();
    const { pathname } = useLocation();
    const [menuAbierto, setMenuAbierto] = useState(false);

    // En móvil el menú se cierra al cambiar de página; si no, tapa la vista nueva.
    useEffect(() => setMenuAbierto(false), [pathname]);

    const salir = () => {
        logout();
        setMenuAbierto(false);
        navegar("/");
    };

    return (
        <header>
            <nav className="navbar navbar-expand-lg border-bottom bg-body-tertiary" aria-label="Menú principal">
                <div className="container">
                    <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
                        <img src="/img/logo.svg" alt="" />
                        <span className="marca-texto">Pixel<span>Zone</span></span>
                    </Link>
                    <button className="navbar-toggler" type="button" aria-controls="menu" aria-expanded={menuAbierto}
                        aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"} onClick={() => setMenuAbierto((a) => !a)}>
                        <span className="navbar-toggler-icon" />
                    </button>
                    <div className={`collapse navbar-collapse${menuAbierto ? " show" : ""}`} id="menu">
                        <ul className="navbar-nav me-auto">
                            {ENLACES.map((e) => (
                                <li className="nav-item" key={e.a}>
                                    <NavLink className="nav-link" to={e.a} end={e.fin}>{e.texto}</NavLink>
                                </li>
                            ))}
                        </ul>
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            {usuario ? (
                                <>
                                    <span className="text-body-secondary d-lg-none d-xxl-inline">Hola, {usuario.nombre}</span>
                                    {rol !== "CLIENTE"
                                        ? <Link className="btn btn-sm btn-outline-info" to="/admin">Panel</Link>
                                        : <Link className="btn btn-sm btn-outline-info" to="/mis-compras">Mis compras</Link>}
                                    {/* En escritorio no cabe junto al resto: ahí se llega desde "Mis compras" o "Mi perfil". */}
                                    <Link className="btn btn-sm btn-outline-danger d-lg-none" to="/favoritos">
                                        <span aria-hidden="true">♥</span> Mis favoritos
                                    </Link>
                                    <Link className="btn btn-sm btn-outline-secondary" to="/mi-perfil" aria-label="Mi perfil" title="Mi perfil">
                                        <span aria-hidden="true">👤</span><span className="d-lg-none d-xxl-inline"> Mi perfil</span>
                                    </Link>
                                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={salir}>Cerrar sesión</button>
                                </>
                            ) : (
                                <>
                                    <Link className="btn btn-sm btn-outline-secondary" to="/login">Iniciar sesión</Link>
                                    <Link className="btn btn-sm btn-outline-secondary" to="/registro">Registrarse</Link>
                                </>
                            )}
                            <Link className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1" to="/carrito" aria-label={`Carrito, ${cantidad} productos`}>
                                <svg className="icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                    <path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.7L21 8H6.2" />
                                    <circle cx="9.5" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" />
                                </svg>
                                Carrito <span className="badge text-bg-light" data-testid="contador-carrito">{cantidad}</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
}
