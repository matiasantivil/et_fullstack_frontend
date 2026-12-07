/* Muestra una calificación de 1 a 5 como estrellas, con texto accesible. */
export default function Estrellas({ valor, tamano = "" }) {
    const n = Math.round(Number(valor) || 0);
    return (
        <span className={`estrellas ${tamano}`} role="img" aria-label={`${Number(valor || 0).toFixed(1)} de 5 estrellas`}>
            {"★".repeat(n)}<span className="text-body-tertiary">{"★".repeat(5 - n)}</span>
        </span>
    );
}
