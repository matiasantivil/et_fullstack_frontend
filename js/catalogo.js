/*
 * catalogo.js
 * Lista los productos desde el arreglo de JavaScript (js/data/productos.js)
 * en la página de inicio, el catálogo y el detalle del producto.
 */

function tarjetaProducto(producto) {
    const enlace = `producto.html?codigo=${encodeURIComponent(producto.codigo)}`;
    const agotado = producto.stock <= 0;
    return `
        <article class="tarjeta">
            <a href="${enlace}"><img src="${escaparHTML(producto.imagen)}" alt="Portada de ${escaparHTML(producto.nombre)}" loading="lazy"></a>
            <div class="tarjeta-cuerpo">
                <span class="etiqueta">${escaparHTML(producto.categoria)}</span>
                <h3><a href="${enlace}">${escaparHTML(producto.nombre)}</a></h3>
                <p class="precio">${formatearPrecio(producto.precio)}</p>
                ${agotado ? '<span class="etiqueta etiqueta-error">Agotado</span>' : ""}
                <div class="tarjeta-pie">
                    <button class="boton" type="button" data-agregar="${escaparHTML(producto.codigo)}" ${agotado ? "disabled" : ""}>
                        ${agotado ? "Sin stock" : "Añadir al carrito"}
                    </button>
                </div>
            </div>
        </article>`;
}

function pintarProductos(contenedor, lista) {
    contenedor.innerHTML = lista.map(tarjetaProducto).join("");
}

/* Delegación de eventos: un solo listener para todos los botones "Añadir". */
document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-agregar]");
    if (!boton) return;
    const cantidadInput = document.getElementById("cantidad");
    const cantidad = boton.dataset.usarCantidad && cantidadInput ? Number(cantidadInput.value) : 1;
    const resultado = agregarAlCarrito(boton.dataset.agregar, cantidad);
    mostrarAviso(resultado.mensaje, resultado.ok ? "ok" : "error");
});

/* ---------- Inicio: productos destacados ---------- */
function iniciarDestacados() {
    const contenedor = document.getElementById("lista-destacados");
    if (!contenedor) return;
    pintarProductos(contenedor, obtenerProductos().filter((p) => p.stock > 0).slice(0, 4));
}

/* ---------- Catálogo con filtros ---------- */
function iniciarCatalogo() {
    const contenedor = document.getElementById("lista-productos");
    if (!contenedor) return;

    const texto = document.getElementById("filtro-texto");
    const categoria = document.getElementById("filtro-categoria");
    const sinResultados = document.getElementById("sin-resultados");
    const productos = obtenerProductos();

    categoria.innerHTML += CATEGORIAS.map((c) => `<option value="${c}">${c}</option>`).join("");
    document.getElementById("sugerencias-juegos").innerHTML =
        productos.map((p) => `<option value="${escaparHTML(p.nombre)}">`).join("");

    // Permite llegar filtrado desde un enlace: productos.html?categoria=Acción
    const parametros = new URLSearchParams(location.search);
    if (parametros.get("categoria")) categoria.value = parametros.get("categoria");

    const filtrar = () => {
        const busqueda = texto.value.trim().toLowerCase();
        const lista = productos.filter((p) =>
            (categoria.value === "" || p.categoria === categoria.value) &&
            p.nombre.toLowerCase().includes(busqueda));
        pintarProductos(contenedor, lista);
        sinResultados.hidden = lista.length > 0;
    };

    texto.addEventListener("input", filtrar);
    categoria.addEventListener("change", filtrar);
    filtrar();
}

/* ---------- Detalle del producto ---------- */
function iniciarDetalle() {
    const contenedor = document.getElementById("detalle-producto");
    if (!contenedor) return;

    const codigo = new URLSearchParams(location.search).get("codigo");
    const producto = buscarProducto(codigo) || obtenerProductos()[0];
    const agotado = producto.stock <= 0;
    const maximo = Number(producto.precio) === 0 ? 1 : Math.min(producto.stock, MAXIMO_POR_PRODUCTO);

    document.title = `${producto.nombre} | PixelZone`;
    document.getElementById("miga-producto").textContent = producto.nombre;

    contenedor.innerHTML = `
        <img src="${escaparHTML(producto.imagen)}" alt="Portada de ${escaparHTML(producto.nombre)}">
        <div>
            <span class="etiqueta">${escaparHTML(producto.categoria)}</span>
            <h1>${escaparHTML(producto.nombre)}</h1>
            <p class="precio">${formatearPrecio(producto.precio)}</p>
            <p>${escaparHTML(producto.descripcion)}</p>
            <p>Código: <strong>${escaparHTML(producto.codigo)}</strong> ·
               ${agotado ? '<span class="etiqueta etiqueta-error">Agotado</span>' : `Stock disponible: <strong>${producto.stock}</strong>`}</p>
            <div class="compra-detalle">
                <div class="campo">
                    <label for="cantidad">Cantidad</label>
                    <input id="cantidad" type="number" min="1" max="${maximo}" value="1" ${agotado ? "disabled" : ""}>
                </div>
                <button class="boton" type="button" data-agregar="${escaparHTML(producto.codigo)}" data-usar-cantidad="true" ${agotado ? "disabled" : ""}>
                    Añadir al carrito
                </button>
            </div>
            <a href="productos.html">← Volver a productos</a>
        </div>`;

    const relacionados = obtenerProductos()
        .filter((p) => p.codigo !== producto.codigo && p.categoria === producto.categoria)
        .concat(obtenerProductos().filter((p) => p.codigo !== producto.codigo && p.categoria !== producto.categoria))
        .slice(0, 4);
    pintarProductos(document.getElementById("lista-relacionados"), relacionados);
}

document.addEventListener("DOMContentLoaded", () => {
    iniciarDestacados();
    iniciarCatalogo();
    iniciarDetalle();
});
