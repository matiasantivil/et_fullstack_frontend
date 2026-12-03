import Campo from "./Campo.jsx";
import SelectorRegionComuna from "./SelectorRegionComuna.jsx";
import { sugerirCorreo } from "../utils/validaciones.js";

const ROLES = [
    { valor: "ADMINISTRADOR", texto: "Administrador" },
    { valor: "VENDEDOR", texto: "Vendedor" },
    { valor: "CLIENTE", texto: "Cliente" },
];

/* Campos compartidos por el registro y el mantenedor de usuarios. */
export default function CamposUsuario({ usuario, errores, onCambiar, conRol = false, passwordOpcional = false }) {
    const cambiar = (e) => {
        let valor = e.target.value;
        if (e.target.name === "run") valor = valor.replace(/[.\-\s]/g, "").toUpperCase();
        onCambiar({ ...usuario, [e.target.name]: valor });
    };
    const sugerencia = sugerirCorreo(usuario.correo);

    return (
        <>
            <div className="row">
                <div className="col-md-6">
                    <Campo id="run" etiqueta="RUN" value={usuario.run} error={errores.run} placeholder="123456785"
                        ayuda="Sin puntos ni guion." onChange={cambiar} />
                </div>
                <div className="col-md-6">
                    <Campo id="fechaNacimiento" type="date" etiqueta="Fecha de nacimiento (opcional)" value={usuario.fechaNacimiento ?? ""}
                        error={errores.fechaNacimiento} onChange={cambiar} />
                </div>
                <div className="col-md-6">
                    <Campo id="nombre" etiqueta="Nombre" value={usuario.nombre} error={errores.nombre} maxLength={50}
                        autoComplete="given-name" onChange={cambiar} />
                </div>
                <div className="col-md-6">
                    <Campo id="apellidos" etiqueta="Apellidos" value={usuario.apellidos} error={errores.apellidos} maxLength={100}
                        autoComplete="family-name" onChange={cambiar} />
                </div>
            </div>
            <Campo id="correo" type="email" etiqueta="Correo" value={usuario.correo} error={errores.correo} maxLength={100}
                autoComplete="email" ayuda="Dominios permitidos: duoc.cl, profesor.duoc.cl y gmail.com." onChange={cambiar}>
                {sugerencia && (
                    <button type="button" className="btn btn-link btn-sm p-0" onClick={() => onCambiar({ ...usuario, correo: sugerencia })}>
                        ¿Quisiste decir {sugerencia}?
                    </button>
                )}
            </Campo>
            <div className="row">
                <div className="col-md-6">
                    <Campo id="password" type="password" etiqueta={passwordOpcional ? "Nueva contraseña (opcional)" : "Contraseña"}
                        value={usuario.password} error={errores.password} maxLength={10} autoComplete="new-password"
                        ayuda="Entre 4 y 10 caracteres." onChange={cambiar} />
                </div>
                <div className="col-md-6">
                    <Campo id="confirmacion" type="password" etiqueta="Repetir contraseña" value={usuario.confirmacion}
                        error={errores.confirmacion} maxLength={10} autoComplete="new-password" onChange={cambiar} />
                </div>
            </div>
            {conRol && (
                <Campo id="rol" etiqueta="Tipo de usuario" value={usuario.rol} error={errores.rol} opciones={ROLES} onChange={cambiar} />
            )}
            <SelectorRegionComuna regionId={usuario.regionId} comunaId={usuario.comunaId} errores={errores}
                onCambiar={(rc) => onCambiar({ ...usuario, ...rc })} />
            <Campo id="direccion" etiqueta="Dirección" value={usuario.direccion} error={errores.direccion} maxLength={300}
                autoComplete="street-address" onChange={cambiar} />
        </>
    );
}
