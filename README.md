# PixelZone · Frontend (React + Bootstrap)

[![Pruebas frontend](https://github.com/matiasantivil/et_fullstack_frontend/actions/workflows/pruebas.yml/badge.svg)](https://github.com/matiasantivil/et_fullstack_frontend/actions/workflows/pruebas.yml)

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

- **Tienda:** inicio con destacados, catálogo con búsqueda, filtro por categoría y disponibilidad y orden por nombre o precio, categorías, ofertas (precio tachado y % de descuento), detalle con productos relacionados, carrito persistente, checkout con opciones de entrega (despacho con costo o gratis desde $50.000, o retiro en tienda) y dirección (región/comuna desde la API), vistas de compra exitosa y compra fallida, historial "Mis compras" con cancelación de órdenes aún no enviadas, "Mi perfil" para editar datos y cambiar la contraseña, registro, login, nosotros, blog y contacto.
- **Panel (`/admin`):** dashboard con indicadores, mantenedor de productos y de usuarios, listado de órdenes con búsqueda y filtro por estado, detalle con cambio de estado (enviada, entregada o rechazada), y reportes (stock crítico y más vendidos).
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

Resultado actual: **150 pruebas, 0 fallas**. Cobertura: 97,37 % sentencias, 90,71 % ramas, 96,45 % funciones, 97,98 % líneas. El reporte HTML queda en `coverage/html/index.html` y el resumen en [`docs/pruebas/`](docs/pruebas).

## Flujo de trabajo en Git

- `main` tiene siempre la versión estable; cada cambio se hace en una rama propia (`feature/*`, `fix/*`, `test/*`, `docs/*`, `ci/*`) y se integra con merge mediante un pull request, solo cuando las pruebas de GitHub Actions pasan.
- Los mensajes de commit siguen el formato `tipo(alcance): descripción` (`feat`, `fix`, `test`, `docs`, `ci`, `refactor`).
- Las mejoras pendientes se registran como [issues](https://github.com/matiasantivil/et_fullstack_frontend/issues?q=is%3Aissue) y se cierran desde el [pull request](https://github.com/matiasantivil/et_fullstack_frontend/pulls?q=is%3Apr) que las resuelve.
- [GitHub Actions](https://github.com/matiasantivil/et_fullstack_frontend/actions) corre las pruebas Karma y la compilación en cada push a `main` y en cada pull request; el reporte de cobertura queda como artefacto.
- Proyecto individual: todos los commits son del autor. El archivo `.mailmap` agrupa las tres identidades de Git que se usaron (`git shortlog -sne`).

## Documentación

El índice de la entrega está en [`docs/README.md`](docs/README.md): lista los entregables en orden y, para cada ítem de la pauta (1.1 a 3.3), el código y las capturas que lo evidencian.

| N° | Documento |
| --- | --- |
| 1 | [ERS](docs/eft/01-ERS-PixelZone.docx) |
| 2 | [Manual de usuario](docs/eft/02-Manual-de-usuario-PixelZone.docx) |
| 3 | [Documento de cobertura del testing](docs/eft/03-Cobertura-del-testing-PixelZone.docx) |
| 4 | [Documentación de APIs](docs/eft/04-Documentacion-de-APIs-PixelZone.docx) |
| 5 | [Documento APIs e Integración](docs/eft/05-APIs-e-Integracion-PixelZone.docx) |
| 6 | [Verificación de cumplimiento](docs/eft/06-Verificacion-de-cumplimiento-PixelZone.docx) |

Backend: https://github.com/matiasantivil/et_fullstack_backend

## Autor

Matías — desarrollo fullstack (proyecto individual).
