/* Mensaje de retroalimentación. No se dibuja si no hay texto. */
export default function Alerta({ tipo = "info", children, onCerrar }) {
    if (!children) return null;
    return (
        <div className={`alert alert-${tipo} d-flex justify-content-between align-items-start`} role={tipo === "danger" ? "alert" : "status"}>
            <div>{children}</div>
            {onCerrar && <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar} />}
        </div>
    );
}
