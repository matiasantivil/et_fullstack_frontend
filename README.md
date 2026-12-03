# PixelZone · Tienda online de videojuegos

Proyecto de la asignatura **DSY1104 Desarrollo Fullstack II** (Duoc UC).
Esta versión cubre la base del frontend con **HTML5, CSS3 y JavaScript** (ítems 1.1 a 1.3 del encargo de la Evaluación Final Transversal) y será migrada a React y conectada a Spring Boot en las siguientes etapas.

## Cómo ejecutar

1. Clona el repositorio: `git clone <url-del-repositorio>`.
2. Abre la carpeta en Visual Studio Code.
3. Clic derecho sobre `index.html` → **Open with Live Server** (o abre `index.html` directo en el navegador).

### Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@duoc.cl | admin123 |
| Vendedor | vendedor@duoc.cl | vende123 |
| Cliente | cliente@gmail.com | cliente1 |

> Los datos se guardan en `localStorage`. Para volver a los datos originales, borra el almacenamiento del sitio desde las herramientas de desarrollo del navegador.

## Estructura

```
├── index.html              Inicio: menú, logo, carrito, banner y productos destacados
├── productos.html          Catálogo con búsqueda y filtro por categoría
├── producto.html           Detalle del producto (?codigo=PZ-001)
├── carrito.html            Carrito de compras (localStorage)
├── registro.html           Registro de usuario
├── login.html              Inicio de sesión
├── nosotros.html           Empresa, equipo y video embebido
├── blog.html               Listado de noticias
├── blog-1.html, blog-2.html Detalles de blog
├── contacto.html           Formulario de contacto
├── admin/                  Panel de administración (menú vertical)
│   ├── index.html          Resumen y alertas de stock crítico
│   ├── productos.html      Listado de productos
│   ├── producto-form.html  Nuevo / editar producto
│   ├── usuarios.html       Listado de usuarios
│   └── usuario-form.html   Nuevo / editar usuario
├── css/
│   ├── style.css           Hoja de estilos externa principal (responsiva)
│   └── admin.css           Estilos propios del panel
├── js/
│   ├── data/               Arreglos de productos, usuarios y regiones/comunas
│   ├── validaciones.js     Reglas de negocio (RUN, correo, largos, números…)
│   ├── formulario.js       Validación en tiempo real, mensajes y sugerencias
│   ├── forms/              Script de cada formulario
│   ├── app.js              localStorage, sesión y contador del carrito
│   ├── carrito.js          Lógica y reglas del carrito
│   ├── catalogo.js         Listado de productos desde el arreglo
│   └── admin*.js           Protección por rol y mantenedores
├── img/ y media/           Imágenes y video
└── docs/                   Informe y capturas de evidencia
```

## Cumplimiento de la pauta (ítems 1.1 a 1.3)

### IE1.1.1 · HTML5 y CSS
- Etiquetas semánticas en todas las páginas: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure`, `address`, `time`.
- Hipervínculos entre todas las páginas (menú, pie, migas de pan), imágenes con `alt`, botones operativos, **video embebido** (`nosotros.html`), mapa embebido (`contacto.html`), formularios y footer informativo.
- Una sola hoja de estilos externa (`css/style.css`) con variables, diseño consistente y *media queries* para móvil, tablet y escritorio. Sin estilos en línea.
- HTML validado sin errores con `html-validate`.

### IE1.2.1 · Validación de formularios con JavaScript
- Formularios validados: inicio de sesión, registro, contacto, producto (admin) y usuario (admin).
- Validación **en tiempo real** (al escribir y al salir del campo) y al enviar; el envío se bloquea si hay errores.
- `label` asociado a cada campo, `autocomplete`, `aria-describedby`, contador de caracteres, resumen de errores y **sugerencia de correo** ("¿Quisiste decir juan@gmail.com?").
- Reglas implementadas según el enunciado:

| Formulario | Campo | Regla |
|---|---|---|
| Login | Correo | Requerido, máx. 100, solo @duoc.cl, @profesor.duoc.cl, @gmail.com |
| Login | Contraseña | Requerida, 4 a 10 caracteres |
| Contacto | Nombre | Requerido, máx. 100 |
| Contacto | Correo | Opcional, máx. 100, dominios permitidos |
| Contacto | Comentario | Requerido, máx. 500 |
| Producto | Código | Requerido, mín. 3, único |
| Producto | Nombre | Requerido, máx. 100 |
| Producto | Descripción | Opcional, máx. 500 |
| Producto | Precio | Requerido, mín. 0 (0 = gratis), admite decimales |
| Producto | Stock | Requerido, entero, mín. 0 |
| Producto | Stock crítico | Opcional, entero, mín. 0; alerta cuando stock ≤ crítico |
| Producto | Categoría | Requerida (select) |
| Producto | Imagen | Opcional, solo imágenes de hasta 1 MB |
| Usuario / Registro | RUN | Requerido, sin puntos ni guion, 7 a 9 caracteres, dígito verificador válido, único |
| Usuario / Registro | Nombre / Apellidos | Requeridos, máx. 50 / 100 |
| Usuario / Registro | Correo | Requerido, máx. 100, dominios permitidos, único |
| Usuario / Registro | Fecha de nacimiento | Opcional, no futura |
| Usuario (admin) | Tipo de usuario | Requerido: Administrador, Vendedor o Cliente |
| Usuario / Registro | Región y comuna | Requeridas; las comunas cambian según la región |
| Usuario / Registro | Dirección | Requerida, máx. 300 |
| Registro | Contraseña y confirmación | 4 a 10 caracteres y deben coincidir |

### Carrito de compras
Arreglo de productos en JS, listado dinámico y carrito persistido en `localStorage` con estas reglas: solo productos con stock, máximo 10 unidades por producto sin superar el stock, productos gratis limitados a 1 unidad, sin líneas duplicadas, total recalculado y compra solo con sesión iniciada.

### Roles
- **Administrador:** acceso total al panel.
- **Vendedor:** solo ve el listado y detalle de productos.
- **Cliente:** solo accede a la tienda.

### IE1.3.1 · Repositorio colaborativo
Ver [CONTRIBUTING.md](CONTRIBUTING.md): flujo de ramas, convención de commits y distribución de tareas del equipo.

## Equipo

| Integrante | Responsabilidad principal |
|---|---|
| Matías | Validaciones JavaScript y formularios |
| Integrante 2 | HTML semántico y hoja de estilos |
| Integrante 3 | Carrito y panel de administración |
