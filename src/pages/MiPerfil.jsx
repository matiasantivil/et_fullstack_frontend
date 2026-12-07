import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Alerta from "../components/Alerta.jsx";
import Campo from "../components/Campo.jsx";
import Cargando from "../components/Cargando.jsx";
import SelectorRegionComuna from "../components/SelectorRegionComuna.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { authApi, mensajeDeError } from "../services/api.js";
import { useValidacion } from "../hooks.js";
import {
    recolectarErrores, validarConfirmacion, validarFechaNacimiento, validarPassword, validarSelect, validarTexto,
} from "../utils/validaciones.js";

export const validarPerfil = (p) => recolectarErrores({
    nombre: () => validarTexto(p.nombre, { campo: "Nombre", max: 50 }),
    apellidos: () => validarTexto(p.apellidos, { campo: "Apellidos", max: 100 }),
    fechaNacimiento: () => validarFechaNacimiento(p.fechaNacimiento),
    direccion: () => validarTexto(p.direccion, { campo: "Dirección", max: 300 }),
    regionId: () => validarSelect(p.regionId, "una región"),
    comunaId: () => validarSelect(p.comunaId, "una comuna"),
});

export const validarCambioPassword = (c) => recolectarErrores({
    actual: () => (c.actual ? "" : "Ingresa tu contraseña actual."),
    nueva: () => validarPassword(c.nueva),
    confirmacion: () => validarConfirmacion(c.nueva, c.confirmacion),
});

const PASSWORD_VACIA = { actual: "", nueva: "", confirmacion: "" };

/* Datos de la cuenta del usuario autenticado: editar datos personales y cambiar contraseña. */
export default function MiPerfil() {
    const { actualizarUsuario } = useAuth();
    const [perfil, setPerfil] = useState(null);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState(null);
    const [claves, setClaves] = useState(PASSWORD_VACIA);
    const [mensajeClave, setMensajeClave] = useState(null);
    const validacion = useValidacion(perfil ?? {}, validarPerfil);
    const validacionClave = useValidacion(claves, validarCambioPassword);

    useEffect(() => {
        authApi.perfil()
            .then((p) => setPerfil({ ...p, fechaNacimiento: p.fechaNacimiento ?? "", regionId: p.regionId ?? "", comunaId: p.comunaId ?? "" }))
            .catch((err) => setError(mensajeDeError(err)));
    }, []);

    const cambiar = (e) => setPerfil({ ...perfil, [e.target.name]: e.target.value });

    const guardar = async (e) => {
        e.preventDefault();
        setMensaje(null);
        if (!validacion.validarTodo()) return;
        try {
            const actualizado = await authApi.actualizarPerfil({
                nombre: perfil.nombre.trim(),
                apellidos: perfil.apellidos.trim(),
                fechaNacimiento: perfil.fechaNacimiento || null,
                comunaId: Number(perfil.comunaId),
                direccion: perfil.direccion.trim(),
            });
            actualizarUsuario({ nombre: actualizado.nombre, apellidos: actualizado.apellidos });
            setMensaje({ tipo: "success", texto: "Tus datos fueron actualizados." });
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    const cambiarClave = async (e) => {
        e.preventDefault();
        setMensajeClave(null);
        if (!validacionClave.validarTodo()) return;
        try {
            await authApi.cambiarPassword(claves.actual, claves.nueva);
            setClaves(PASSWORD_VACIA);
            validacionClave.reiniciar();
            setMensajeClave({ tipo: "success", texto: "Tu contraseña fue cambiada." });
        } catch (err) {
            setMensajeClave({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    if (error) return <div className="container py-4"><Alerta tipo="danger">{error}</Alerta></div>;
    if (!perfil) return <div className="container py-4"><Cargando /></div>;

    const { errores, onBlur } = validacion;
    const erroresClave = validacionClave.errores;

    return (
        <div className="container py-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <h1 className="mb-0">Mi perfil</h1>
                <Link to="/favoritos" className="btn btn-outline-danger"><span aria-hidden="true">♥</span> Mis favoritos</Link>
            </div>
            <div className="row g-4">
                <form className="col-lg-7" noValidate onSubmit={guardar} onBlur={onBlur} aria-label="Datos personales">
                    <div className="card p-4">
                        <h2 className="h4">Datos personales</h2>
                        <p className="text-body-secondary mb-3">RUN {perfil.run} · {perfil.correo}</p>
                        <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
                        <div className="row">
                            <div className="col-md-6">
                                <Campo id="nombre" etiqueta="Nombre" value={perfil.nombre} error={errores.nombre} maxLength={50} onChange={cambiar} />
                            </div>
                            <div className="col-md-6">
                                <Campo id="apellidos" etiqueta="Apellidos" value={perfil.apellidos} error={errores.apellidos} maxLength={100} onChange={cambiar} />
                            </div>
                        </div>
                        <Campo id="fechaNacimiento" type="date" etiqueta="Fecha de nacimiento (opcional)" value={perfil.fechaNacimiento}
                            error={errores.fechaNacimiento} onChange={cambiar} />
                        <Campo id="direccion" etiqueta="Dirección" value={perfil.direccion ?? ""} error={errores.direccion} maxLength={300} onChange={cambiar} />
                        <SelectorRegionComuna regionId={perfil.regionId} comunaId={perfil.comunaId} errores={errores}
                            onCambiar={(rc) => setPerfil({ ...perfil, ...rc })} />
                        <button type="submit" className="btn btn-primary">Guardar cambios</button>
                    </div>
                </form>
                <form className="col-lg-5" noValidate onSubmit={cambiarClave} onBlur={validacionClave.onBlur} aria-label="Cambiar contraseña">
                    <div className="card p-4">
                        <h2 className="h4">Cambiar contraseña</h2>
                        <Alerta tipo={mensajeClave?.tipo} onCerrar={() => setMensajeClave(null)}>{mensajeClave?.texto}</Alerta>
                        <Campo id="actual" type="password" etiqueta="Contraseña actual" value={claves.actual} error={erroresClave.actual}
                            autoComplete="current-password" onChange={(e) => setClaves({ ...claves, actual: e.target.value })} />
                        <Campo id="nueva" type="password" etiqueta="Nueva contraseña" value={claves.nueva} error={erroresClave.nueva}
                            maxLength={10} ayuda="Entre 4 y 10 caracteres." autoComplete="new-password"
                            onChange={(e) => setClaves({ ...claves, nueva: e.target.value })} />
                        <Campo id="confirmacion" type="password" etiqueta="Repetir nueva contraseña" value={claves.confirmacion}
                            error={erroresClave.confirmacion} maxLength={10} autoComplete="new-password"
                            onChange={(e) => setClaves({ ...claves, confirmacion: e.target.value })} />
                        <button type="submit" className="btn btn-outline-primary">Cambiar contraseña</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
