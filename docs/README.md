# Documentación de PixelZone (EFT DSY1104)

Documentación de entrega de la Evaluación Final Transversal, ordenada según la pauta.

- Frontend: https://github.com/matiasantivil/et_fullstack_frontend
- Backend: https://github.com/matiasantivil/et_fullstack_backend

## 1. Entregables

| N° | Entregable | Archivo |
| --- | --- | --- |
| 1 | Enlace GitHub del frontend | https://github.com/matiasantivil/et_fullstack_frontend |
| 2 | Enlace GitHub del backend | https://github.com/matiasantivil/et_fullstack_backend |
| 3 | Proyecto frontend comprimido | Botón *Code → Download ZIP* de este repositorio |
| 4 | Proyecto backend comprimido | Botón *Code → Download ZIP* del repositorio backend |
| 5 | Documento ERS | [01-ERS-PixelZone.docx](eft/01-ERS-PixelZone.docx) |
| 6 | Manual de usuario | [02-Manual-de-usuario-PixelZone.docx](eft/02-Manual-de-usuario-PixelZone.docx) |
| 7 | Documento de cobertura del testing | [03-Cobertura-del-testing-PixelZone.docx](eft/03-Cobertura-del-testing-PixelZone.docx) |
| 8 | Documentación de APIs (plantilla Excel del Anexo 3) | [04-Documentacion-de-APIs-PixelZone.xlsx](eft/04-Documentacion-de-APIs-PixelZone.xlsx); complemento con capturas de Swagger y reglas de los campos: [04-Documentacion-de-APIs-PixelZone.docx](eft/04-Documentacion-de-APIs-PixelZone.docx) |
| 9 | Documento APIs e Integración | [05-APIs-e-Integracion-PixelZone.docx](eft/05-APIs-e-Integracion-PixelZone.docx) |
| — | Verificación de cumplimiento (anexo con capturas) | [06-Verificacion-de-cumplimiento-PixelZone.docx](eft/06-Verificacion-de-cumplimiento-PixelZone.docx) |

## 2. Ítems de la pauta y dónde se evidencian

| Ítem | Indicador | Código | Evidencia |
| --- | --- | --- | --- |
| 1.1 | Contenido web con HTML5 semántico y CSS | [`src/components`](../src/components), [`src/styles/app.css`](../src/styles/app.css), versión HTML original en la rama [`version-html-original`](https://github.com/matiasantivil/et_fullstack_frontend/tree/version-html-original) | [inicio](verificacion/v01-home.png), [productos](verificacion/v02-productos-filtro.png), [informe 1.1–1.3](Informe-items-1.1-a-1.3.docx) |
| 1.2 | Validación de formularios en JS | [`src/utils/validaciones.js`](../src/utils/validaciones.js), [`src/hooks.js`](../src/hooks.js) | [registro en tiempo real](verificacion/v08-registro-tiempo-real.png), [login](verificacion/v10-login-validaciones.png), [contacto](verificacion/v11-contacto-validaciones.png) |
| 1.3 | Repositorio de trabajo colaborativo | Ramas `feature/*` integradas con merge | [historial frontend](verificacion/v49-git-frontend.png), [historial backend](verificacion/v50-git-backend.png) |
| 2.1 | Frontend React responsivo con Bootstrap | [`src/pages`](../src/pages), [`src/context`](../src/context) | [móvil](verificacion/v33-movil-home.png), [menú móvil](verificacion/v34-movil-menu.png), [tablet](verificacion/v35-tablet-productos.png) |
| 2.2 / 2.3 | Pruebas unitarias con Jasmine y Karma | [`test`](../test), [`karma.conf.cjs`](../karma.conf.cjs) | [salida Karma](pruebas/salida-karma.txt), [cobertura](pruebas/cobertura-resumen.txt), [captura](verificacion/v48-karma.png) |
| 3.1 | Backend con conexión a base de datos | Repositorio backend: `model`, `repository`, `service` | [MySQL](verificacion/v45-mysql.png), [mvn test](verificacion/v46-mvn-test.png) |
| 3.2 | Integración REST con CRUD y Swagger (16 microservicios) | [`src/services/api.js`](../src/services/api.js); backend `controller` (un grupo de Swagger por microservicio) | [Swagger con los 16 microservicios](verificacion/v40-swagger-endpoints.png), [evidencia microservicios](pruebas/evidencia-microservicios.txt), [producto creado](verificacion/v22-producto-creado.png), [editado y eliminado](verificacion/v23-producto-editado-eliminado.png), [evidencia API](pruebas/evidencia-api.txt) |
| 3.3 | Autenticación JWT, sesión y roles | [`src/context/AuthContext.jsx`](../src/context/AuthContext.jsx), [`src/components/RutaProtegida.jsx`](../src/components/RutaProtegida.jsx); backend `security` | [JWT](verificacion/v44-jwt.png), [matriz de roles](verificacion/v43-matriz-roles.png), [sesión tras recargar](verificacion/v17-sesion-tras-recarga.png), [vendedor bloqueado](verificacion/v32-vendedor-bloqueado.png) |

## 3. Microservicios del backend

El docente pidió un mínimo de 15 microservicios. El backend tiene **16**, todos en el mismo proyecto Spring Boot y cada uno con su grupo en Swagger UI (selector *Select a definition*): autenticación, usuarios, productos, categorías, regiones, órdenes, contacto, blog, reseñas, favoritos, cupones, carrito, pagos, despachos, reportes e inventario. El detalle de rutas y permisos está en los documentos 04 y 05, y las peticiones reales a los 9 microservicios nuevos en [`pruebas/evidencia-microservicios.txt`](pruebas/evidencia-microservicios.txt). El backend tiene 49 pruebas JUnit ([salida de mvn test](verificacion/mvn-test.txt)).

Los 16 microservicios se consumen desde React a través de [`src/services/api.js`](../src/services/api.js):

| Microservicio | Dónde se usa en el frontend |
| --- | --- |
| Autenticación, usuarios, productos, categorías, regiones, órdenes y contacto | Tienda, login, registro, Mi perfil, checkout, Mis compras, contacto y panel |
| Blog | Página Blog y detalle de cada artículo |
| Reseñas | Detalle del producto: promedio, lista y formulario para quien compró |
| Favoritos | Botón en el detalle del producto y página Mis favoritos |
| Cupones | Campo de cupón en el checkout y mantenedor Cupones del panel |
| Carrito | Con sesión, el carrito se une con el del servidor y cada cambio se replica |
| Pagos | Pago en el checkout (rechazo anula la orden), datos del pago en la compra exitosa y reembolso en el detalle de la orden |
| Despachos | Cotización del envío en el checkout, seguimiento en Mis compras y registro en el detalle de la orden |
| Reportes | Página Reportes del panel |
| Inventario | Página Inventario del panel (kardex y registro de movimientos) |

Las pruebas 34 a 39 de [`pruebas/evidencia-microservicios.txt`](pruebas/evidencia-microservicios.txt) muestran esas peticiones hechas como las hace el frontend, y las capturas `tienda-24` a `tienda-29` y `admin-11` a `admin-14` de [`capturas/`](capturas) las muestran en pantalla.

Las capturas completas están en [`verificacion/`](verificacion) y el detalle requisito por requisito en el documento 06.

Las capturas de la versión actual del diseño (tienda, panel como administrador y vendedor, Swagger y cobertura, en escritorio y móvil) están en [`capturas/`](capturas) y su índice en [`capturas/README.md`](capturas/README.md). Son las que usan los documentos 02 a 05.
