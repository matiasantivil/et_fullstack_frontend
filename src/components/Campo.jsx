/*
 * Campo de formulario con etiqueta, ayuda y mensaje de error de Bootstrap.
 * Si recibe "opciones" se dibuja un <select>; si recibe "multilinea", un <textarea>.
 */
export default function Campo({ id, etiqueta, error, ayuda, opciones, multilinea, children, ...props }) {
    const clase = `${opciones ? "form-select" : "form-control"}${error ? " is-invalid" : ""}`;
    const describe = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
    let control;
    if (opciones) {
        control = (
            <select id={id} name={id} className={clase} aria-invalid={Boolean(error)} aria-describedby={describe} {...props}>
                <option value="">Selecciona…</option>
                {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
            </select>
        );
    } else if (multilinea) {
        control = <textarea id={id} name={id} className={clase} aria-invalid={Boolean(error)} aria-describedby={describe} rows={4} {...props} />;
    } else {
        control = <input id={id} name={id} className={clase} aria-invalid={Boolean(error)} aria-describedby={describe} {...props} />;
    }
    return (
        <div className="mb-3">
            <label htmlFor={id} className="form-label">{etiqueta}</label>
            {control}
            {children}
            {ayuda && <div id={`${id}-ayuda`} className="form-text">{ayuda}</div>}
            {error && <div id={`${id}-error`} className="invalid-feedback d-block">{error}</div>}
        </div>
    );
}
