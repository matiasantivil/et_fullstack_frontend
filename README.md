# PixelZone · Frontend (React + Bootstrap)

Tienda online de videojuegos digitales. Proyecto individual de **Matías** para DSY1104 Desarrollo Fullstack II (EFT).

Esta versión es la migración a **React 18 + Bootstrap 5** de la versión HTML/CSS/JS original, que se conserva en la carpeta [`version-html/`](version-html) y en la rama `version-html-original`. Los datos ya no se leen de arreglos locales: se consumen desde la **API REST** del backend Spring Boot ([repositorio backend](https://github.com/matiasantivil/et_fullstack_backend)).

## Requisitos

- Node.js 18 o superior
- Backend PixelZone corriendo en `http://localhost:8080` (ver su README)

## Cómo ejecutar

```bash
npm install
cp .env.example .env      # opcional: cambia VITE_API_URL si la API está en otra URL
npm run dev               # http://localhost:5173
```

`npm run build` genera la versión de producción en `dist/`.

## Usuarios de prueba (creados por el backend al iniciar)

| Rol | Correo | Contraseña |
|-----|--------|-----------|
| Administrador | admin@duoc.cl | admin123 |
| Vendedor | vendedor@duoc.cl | vende123 |
| Cliente | cliente@gmail.com | cliente1 |

## Funcionalidades

- **Tienda:** inicio con destacados, catálogo con búsqueda y filtro por categoría, categorías, ofertas (precio tachado y % de descuento), detalle con productos relacionados, carrito persistente, checkout con dirección (región/comuna desde la API), vistas de compra exitosa y compra fallida, historial "Mis compras", registro, login, nosotros, blog y contacto.
- **Panel (`/admin`):** dashboard con indicadores, mantenedor de productos y de usuarios, listado y detalle de órdenes con cambio de estado, y reportes (stock crítico y más vendidos).
- **Roles:** el administrador accede a todo; el vendedor solo ve productos (sin editar), órdenes y reportes; el cliente no entra al panel. Las rutas se protegen con `RutaProtegida`.
- **Sesión:** JWT (access token 15 min + refresh token 7 días) guardados en `localStorage`. La sesión sobrevive a la recarga y el cliente HTTP renueva el access token automáticamente cuando la API responde 401.
- **Validaciones:** las mismas reglas de la versión HTML (RUN con dígito verificador, dominios de correo con sugerencia, contraseñas, precios, stock, etc.), con mensajes de Bootstrap bajo cada campo. El backend vuelve a validar todo.

## Estructura

```
src/
├── components/   Componentes reutilizables (Encabezado, TarjetaProducto, Campo, RutaProtegida…)
├── context/      AuthContext (sesión) y CarritoContext (carrito)
├── pages/        Vistas de la tienda y pages/admin para el panel
├── services/     api.js (axios + JWT + renovación) y sesion.js
├── utils/        Validaciones, reglas del carrito, formato y formularios (funciones puras)
└── data/         Artículos del blog
```

## Pruebas unitarias (Jasmine + Karma)

```bash
npm test
```

Karma ejecuta las pruebas `*.spec.js(x)` en Chrome headless (si no hay Chrome, usa el de Playwright o define `CHROME_BIN`). Se prueban renderizado, renderizado condicional, props, estado y eventos con `@testing-library/react`, y los servicios se simulan con `spyOn` de Jasmine.

Resultado actual: **103 pruebas, 0 fallas**. Cobertura: 95,4 % sentencias, 92,3 % ramas, 93,2 % funciones, 96,2 % líneas. El reporte HTML queda en `coverage/html/index.html` y el resumen en [`docs/pruebas/`](docs/pruebas).

## Documentación

En [`docs/`](docs) están el informe de los ítems 1.1–1.3, las capturas y la documentación de la EFT (ERS, manual de usuario, cobertura de pruebas, APIs e integración).

## Autor

Matías — desarrollo fullstack (proyecto individual).
