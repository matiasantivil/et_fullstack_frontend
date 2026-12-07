import { useState } from "react";
import Alerta from "./Alerta.jsx";
import Campo from "./Campo.jsx";
import { despachosApi, mensajeDeError } from "../services/api.js";
import { recolectarErrores, validarTexto } from "../utils/validaciones.js";
import { useValidacion } from "../hooks.js";

export const EMPRESAS_DESPACHO = ["Chilexpress", "Starken", "Correos de Chile", "Blue Express"];

export const validarDespacho = (f, hoy = new Date().toISOString().slice(0, 10)) => recolectarErrores({
    empresa: () => validarTexto(f.empresa, { campo: "Empresa", max: 50 }),
    codigo: () => validarTexto(f.codigo, { campo: "Código de seguimiento", min: 4, max: 50 }),
    fecha: () => (f.fecha && f.fecha < hoy ? "La fecha estimada no puede ser anterior a hoy." : ""),
});

/* El ADMINISTRADOR registra el transportista y el código de seguimiento (PUT /despachos/orden/{id}). */
export default function FormDespacho({ ordenId, onGuardado }) {
    const [form, setForm] = useState({ empresa: "", codigo: "", fecha: "" });
    const [mensaje, setMensaje] = useState(null);
    const { errores, onBlur, validarTodo } = useValidacion(form, validarDespacho);
    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const guardar = async (e) => {
        e.preventDefault();
        if (!validarTodo()) return;
        try {
            await despachosApi.registrar(ordenId, { empresa: form.empresa, codigoSeguimiento: form.codigo.trim(), fechaEstimada: form.fecha || null });
            setMensaje({ tipo: "success", texto: "Despacho registrado." });
            onGuardado?.();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    return (
        <form className="card p-3" noValidate onSubmit={guardar} onBlur={onBlur}>
            <h3 className="h5">Registrar despacho</h3>
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            <div className="row g-2">
                <div className="col-md-4">
                    <Campo id="empresa" etiqueta="Empresa" value={form.empresa} error={errores.empresa}
                        opciones={EMPRESAS_DESPACHO.map((e) => ({ valor: e, texto: e }))} onChange={cambiar} />
                </div>
                <div className="col-md-4">
                    <Campo id="codigo" etiqueta="Código de seguimiento" value={form.codigo} error={errores.codigo} maxLength={50}
                        autoComplete="off" onChange={cambiar} />
                </div>
                <div className="col-md-4">
                    <Campo id="fecha" etiqueta="Llegada estimada (opcional)" type="date" value={form.fecha} error={errores.fecha} onChange={cambiar} />
                </div>
            </div>
            <button type="submit" className="btn btn-primary align-self-start">Guardar despacho</button>
        </form>
    );
}
