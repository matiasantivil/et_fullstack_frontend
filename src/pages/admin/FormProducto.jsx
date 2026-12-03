import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Campo from "../../components/Campo.jsx";
import Alerta from "../../components/Alerta.jsx";
import { categoriasApi, productosApi, mensajeDeError } from "../../services/api.js";
import { PRODUCTO_VACIO, aPeticionProducto, deProducto, validarProducto } from "../../utils/producto.js";
import { useValidacion } from "../../hooks.js";

export default function FormProducto() {
    const { id } = useParams();
    const editando = Boolean(id);
    const navegar = useNavigate();
    const [producto, setProducto] = useState(PRODUCTO_VACIO);
    const [categorias, setCategorias] = useState([]);
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);
    const { errores, onBlur, validarTodo } = useValidacion(producto, validarProducto);

    useEffect(() => {
        categoriasApi.listar().then(setCategorias).catch(() => {});
        if (editando) productosApi.obtener(id).then((p) => setProducto(deProducto(p))).catch((e) => setError(mensajeDeError(e)));
    }, [id, editando]);

    const cambiar = (e) => setProducto({ ...producto, [e.target.name]: e.target.value });

    const guardar = async (e) => {
        e.preventDefault();
        setError("");
        if (!validarTodo()) return;
        setEnviando(true);
        try {
            const cuerpo = aPeticionProducto(producto);
            if (editando) await productosApi.actualizar(id, cuerpo);
            else await productosApi.crear(cuerpo);
            navegar("/admin/productos");
        } catch (err) {
            setError(mensajeDeError(err));
            setEnviando(false);
        }
    };

    return (
        <>
            <h1 className="mb-4">{editando ? "Editar producto" : "Nuevo producto"}</h1>
            <Alerta tipo="danger">{error}</Alerta>
            <form noValidate onSubmit={guardar} onBlur={onBlur} className="card p-4 contenedor-medio">
                <div className="row">
                    <div className="col-md-4"><Campo id="codigo" etiqueta="Código" value={producto.codigo} error={errores.codigo} maxLength={50} onChange={cambiar} /></div>
                    <div className="col-md-8"><Campo id="nombre" etiqueta="Nombre" value={producto.nombre} error={errores.nombre} maxLength={100} onChange={cambiar} /></div>
                </div>
                <Campo id="descripcion" etiqueta="Descripción (opcional)" multilinea value={producto.descripcion} error={errores.descripcion}
                    maxLength={500} ayuda={`${producto.descripcion.length}/500 caracteres`} onChange={cambiar} />
                <div className="row">
                    <div className="col-md-6"><Campo id="precio" etiqueta="Precio" inputMode="decimal" value={producto.precio} error={errores.precio} ayuda="Usa 0 para juegos gratuitos." onChange={cambiar} /></div>
                    <div className="col-md-6"><Campo id="precioOferta" etiqueta="Precio de oferta (opcional)" inputMode="decimal" value={producto.precioOferta} error={errores.precioOferta} onChange={cambiar} /></div>
                    <div className="col-md-6"><Campo id="stock" etiqueta="Stock" inputMode="numeric" value={producto.stock} error={errores.stock} onChange={cambiar} /></div>
                    <div className="col-md-6"><Campo id="stockCritico" etiqueta="Stock crítico (opcional)" inputMode="numeric" value={producto.stockCritico} error={errores.stockCritico} ayuda="Se alerta cuando el stock llega a este valor." onChange={cambiar} /></div>
                </div>
                <Campo id="categoriaId" etiqueta="Categoría" value={producto.categoriaId} error={errores.categoriaId}
                    opciones={categorias.map((c) => ({ valor: c.id, texto: c.nombre }))} onChange={cambiar} />
                <Campo id="imagen" etiqueta="Ruta de la imagen (opcional)" value={producto.imagen} placeholder="/img/productos/pz-001.svg" onChange={cambiar} />
                {producto.imagen && <img src={producto.imagen || "/img/logo.svg"} alt="Vista previa" className="vista-previa mb-3" />}
                <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? "Guardando…" : "Guardar"}</button>
                    <Link to="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
                </div>
            </form>
        </>
    );
}
