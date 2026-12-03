# Guía de colaboración

## Flujo de trabajo (GitHub Flow)

1. `main` siempre contiene una versión que funciona.
2. Cada tarea se trabaja en su propia rama creada desde `main`:
   - `feature/<descripcion>` para funcionalidades nuevas (ej. `feature/validacion-registro`).
   - `fix/<descripcion>` para correcciones (ej. `fix/contador-carrito`).
   - `docs/<descripcion>` para documentación.
3. Se suben los cambios y se abre un *Pull Request* hacia `main`.
4. Otro integrante revisa el PR (comentarios o aprobación) antes de hacer *merge*.
5. Después del merge se borra la rama y cada uno actualiza su copia con `git pull`.

```bash
git checkout main
git pull
git checkout -b feature/validacion-contacto
# ... cambios ...
git add .
git commit -m "feat(contacto): valida nombre, correo y comentario en tiempo real"
git push -u origin feature/validacion-contacto
```

## Convención de commits

Formato: `tipo(alcance): descripción en presente y en minúsculas`

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de un error |
| `style` | Cambios de CSS o formato que no alteran la lógica |
| `refactor` | Reorganización de código sin cambiar el comportamiento |
| `docs` | Documentación |
| `chore` | Configuración y tareas de mantenimiento |

Ejemplos:

- `feat(registro): valida el dígito verificador del RUN`
- `fix(carrito): impide superar el stock disponible`
- `style(admin): agrega menú lateral responsivo`

Evitar mensajes como `update`, `cambios` o `asdf`: no dicen qué cambió.

## Distribución de tareas

| Tarea | Responsable | Rama |
|---|---|---|
| Estructura HTML semántica de la tienda | Integrante 2 | `feature/vistas-tienda` |
| Hoja de estilos y diseño responsivo | Integrante 2 | `feature/estilos` |
| Validaciones de login, registro y contacto | Matías | `feature/validaciones-tienda` |
| Validaciones de producto y usuario (admin) | Matías | `feature/validaciones-admin` |
| Carrito de compras con localStorage | Integrante 3 | `feature/carrito` |
| Panel de administración y roles | Integrante 3 | `feature/panel-admin` |
| README e informe | Todos | `docs/informe` |

> Ajusten los nombres de la tabla a los integrantes reales del equipo.
