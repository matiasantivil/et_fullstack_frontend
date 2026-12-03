/*
 * producto-admin.js — Crear o editar un producto.
 * Reglas: código requerido (mín. 3), nombre requerido (máx. 100),
 * descripción opcional (máx. 500), precio requerido (mín. 0, admite decimales),
 * stock requerido (entero, mín. 0), stock crítico opcional (entero, mín. 0),
 * categoría requerida, imagen opcional.
 */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-producto");
    const valor = (id) => document.getElementById(id).value;
    const codigoEdicion = new URLSearchParams(location.search).get("codigo");
    const productos = obtenerProductos();
    const enEdicion = productos.find((p) => p.codigo === codigoEdicion);
    let imagenCargada = enEdicion?.imagen ?? "img/productos/pz-001.svg";

    document.getElementById("categoria").innerHTML += CATEGORIAS.map((c) => `<option>${c}</option>`).join("");

    if (enEdicion) {
        document.getElementById("titulo-form").textContent = `Editar ${enEdicion.nombre}`;
        ["codigo", "nombre", "descripcion", "precio", "stock", "stockCritico", "categoria"].forEach((id) => {
            document.getElementById(id).value = enEdicion[id] ?? "";
        });
        const vista = document.getElementById("vista-previa");
        vista.src = rutaImagen(enEdicion.imagen);
        vista.hidden = false;
    }

    // Vista previa y validación de la imagen (opcional, solo imágenes de hasta 1 MB).
    let errorImagen = "";
    document.getElementById("imagen").addEventListener("change", (e) => {
        const archivo = e.target.files[0];
        const vista = document.getElementById("vista-previa");
        errorImagen = "";
        if (archivo && !archivo.type.startsWith("image/")) errorImagen = "El archivo debe ser una imagen.";
        else if (archivo && archivo.size > 1024 * 1024) errorImagen = "La imagen no puede pesar más de 1 MB.";
        if (!archivo || errorImagen) return;
        const lector = new FileReader();
        lector.onload = () => {
            imagenCargada = lector.result;
            vista.src = imagenCargada;
            vista.hidden = false;
        };
        lector.readAsDataURL(archivo);
    });

    const reglas = {
        codigo: () => {
            const error = validarTexto(valor("codigo"), { campo: "código", min: 3 });
            if (error) return error;
            const repetido = productos.some((p) => p.codigo === valor("codigo").trim() && p.codigo !== codigoEdicion);
            return repetido ? "Ya existe un producto con ese código." : "";
        },
        nombre: () => validarTexto(valor("nombre"), { campo: "nombre", max: 100 }),
        descripcion: () => validarTexto(valor("descripcion"), { campo: "descripción", requerido: false, max: 500 }),
        precio: () => validarPrecio(valor("precio")),
        stock: () => validarEntero(valor("stock"), { campo: "El stock" }),
        stockCritico: () => validarEntero(valor("stockCritico"), { campo: "El stock crítico", requerido: false }),
        categoria: () => validarSelect(valor("categoria"), "una categoría"),
        imagen: () => errorImagen,
    };

    conectarFormulario(form, reglas, () => {
        const producto = {
            codigo: valor("codigo").trim(),
            nombre: valor("nombre").trim(),
            descripcion: valor("descripcion").trim(),
            precio: Number(valor("precio").replace(",", ".")),
            stock: Number(valor("stock")),
            stockCritico: valor("stockCritico") === "" ? "" : Number(valor("stockCritico")),
            categoria: valor("categoria"),
            imagen: imagenCargada,
        };
        const lista = enEdicion
            ? productos.map((p) => (p.codigo === codigoEdicion ? producto : p))
            : [...productos, producto];
        try {
            guardarProductos(lista);
        } catch {
            document.getElementById("imagen-error").textContent = "No hay espacio para guardar la imagen. Prueba con una más liviana.";
            return;
        }
        location.href = `productos.html?guardado=${encodeURIComponent(producto.codigo)}`;
    });
});
