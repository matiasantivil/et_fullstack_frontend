import { useState } from "react";
import Cargando from "../../components/Cargando.jsx";
import Alerta from "../../components/Alerta.jsx";
import Campo from "../../components/Campo.jsx";
import { inventarioApi, mensajeDeError, productosApi } from "../../services/api.js";
import { formatearFecha } from "../../utils/formato.js";
import { recolectarErrores, validarEntero, validarSelect, validarTexto } from "../../utils/validaciones.js";
import { useCarga, useValidacion } from "../../hooks.js";

export const TIPOS_MOVIMIENTO = [
    { valor: "ENTRADA", texto: "Entrada (llegan unidades)" },
    { valor: "SALIDA", texto: "Salida (merma o devolución)" },
    { valor: "AJUSTE", texto: "Ajuste (conteo físico)" },
];

export const validarMovimiento = (f) => recolectarErrores({
    productoId: () => validarSelect(f.productoId, "un producto"),
    tipo: () => validarSelect(f.tipo, "el tipo de movimiento"),
    cantidad: () => validarEntero(f.cantidad, { campo: "La cantidad", min: f.tipo === "AJUSTE" ? 0 : 1 }),
    motivo: () => validarTexto(f.motivo, { campo: "Motivo", max: 200 }),
});

const VACIO = { productoId: "", tipo: "ENTRADA", cantidad: "", motivo: "" };

/* Kardex de inventario (microservicio de Inventario): historial de movimientos y registro de entradas, salidas y ajustes. */
export default function Inventario() {
    const [filtro, setFiltro] = useState("");
    const productos = useCarga(() => productosApi.listar());
    const movimientos = useCarga(() => inventarioApi.movimientos(filtro || undefined), [filtro]);
    const [form, setForm] = useState(VACIO);
    const [mensaje, setMensaje] = useState(null);
    const { errores, onBlur, validarTodo, reiniciar } = useValidacion(form, validarMovimiento);
    const opciones = (productos.datos ?? []).map((p) => ({ valor: String(p.id), texto: `${p.codigo} · ${p.nombre} (stock ${p.stock})` }));
    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const registrar = async (e) => {
        e.preventDefault();
        if (!validarTodo()) return;
        try {
            const m = await inventarioApi.registrar({ productoId: Number(form.productoId), tipo: form.tipo, cantidad: Number(form.cantidad), motivo: form.motivo.trim() });
            setMensaje({ tipo: "success", texto: `Stock de ${m.producto?.nombre ?? "producto"}: ${m.stockAnterior} → ${m.stockNuevo}.` });
            setForm(VACIO);
            reiniciar();
            movimientos.recargar();
            productos.recargar();
        } catch (err) {
            setMensaje({ tipo: "danger", texto: mensajeDeError(err) });
        }
    };

    return (
        <>
            <h1 className="mb-3">Inventario</h1>
            <form className="card p-3 mb-4" noValidate onSubmit={registrar} onBlur={onBlur}>
                <h2 className="h5">Registrar movimiento</h2>
                <Alerta tipo={mensaje?.tipo} onCerrar={() => setMensaje(null)}>{mensaje?.texto}</Alerta>
                <div className="row g-2">
                    <div className="col-md-6"><Campo id="productoId" etiqueta="Producto" value={form.productoId} error={errores.productoId} opciones={opciones} onChange={cambiar} /></div>
                    <div className="col-md-6"><Campo id="tipo" etiqueta="Tipo" value={form.tipo} error={errores.tipo} opciones={TIPOS_MOVIMIENTO} onChange={cambiar} /></div>
                    <div className="col-md-4">
                        <Campo id="cantidad" etiqueta={form.tipo === "AJUSTE" ? "Stock contado" : "Cantidad"} type="number" min={0} step={1}
                            value={form.cantidad} error={errores.cantidad} onChange={cambiar} />
                    </div>
                    <div className="col-md-8"><Campo id="motivo" etiqueta="Motivo" value={form.motivo} error={errores.motivo} maxLength={200} onChange={cambiar} /></div>
                </div>
                <button type="submit" className="btn btn-primary align-self-start">Registrar</button>
            </form>

            <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-2">
                <h2 className="h4 mb-0">Movimientos</h2>
                <div>
                    <label htmlFor="filtro-producto" className="form-label small mb-1">Filtrar por producto</label>
                    <select id="filtro-producto" className="form-select form-select-sm" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                        <option value="">Todos</option>
                        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
                    </select>
                </div>
            </div>
            {movimientos.cargando && <Cargando />}
            <Alerta tipo="danger">{movimientos.error}</Alerta>
            {movimientos.datos?.length === 0 && <p>No hay movimientos registrados.</p>}
            {movimientos.datos?.length > 0 && (
                <div className="table-responsive"><table className="table align-middle tabla-apilada">
                    <thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Stock</th><th>Motivo</th><th>Responsable</th></tr></thead>
                    <tbody>
                        {movimientos.datos.map((m) => (
                            <tr key={m.id}>
                                <td data-label="Fecha" className="text-nowrap">{formatearFecha(m.fecha)}</td>
                                <td className="celda-titulo">{m.producto?.nombre}</td>
                                <td data-label="Tipo">{m.tipo}</td>
                                <td data-label="Cantidad">{m.cantidad}</td>
                                <td data-label="Stock">{m.stockAnterior} → {m.stockNuevo}</td>
                                <td className="celda-texto">{m.motivo}</td>
                                <td data-label="Responsable">{m.responsable}</td>
                            </tr>
                        ))}
                    </tbody>
                </table></div>
            )}
        </>
    );
}
