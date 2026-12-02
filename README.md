# SportHub

### Proyecto Integrador — JavaScript Avanzado | Avances 1 a 4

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
- JSON Server 0.17.4 para el API simulado.
- Node Test Runner (`node:test`) para `core-js`.

## 3. Estructura del repositorio

```text
campushub/
├── core-js/                 # Validadores, modelos, estadísticas y pruebas
├── api-mock/                # API JSON Server y colección Postman
├── angular-admin/           # Panel administrativo Angular (Avances 1 y 3)
├── react-estudiante/        # Portal React del estudiante (Avances 2 y 3)
├── vue-kiosko/              # Kiosko de disponibilidad (Avance 4)
└── next-publico/            # Portal público SSR (Avance 4)
```

## 4. Funcionalidades del Avance 1

### `core-js`

Incluye las clases `Usuario`, `Cancha` y `Reserva`; validadores de correo, código, fecha, hora, cancha y reserva; estadísticas con `reduce`, `Map`, `Set`, `sort` y spread; y un generador de códigos con closure. Sus pruebas se ejecutan con `node:test`.

### `api-mock`

JSON Server expone el contrato REST de SportHub en el puerto `3000`. La base de demostración contiene 10 usuarios (4 administradores y 6 estudiantes), 11 canchas y 30 reservas con códigos consecutivos.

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

`react-estudiante` es una SPA React con Bootstrap y `react-router-dom`. En el Avance 3 consulta el API simulado en lugar de usar datos locales para las vistas conectadas.

- Catálogo filtrable por texto y complejo, detalle de cancha y página 404.
- Inicio de sesión simulado para estudiantes; las rutas personales están protegidas.
- Hooks: `useState` para filtros y reservas; `useEffect` para títulos y cuenta regresiva con limpieza; `useContext` para autenticación y tema; `useRef` para enfocar y restablecer el primer campo.
- Formulario controlado que reutiliza `core-js` para validar datos y bloquear cruces de horarios.
- Fetch con `async/await` y comprobación de `response.ok` para cargar el catálogo y el detalle.
- Instancia Axios con `baseURL` e interceptor de respuestas para el inicio de sesión y las operaciones de reservas.
- Alova para cargar el resumen de reservas por estado con caché y actualización manual.
- Hook `useReservas(usuarioId)` para concentrar la carga, los errores, la creación, la cancelación y la actualización de reservas.
- Inicio de sesión simulado mediante `GET /usuarios`; la sesión se guarda en `AuthContext` y `localStorage`.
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

El API debe estar activo para usar las vistas conectadas de React. Las solicitudes se comparten con Angular a través de JSON Server.

### Comparación de librerías HTTP (Avance 3)

| Librería | Uso en este proyecto |
|---|---|
| Fetch | Catálogo y detalle. Es nativo del navegador; el código verifica `response.ok` y procesa la respuesta con `async/await`. |
| Axios | Inicio de sesión y operaciones de reservas. La instancia centraliza la URL base y el interceptor convierte errores HTTP en mensajes para la interfaz. |
| Alova | Resumen de reservas. `useRequest` administra la consulta y su estado, con caché y actualización manual. |

## 6. Funcionalidades del Avance 4

### `vue-kiosko`

Kiosko de disponibilidad construido con Vue 3 y Vite. Consulta canchas y reservas desde el mismo API que consumen Angular y React.

- Grilla de canchas por horas, de 07:00 a 22:00, con estados libre, pendiente y aprobada.
- Construcción de los cruces de horario con el modelo `Reserva.seCruzaCon()` de `core-js`.
- Filtro por complejo con `v-model`.
- Componentes `GrillaDisponibilidad` y `CeldaHorario` comunicados mediante props y eventos.
- Actualización automática cada 30 segundos; el intervalo se limpia al desmontar la aplicación.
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

## 7. Instalación

Requisitos: Node.js LTS, npm, Git y un navegador actualizado.

Instala las dependencias de cada módulo desde la raíz del repositorio:

```bash
cd core-js
npm install
cd ../api-mock
npm install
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

### API simulado

En una terminal, desde `api-mock`:

```bash
npm run api
```

El API queda disponible en `http://localhost:3000` y lo consumen Angular, React, Vue y Next.js. Al crear una reserva sin código, el servidor genera el siguiente código `RES-0001` y `creadoEn`; también rechaza con HTTP `409` los cruces de horario en una misma cancha. `DELETE /reservas/:id` conserva la reserva y cambia su estado a cancelada.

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

Vite inicia el portal en `http://localhost:5173`. Inicia JSON Server antes de consultar catálogo, reservas o iniciar sesión.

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

Para compilar un frontend, ejecuta `npm run build` desde la carpeta de su módulo.

## 9. Credenciales de demostración

- Administrador Angular: `u24254899@utp.edu.pe` / `admin123`.
- Estudiante React: `U20231234` o `luis@utp.edu.pe` / `cliente123`.

## 10. Contrato del API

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
| GET | `/usuarios?correo=` | Buscar usuario para login simulado |
| GET | `/usuarios?codigo=` | Buscar estudiante por código para login simulado |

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

## 12. Uso de herramientas de IA

Se utilizaron herramientas de asistencia para proponer y revisar código y apoyar la depuración. El equipo es responsable de comprender, validar y explicar el código presentado.
