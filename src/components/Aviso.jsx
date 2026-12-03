import { useEffect } from "react";

/* Toast flotante que se oculta solo después de unos segundos. */
export default function Aviso({ aviso, onCerrar }) {
    useEffect(() => {
        if (!aviso) return undefined;
        const t = setTimeout(onCerrar, 3000);
        return () => clearTimeout(t);
    }, [aviso, onCerrar]);
    if (!aviso) return null;
    return (
        <div className="toast-container position-fixed bottom-0 end-0 p-3">
            <div className={`toast show text-bg-${aviso.ok ? "success" : "danger"}`} role="status" aria-live="polite">
                <div className="d-flex">
                    <div className="toast-body">{aviso.mensaje}</div>
                    <button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Cerrar" onClick={onCerrar} />
                </div>
            </div>
        </div>
    );
}
