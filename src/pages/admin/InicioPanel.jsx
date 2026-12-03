import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Dashboard from "./Dashboard.jsx";

/* El administrador entra al dashboard; el vendedor, directo a la lista de productos. */
export default function InicioPanel() {
    return useAuth().rol === "ADMINISTRADOR" ? <Dashboard /> : <Navigate to="/admin/productos" replace />;
}
