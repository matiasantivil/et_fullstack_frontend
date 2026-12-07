import { useState } from "react";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import Campo from "../../components/Campo.jsx";
import { cuponesApi, mensajeDeError } from "../../services/api.js";
import { formatearPrecio } from "../../utils/formato.js";
import { recolectarErrores, validarEntero, validarPrecio, validarTexto } from "../../utils/validaciones.js";
import { useCarga, useValidacion } from "../../hooks.js";

export const validarFormCupon = (f) => recolectarErrores({
    codigo: () => validarTexto(f.codigo, { campo: "Código", min: 3, max: 30 })
        || (/^[A-Za-z0-9]+$/.test(f.codigo.trim()) ? "" : "El código solo admite letras y números, sin espacios."),
    porcentaje: () => validarEntero(f.porcentaje, { campo: "El porcentaje", min: 1 })
        || (Number(f.porcentaje) > 90 ? "El porcentaje máximo es 90." : ""),
    montoMinimo: () => validarPrecio(f.montoMinimo, { campo: "El monto mínimo", requerido: false }),
});

const VACIO = { codigo: "", porcentaje: "", montoMinimo: "", vence: "", activo: true };

/* Mantenedor de cupones de descuento (microservicio de Cupones, solo ADMINISTRADOR): listar, crear, editar y eliminar. */
export default function Cupones() {
    const { datos, cargando, error, recargar } = useCarga(() => cuponesApi.listar());
    const [form, setForm] = useState(VACIO);
    const [editando, setEditando] = useState(null);
    const [mensaje, setMensaje] = useState(null);
    const { errores, onBlur, validarTodo, reiniciar } = useValidacion(form, validarFormCupon);
    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

    const limpiar = () => { setForm(VACIO); setEditando(null); reiniciar(); };

    const guardar = async (e) => {
        e.preventDefault();
        if (!validarTodo()) return;
        const cuerpo = {
            codigo: form.codigo.trim().toUpperCase(), porcentaje: Number(form.porcentaje),
            montoMinimo: form.montoMinimo === "" ? 0 : Number(String(form.montoMinimo).replace(",", ".")),
            vence: form.vence || null, activo: form.activo,
        };
        try {
            if (editando) await cuponesApi.actualizar(editando, cuerpo);
            else await cuponesApi.crear(cuerpo);
            setMensaje({ tipo: "success", texto: `Cupón ${cuerpo.codigo} ${editando ? "actualizado" : "creado"}.` });
            limpiar();
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    const editar = (c) => {
        setEditando(c.id);
        setForm({ codigo: c.codigo, porcentaje: String(c.porcentaje), montoMinimo: String(c.montoMinimo ?? ""), vence: c.vence ?? "", activo: c.activo });
    };

    const eliminar = async (c) => {
        if (!window.confirm(`¿Eliminar el cupón ${c.codigo}?`)) return;
        try {
            await cuponesApi.eliminar(c.id);
            setMensaje({ tipo: "success", texto: `Cupón ${c.codigo} eliminado.` });
            recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    return (
        <>
            <h1 className="mb-3">Cupones de descuento</h1>
            <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
            <form className="card p-3 mb-4" noValidate onSubmit={guardar} onBlur={onBlur}>
                <h2 className="h5">{editando ? "Editar cupón" : "Nuevo cupón"}</h2>
                <div className="row g-2">
                    <div className="col-md-3"><Campo id="codigo" etiqueta="Código" value={form.codigo} error={errores.codigo} maxLength={30}
                        autoComplete="off" disabled={Boolean(editando)} ayuda={editando ? "El código no se puede cambiar." : "Ej: VERANO15"} onChange={cambiar} /></div>
                    <div className="col-md-3"><Campo id="porcentaje" etiqueta="Descuento (%)" type="number" min={1} max={90} value={form.porcentaje} error={errores.porcentaje} onChange={cambiar} /></div>
                    <div className="col-md-3"><Campo id="montoMinimo" etiqueta="Compra mínima (opcional)" inputMode="decimal" value={form.montoMinimo} error={errores.montoMinimo} onChange={cambiar} /></div>
                    <div className="col-md-3"><Campo id="vence" etiqueta="Vence (opcional)" type="date" value={form.vence} onChange={cambiar} /></div>
                </div>
                <div className="form-check mb-3">
                    <input className="form-check-input" type="checkbox" id="activo" name="activo" checked={form.activo} onChange={cambiar} />
                    <label className="form-check-label" htmlFor="activo">Activo</label>
                </div>
                <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary">{editando ? "Guardar cambios" : "Crear cupón"}</button>
                    {editando && <button type="button" className="btn btn-outline-secondary" onClick={limpiar}>Cancelar</button>}
                </div>
            </form>
            {cargando && <Cargando />}
            <Alerta tipo="danger">{error}</Alerta>
            {datos?.length === 0 && <p>No hay cupones.</p>}
            {datos?.length > 0 && (
                <div className="table-responsive"><table className="table align-middle tabla-apilada">
                    <thead><tr><th>Código</th><th>Descuento</th><th>Compra mínima</th><th>Vence</th><th>Estado</th><th>Acciones</th></tr></thead>
                    <tbody>
                        {datos.map((c) => (
                            <tr key={c.id}>
                                <td className="celda-titulo">{c.codigo}</td>
                                <td data-label="Descuento">{c.porcentaje}%</td>
                                <td data-label="Compra mínima">{Number(c.montoMinimo) > 0 ? formatearPrecio(c.montoMinimo) : "Sin mínimo"}</td>
                                <td data-label="Vence">{c.vence ?? "Sin vencimiento"}</td>
                                <td data-label="Estado"><span className={`badge text-bg-${c.activo ? "success" : "secondary"}`}>{c.activo ? "Activo" : "Inactivo"}</span></td>
                                <td className="d-flex flex-wrap gap-1">
                                    <button type="button" className="btn btn-sm btn-outline-info" onClick={() => editar(c)}>Editar</button>
                                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(c)}>Eliminar</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table></div>
            )}
        </>
    );
}
