# SportHub

Avance 5: backend Express con JWT integrado al monorepo.

### Proyecto Integrador — JavaScript Avanzado | Avances 1 a 5

Aplicación para administrar canchas deportivas y permitir que los estudiantes consulten el catálogo y registren solicitudes de reserva.

- **Dominio:** SportHub (aprobado por el docente)
- **Universidad:** Universidad Tecnológica del Perú (UTP)
- **Curso:** JavaScript Avanzado
- **Repositorio:** [campushub en GitHub](https://github.com/luispardavemaravi-sketch/campushub)

El proyecto conserva el dominio SportHub: catálogo de canchas deportivas y solicitudes de reserva. Las rutas del enunciado que usan laboratorios se adaptan a las canchas del dominio aprobado.

## 1. Integrantes

| Integrante | Responsabilidad |
|---|---|
| Luisangel Pardave | Arquitectura, `core-js`, API Mock, servicios Angular e integración |
| Alexander Vilcapoma | Formulario reactivo de creación y edición de canchas |
| Italo Quispe | Lista, filtros, detalle y eliminación de canchas; navegación |
| Mariana Ramos | Reservas, pipe de estado y directiva de mantenimiento |

## 2. Tecnologías

- JavaScript ES Modules y Node.js.
- TypeScript y Angular 22 para el panel administrativo.
- React 18, Vite 6, React Router 6, Hooks, Axios y Alova para el portal del estudiante.
- Vue 3 y Vite para el kiosko de disponibilidad.
- Next.js 15 con App Router para el portal público renderizado en el servidor (SSR).
- Bootstrap 5 y RxJS.
- Express y JWT para el API del Avance 5; JSON Server queda disponible para los avances anteriores.
- Node Test Runner (`node:test`) para `core-js`.

## 3. Estructura del repositorio

```text
campushub/
├── core-js/                 # Validadores, modelos, estadísticas y pruebas
├── api-mock/                # API JSON Server de los avances anteriores y colección Postman
├── api-express/             # API Express con JWT y persistencia JSON (Avance 5)
├── angular-admin/           # Panel administrativo Angular (Avances 1 y 3)
├── react-estudiante/        # Portal React del estudiante (Avances 2 y 3)
├── vue-kiosko/              # Kiosko de disponibilidad (Avance 4)
└── next-publico/            # Portal público SSR (Avance 4)
```

## 4. Funcionalidades del Avance 1

### `core-js`

Incluye las clases `Usuario`, `Cancha` y `Reserva`; validadores de correo, código, fecha, hora, cancha y reserva; estadísticas con `reduce`, `Map`, `Set`, `sort` y spread; y un generador de códigos con closure. Sus pruebas se ejecutan con `node:test`.

### `api-mock`

En los avances anteriores, JSON Server expone el contrato REST de SportHub en el puerto `3000`. La base de demostración contiene 10 usuarios (4 administradores y 6 estudiantes), 11 canchas y 30 reservas con códigos consecutivos. Para el Avance 5 se usa `api-express` con las mismas entidades y autenticación JWT.

### `angular-admin`

El panel permite listar, filtrar, ver, crear, editar y eliminar canchas. También permite consultar reservas, aprobarlas o rechazarlas y cancelar una reserva. Incluye formularios reactivos, validaciones, navegación, pipe de estado y resaltado de canchas en mantenimiento.

Rutas principales:

| Ruta | Vista |
|---|---|
| `/login` | Inicio de sesión del administrador |
| `/canchas` | Listado y filtros |
| `/canchas/nuevo` | Crear cancha |
| `/canchas/:id` | Detalle |
| `/canchas/:id/editar` | Editar cancha |
| `/reservas` | Gestión de reservas |

## 5. Funcionalidades del Avance 2

`react-estudiante` es una SPA React con Bootstrap y `react-router-dom`. El Avance 3 conectó sus vistas al API simulado; en el Avance 5 usa el API Express.

- Catálogo filtrable por texto y complejo, detalle de cancha y página 404.
- Inicio de sesión de estudiantes con JWT; las rutas personales están protegidas.
- Hooks: `useState` para filtros y reservas; `useEffect` para títulos y cuenta regresiva con limpieza; `useContext` para autenticación y tema; `useRef` para enfocar y restablecer el primer campo.
- Formulario controlado que reutiliza `core-js` para validar datos y bloquear cruces de horarios.
- Fetch con `async/await` y comprobación de `response.ok` para cargar el catálogo y el detalle.
- Instancia Axios con `baseURL` e interceptor de respuestas para el inicio de sesión y las operaciones de reservas.
- Alova para cargar el resumen de reservas por estado con caché y actualización manual.
- Hook `useReservas(usuarioId)` para concentrar la carga, los errores, la creación, la cancelación y la actualización de reservas.
- Inicio de sesión mediante `POST /auth/login`; la sesión con token se guarda en `AuthContext` y `localStorage`.
- El enlace `Portal publico` de la barra del estudiante abre el portal SSR Next.js en el puerto 3001.
- En Angular se puede aprobar o rechazar una solicitud pendiente. React ofrece **Actualizar estados** para volver a consultar el resultado.

Rutas React:

| Ruta | Vista |
|---|---|
| `/` | Inicio |
| `/catalogo` | Catálogo de canchas |
| `/catalogo/:id` | Detalle de cancha |
| `/login` | Inicio de sesión del estudiante |
| `/mis-reservas` | Reservas del estudiante (protegida) |
| `/nueva-reserva` | Formulario de reserva (protegida) |
| `*` | Página 404 |

El API Express debe estar activo para usar las vistas conectadas de React. Las solicitudes se comparten con Angular mediante JWT.

### Comparación de librerías HTTP (Avance 3)

| Librería | Uso en este proyecto |
|---|---|
| Fetch | Catálogo y detalle. Es nativo del navegador; el código verifica `response.ok` y procesa la respuesta con `async/await`. |
| Axios | Inicio de sesión y operaciones de reservas. La instancia centraliza la URL base, adjunta el JWT y convierte errores HTTP en mensajes para la interfaz. |
| Alova | Resumen de reservas. `useRequest` administra la consulta y su estado, adjunta el JWT, y ofrece caché y actualización manual. |

## 6. Funcionalidades del Avance 4

### `vue-kiosko`

Kiosko de disponibilidad construido con Vue 3 y Vite. Consulta canchas y reservas desde el mismo API que consumen Angular y React.

- Matriz cancha por franja de 07:00 a 22:00; muestra estados libre, pendiente, ocupada y mantenimiento.
- La matriz construye los cruces de horario con el modelo `Reserva.seCruzaCon()` de `core-js`.
- Selector de fecha (hoy por defecto) y filtro por complejo con `v-model`; permite consultar reservas futuras.
- Componentes `GrillaDisponibilidad` y `CeldaHorario` comunicados mediante props y eventos.
- Actualizacion automatica cada 30 segundos, boton `Actualizar ahora` e indicador de ultima consulta; el intervalo se limpia al desmontar la aplicacion.
- Al seleccionar una celda se muestra su horario y, si existe, el código y estado de la reserva.

### `next-publico`

Portal público creado con Next.js App Router. Las páginas de catálogo, detalle y consulta realizan sus solicitudes al API desde el servidor con `cache: 'no-store'`.

| Ruta | Contenido |
|---|---|
| `/` | Inicio y formulario de consulta por código. |
| `/canchas` | Catálogo público generado en el servidor. |
| `/canchas/[id]` | Detalle y reservas aprobadas de la semana. |
| `/reserva/[codigo]` | Consulta SSR del estado de una reserva; responde con página 404 si el código no existe. |
| `/reserva?codigo=RES-0001` | Formulario público que consulta una reserva por su código. |
| Ruta inexistente | Página 404. |

Las páginas declaran metadatos `title` y `description`. El modelo del proyecto usa canchas, por eso la ruta equivalente a `/laboratorios` del enunciado es `/canchas`.
La portada de Next incluye el botón `Ver kiosko en vivo` hacia `http://localhost:5174`; el panel de React muestra `Portal público` hacia `http://localhost:3001` cuando el estudiante inicia sesión.

### Comparativa de frameworks según la experiencia del grupo

| Framework | Curva de aprendizaje en SportHub | Manejo del estado | Enrutamiento | Renderizado usado en el proyecto |
|---|---|---|---|---|
| Angular | Al inicio requiere más configuración y TypeScript; después su estructura ayuda a ordenar el panel. | Servicios, RxJS, formularios reactivos y estado de sesión. | Angular Router con rutas protegidas por guard. | Panel administrativo; las vistas consumen el API desde el cliente. |
| React | Los componentes y hooks fueron rápidos de probar, aunque hay que cuidar los efectos y la sesión. | Hooks, Context y hooks propios para reservas. | React Router para catalogo, login y rutas protegidas. | SPA del estudiante renderizada en el navegador. |
| Vue | La Composition API y las plantillas hicieron directa la grilla; props y emit separan sus componentes. | `ref` y `computed` para fecha, filtros y datos del kiosko. | El kiosko es una vista unica y no necesita router. | Interfaz client-side que consulta disponibilidad y se actualiza cada 30 segundos. |
| Next.js | El App Router requiere distinguir componentes y solicitudes del servidor. | Datos obtenidos con `fetch` y `cache: 'no-store'` en componentes de servidor. | App Router con rutas definidas por carpetas, parametros y pagina 404. | SSR del catalogo, detalle y consulta de reserva; el HTML llega con datos del API. |

## 7. Instalación

Requisitos: Node.js LTS, npm, Git y un navegador actualizado.

Instala las dependencias de cada módulo desde la raíz del repositorio. Para la integración del Avance 5, instala `api-express` y los cuatro frontends; `api-mock` solo es necesario para volver a ejecutar los avances previos:

```bash
cd core-js
npm install
cd ../api-mock
npm install
cd ../api-express
npm ci
cd ../angular-admin
npm install
npm run sync-core
cd ../react-estudiante
npm ci
cd ../vue-kiosko
npm ci
cd ../next-publico
npm ci
```

## 8. Ejecución

### API Express (Avance 5)

En una terminal, desde `api-express`:

```bash
npm run dev
```

El API queda disponible en `http://localhost:3000` y lo consumen Angular, React, Vue y Next.js. Configura `JWT_SECRETO` antes de iniciarlo; el ejemplo y los permisos están documentados en la sección Avance 5. Al crear una reserva sin código, el servidor genera el siguiente código `RES-0001` y `creadoEn`; también rechaza con HTTP `409` los cruces de horario en una misma cancha. `DELETE /reservas/:id` conserva la reserva y cambia su estado a cancelada. Para ejecutar los avances previos, inicia JSON Server desde `api-mock` en lugar de Express.

### Panel Angular

En otra terminal, desde `angular-admin`:

```bash
npm start
```

Angular queda disponible en `http://localhost:4200` (o en el puerto alternativo que indique la CLI).

### Portal React

En otra terminal, desde `react-estudiante`:

```bash
npm run dev
```

Vite inicia el portal en `http://localhost:5173`. Inicia el API Express antes de consultar catálogo, reservas o iniciar sesión.

### Kiosko Vue

```bash
cd vue-kiosko
npm run dev
```

Vite inicia el kiosko en `http://localhost:5174`.

### Portal público Next.js

```bash
cd next-publico
npm run dev
```

Next.js inicia el portal en `http://localhost:3001`. Debe estar activo el API en el puerto `3000`.
Desde la portada, `Ver kiosko en vivo` abre Vue en el puerto 5174. En el panel React, `Portal público` abre Next.js en el puerto 3001.

Para compilar un frontend, ejecuta `npm run build` desde la carpeta de su módulo.

## 9. Credenciales de demostración

- Administrador Angular: `u24254899@utp.edu.pe` / `admin123`.
- Estudiante React: `U20231234` o `luis@utp.edu.pe` / `cliente123`.

## 10. Contrato del API simulado (Avance 1)

| Método | Endpoint | Uso |
|---|---|---|
| GET | `/canchas?q=&complejo=` | Listar y filtrar canchas |
| GET | `/canchas/:id` | Ver detalle |
| POST | `/canchas` | Crear cancha |
| PUT | `/canchas/:id` | Actualizar cancha |
| DELETE | `/canchas/:id` | Eliminar cancha |
| GET | `/reservas` | Listar reservas |
| GET | `/reservas?usuarioId=5` | Filtrar reservas por usuario |
| POST | `/reservas` | Registrar reserva |
| PATCH | `/reservas/:id` | Aprobar, rechazar o cancelar sin borrar el registro |
| DELETE | `/reservas/:id` | Cancelar una reserva conservando el registro |
| GET | `/usuarios?correo=` | Buscar usuario en el API simulado |
| GET | `/usuarios?codigo=` | Buscar estudiante por código en el API simulado |

La colección de pruebas está en `api-mock/postman/sporthub-avance-1.postman_collection.json`.

## 11. Validación y compilación

Desde `core-js`, ejecuta las pruebas del núcleo:

```bash
npm test
```

Sincroniza el núcleo y compila Angular:

```bash
cd angular-admin
npm run sync-core
npm run build
```

Compila React:

```bash
cd react-estudiante
npm run build
```

Compila Vue y Next.js desde la carpeta de cada módulo:

```bash
cd vue-kiosko
npm run build
cd ../next-publico
npm run build
```

Los detalles de ejecución del portal también están en [`react-estudiante/README.md`](react-estudiante/README.md).

## Avance 5: API Express con JWT

El backend `api-express` reemplaza a JSON Server en el puerto 3000. Conserva el contrato del proyecto SportHub y persiste canchas, usuarios y reservas en `api-express/db.json` mediante `fs/promises`. Las contraseñas de esta copia se guardan como hashes bcrypt; `api-mock` se mantiene para ejecutar los avances anteriores.

### Estructura

```text
api-express/
|-- db.json
|-- src/
|   |-- app.js
|   |-- index.js
|   |-- controllers/
|   |-- data/
|   |-- middlewares/
|   `-- routes/
|-- scripts/
`-- test/
```

### Instalación y configuración

```bash
cd api-express
npm ci
```

Configura `JWT_SECRETO` con una clave larga y privada antes de iniciar el servidor. En PowerShell:

```powershell
$env:JWT_SECRETO = "usa-una-clave-aleatoria-larga"
npm run dev
```

El servidor usa `PORT=3000` por defecto. `api-express/.env.example` documenta las variables y no contiene secretos reales. No inicies `api-mock` y `api-express` al mismo tiempo porque ambos usan el puerto 3000.

### Endpoints y permisos

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/login` | Público; compara bcrypt y devuelve `{ token, usuario }` |
| GET | `/canchas`, `/canchas/:id` | Público |
| POST, PUT, DELETE | `/canchas` y `/canchas/:id` | Administrador con Bearer JWT |
| GET | `/reservas` | Requiere token; estudiante consulta sus reservas y administrador puede consultarlas todas o filtrar por usuario |
| GET | `/reservas/:id` | Requiere token; estudiante consulta su reserva y administrador puede consultar cualquiera |
| GET | `/reservas/publicas` | Público; devuelve solo horarios y estados sin datos personales; acepta `canchaId` o `codigo` |
| POST | `/reservas` | Estudiante con Bearer JWT |
| PATCH | `/reservas/:id` | Administrador con Bearer JWT; aprobar, rechazar o cancelar |
| DELETE | `/reservas/:id` | Propietario de la reserva o administrador con Bearer JWT |
| GET | `/usuarios?correo=&codigo=` | Requiere token; administrador puede filtrar/listar usuarios y cada usuario solo ve su propio registro |
| GET | `/usuarios/:id` | Requiere token; el usuario consulta su perfil y administrador puede consultar perfiles |
| GET | `/estadisticas` | Administrador con Bearer JWT |
| GET | `/health` | Público; estado del servicio |

Las validaciones compartidas se ejecutan con `core-js`. Datos inválidos responden 400, falta de token 401, falta de permisos 403, recurso inexistente 404 y cruce de horario o conflicto de negocio 409. `GET /reservas` requiere token; Vue y Next consultan `GET /reservas/publicas`, que solo expone horarios o el estado por código y no muestra datos del usuario.

Las cuentas de demostración existentes conservan sus claves: estudiante `U20231234` / `cliente123` y administrador `u24254899@utp.edu.pe` / `admin123`. La respuesta del login omite la contraseña y el JWT vence en dos horas.

### Pruebas

```bash
cd api-express
npm test
```

Las pruebas usan una base temporal y no modifican `api-express/db.json`. Para la demo integrada, inicia Express en 3000 y luego los frontends Angular (4200), React (5173), Vue (5174) y Next.js (3001) con los comandos descritos en este README. Angular y React adjuntan su JWT a las operaciones privadas y limpian la sesión vencida al recibir 401; Vue y Next.js consultan el catálogo y la información pública de reservas.

## 12. Uso de herramientas de IA

Se utilizaron herramientas de asistencia para proponer y revisar código y apoyar la depuración. El equipo es responsable de comprender, validar y explicar el código presentado.
