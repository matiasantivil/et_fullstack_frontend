export default function Cargando({ texto = "Cargando…" }) {
    return (
        <div className="d-flex align-items-center gap-2 my-4" role="status">
            <div className="spinner-border spinner-border-sm text-info" aria-hidden="true" />
            <span>{texto}</span>
        </div>
    );
}
