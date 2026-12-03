import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/* Deja pasar solo a usuarios con sesión y, si se indica, con uno de los roles permitidos. */
export default function RutaProtegida({ roles, children }) {
    const { autenticado, rol } = useAuth();
    const ubicacion = useLocation();
    if (!autenticado) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
    if (roles && !roles.includes(rol)) return <Navigate to="/acceso-denegado" replace />;
    return children;
}
