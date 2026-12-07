# Capturas de PixelZone (versión actual)

Capturas de la aplicación en ejecución local (frontend en `localhost:5173`, API en `localhost:8080` con el perfil H2), tomadas el 3 de diciembre de 2026 después de integrar las mejoras de accesibilidad y responsive (PR #7, #8 y #9). Las capturas de catálogo, checkout, mis compras, mi perfil y órdenes del panel se actualizaron el 5 de diciembre de 2026 con las funciones finales de la tienda. Escritorio a 1280 × 800 px; móvil a 390 × 844 px. Los archivos `01-…` a `21-…` sin prefijo son de la versión HTML original y se conservan como evidencia de la evaluación 1.

| Archivo | Vista | Usada en |
| --- | --- | --- |
| `tienda-01-inicio-escritorio.png` / `-movil.png` | Inicio con productos destacados | Manual, fig. 1 |
| `tienda-02-productos-filtro.png` | Catálogo ordenado por precio y filtrado por disponibilidad | Manual, fig. 2 |
| `tienda-03-categorias.png` | Categorías | Manual, fig. 3 |
| `tienda-04-ofertas.png` | Ofertas con precio anterior y descuento | Manual, fig. 4 |
| `tienda-05-detalle-oferta.png` / `-movil.png` | Detalle de un producto en oferta | Manual, fig. 5 |
| `tienda-06-aviso-carrito.png` | Aviso al agregar al carrito | Manual, fig. 6 |
| `tienda-07-carrito-escritorio.png` / `-movil.png` | Carrito (en móvil, cada producto como tarjeta) | Manual, fig. 7 y 23 |
| `tienda-08-carrito-vacio.png` | Carrito vacío | — |
| `tienda-09-registro-validaciones.png` | Registro con validaciones y sugerencia de correo | Manual, fig. 10 |
| `tienda-10-login-validaciones.png` | Validaciones del inicio de sesión | Manual, fig. 11 |
| `tienda-11-login-error.png` | Credenciales incorrectas | Manual, fig. 12 |
| `tienda-12-checkout-escritorio.png` / `-movil.png` | Checkout con despacho o retiro en tienda y costo de envío (en móvil, resumen primero) | — |
| `tienda-13-compra-exitosa.png` | Compra exitosa (POST /ordenes 201) | — |
| `tienda-14-compra-fallida.png` | Compra fallida por stock (409) | Manual, fig. 15; Integración, fig. 3 |
| `tienda-15-mis-compras.png` | Historial de compras con color por estado y botón Cancelar compra | Manual, fig. 17 |
| `tienda-23-mi-perfil.png` | Mi perfil: datos personales y cambio de contraseña | Manual, fig. 19 |
| `tienda-16-nosotros.png` | Nosotros | Manual, fig. 20 |
| `tienda-17-blog.png` / `tienda-18-blog-articulo.png` | Blog y un artículo | — |
| `tienda-19-contacto-validaciones.png` | Contacto con validaciones | Manual, fig. 21 |
| `tienda-20-contacto-enviado.png` | Mensaje de contacto enviado a la API | — |
| `tienda-21-menu-movil.png` | Menú desplegado en el teléfono | Manual, fig. 22 |
| `tienda-22-acceso-denegado.png` | Cliente que intenta entrar al panel | Manual, fig. 25 |
| `admin-01-dashboard.png` | Dashboard del administrador | Manual, fig. 26; Integración, fig. 5 |
| `admin-02-productos.png` / `-movil.png` / `-movil-recorte.png` | Productos del panel (móvil en tarjetas) | Manual, fig. 27 y 24 |
| `admin-03-producto-validaciones.png` | Validaciones del formulario de producto | Manual, fig. 28 |
| `admin-04-producto-oferta-mayor.png` | Oferta mayor al precio normal | Manual, fig. 29 |
| `admin-05-usuarios.png` | Usuarios | Manual, fig. 31 |
| `admin-06-usuario-editar.png` | Edición de un usuario | Manual, fig. 32 |
| `admin-07-ordenes.png` / `-movil.png` | Órdenes con búsqueda y filtro por estado | Manual, fig. 33 |
| `admin-08-orden-detalle.png` | Detalle de una orden con método de entrega, envío y acciones de estado | Manual, fig. 34 |
| `admin-09-mensajes.png` | Mensajes de contacto | Manual, fig. 36 |
| `admin-10-reportes.png` | Reportes | — |
| `tienda-24-checkout-cupon-pago.png` | Checkout con cotización de envío, cupón aplicado y tarjeta | Manual, fig. 13 |
| `tienda-25-compra-exitosa-pago.png` | Compra exitosa con descuento, código de autorización y últimos dígitos | Manual, fig. 14; Integración, fig. 2 |
| `tienda-26-resenas-favorito.png` | Detalle del producto con favorito y reseñas | Manual, fig. 8 |
| `tienda-27-favoritos.png` | Mis favoritos | Manual, fig. 9 |
| `tienda-28-pago-rechazado.png` | Pago rechazado por el banco y orden anulada | Manual, fig. 16 |
| `tienda-29-seguimiento-despacho.png` | Seguimiento del despacho en Mis compras | Manual, fig. 18 |
| `admin-11-orden-pagos-despacho.png` | Detalle de una orden con su pago y el registro del despacho | Manual, fig. 35 |
| `admin-12-reportes-microservicio.png` | Reportes desde el microservicio de Reportes | Manual, fig. 37 |
| `admin-13-inventario.png` | Movimientos de inventario (kardex) | Manual, fig. 38 |
| `admin-14-cupones.png` | Mantenedor de cupones | Manual, fig. 39 |
| `vendedor-01-productos.png` / `-movil.png` | Productos en modo lectura | Manual, fig. 30 |
| `vendedor-02-ordenes.png` / `vendedor-03-orden-detalle.png` | Órdenes del vendedor, sin botones de estado | — |
| `vendedor-04-usuarios-bloqueado.png` | Vendedor que intenta abrir Usuarios | — |
| `swagger-01-grupos.png` | Swagger UI: grupos de endpoints y esquemas | APIs, fig. 1 |
| `swagger-01-endpoints.png` | Swagger UI con todos los endpoints desplegados | — |
| `swagger-02-login.png` | POST /auth/login probado desde Swagger | APIs, fig. 2; Integración, fig. 4 |
| `pruebas-01-cobertura-karma.png` | Reporte de cobertura (188 pruebas) | Cobertura, fig. 1 |
| `pruebas-02-cobertura-utils.png` | Cobertura de `src/utils` | Cobertura, fig. 2 |
