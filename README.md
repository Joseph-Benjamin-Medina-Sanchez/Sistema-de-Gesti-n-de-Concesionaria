# Aplicación Web Full Stack con API REST — Gestión de Vehículos (Docker + PostgreSQL)

Aplicación web Full Stack desplegada en **3 contenedores independientes con Docker Compose**:

1. **`frontend` (`nginx:1.27-alpine`)**: Interfaz web en HTML5, CSS3 y JavaScript (`http://localhost:8080`).
2. **`backend` (`node:22-alpine`)**: API REST en Node.js + Express con **CORS configurado** (`http://localhost:3000`).
3. **`db` (`postgres:16-alpine`)**: Servicio de base de datos relacional **PostgreSQL 16** con **volumen persistente** (`vehiculos_pgdata`).

---

## Estructura del proyecto

```text
Aplicación Web Full Stack con API REST/
├── docker-compose.yml                                 # Orquestación: 3 servicios, 2 redes y volumen persistente
├── .env.example                                       # Variables de entorno de ejemplo (BD, puertos y CORS)
├── iniciar.bat                                        # Arranque rápido en Windows (levanta Docker y abre la web)
├── package.json                                       # Atajos npm para Docker Compose
├── README.md                                          # Guía de uso y arquitectura
├── database/
│   └── schema.sql                                     # Script SQL PostgreSQL (tabla vehiculos + 5 registros seed)
├── backend/
│   ├── Dockerfile                                     # Imagen Node.js para la API REST
│   ├── package.json                                   # Dependencias: express, cors, pg
│   └── src/
│       ├── server.js                                  # Inicio del servidor esperando conexión con PostgreSQL
│       ├── app.js                                     # Express + política CORS explícita + manejo de errores
│       ├── db/database.js                             # Pool de conexión PostgreSQL con reintentos
│       ├── validators/vehiculoValidator.js            # Validaciones de datos en servidor
│       ├── controllers/vehiculoController.js          # Controladores CRUD (SQL parametrizado $1, $2...)
│       └── routes/vehiculoRoutes.js                   # Rutas /api/vehiculos
├── frontend/
│   ├── Dockerfile                                     # Imagen Nginx para servir el Frontend
│   ├── index.html                                     # Interfaz web en HTML5
│   ├── css/styles.css                                 # Estilos responsivos en CSS3
│   └── js/app.js                                      # Consumo de la API REST con fetch() (CORS)
├── postman/
│   └── Gestion_Vehiculos_API.postman_collection.json  # Colección con 12 pruebas (éxito y error)
└── docs/
    ├── Informe_Proyecto_Gestion_Vehiculos.docx        # Informe en Word
    ├── Informe_Proyecto.md                            # Borrador del informe
    ├── Guion_Presentacion.md                          # Guion para exposición
    └── Diagrama_Flujo_Sistema.jpg                     # Diagrama visual del sistema
```

---

## Arquitectura de redes, CORS y persistencia

- **Redes Docker (`networks`):**
  - `frontend-net`: conecta `frontend` y `backend`.
  - `backend-net`: conecta exclusivamente `backend` y `db` (aislando el contenedor de base de datos del contenedor frontend).
- **Política CORS (`backend/src/app.js`):**
  - Permite explícitamente los orígenes configurados en `CORS_ORIGIN` (`http://localhost:8080`, `http://127.0.0.1:8080`), los métodos `GET, POST, PUT, DELETE, OPTIONS` y cabecera `Content-Type`.
  - También permite clientes sin cabecera `Origin` (como Postman) y rechaza orígenes no autorizados con HTTP `403`.
- **Persistencia de datos (`volumes`):**
  - PostgreSQL guarda sus archivos en el volumen nombrado `vehiculos_pgdata` (`/var/lib/postgresql/data`).
  - Los datos **se conservan** aunque se reinicie la computadora, se apaguen los contenedores (`docker compose down`) o se reconstruyan desde cero (`docker compose up -d --build`).
  - Si deseas reiniciar la base de datos a los 5 registros iniciales desde cero, ejecuta `docker compose down -v` y luego `docker compose up -d --build`.

---

## Cómo ejecutar el proyecto

### Requisito único
- Tener **Docker Desktop** instalado y en ejecución.

### Opción 1: Doble clic (Windows)
1. Abre **Docker Desktop** y espera a que el motor esté activo.
2. Haz doble clic en **`iniciar.bat`**.
3. Se construirán e iniciarán los 3 contenedores y se abrirá **`http://localhost:8080`**.

### Opción 2: Desde la terminal
```powershell
# Construir e iniciar los 3 contenedores (db, backend, frontend)
docker compose up -d --build

# Ver estado de los contenedores
docker compose ps

# Ver logs en tiempo real
docker compose logs -f

# Detener contenedores (MANTENIENDO los datos guardados en el volumen)
docker compose down
```

### Accesos una vez encendido
- **Frontend (Interfaz Web):** `http://localhost:8080`
- **Backend (API REST):** `http://localhost:3000/api/vehiculos`
- **Salud API + BD:** `http://localhost:3000/api/health`
- **PostgreSQL:** `localhost:5432` (usuario `vehiculos_user`, clave `vehiculos_pass`, BD `vehiculos_db`)

---

## Endpoints de la API REST

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica estado del servidor y conexión a PostgreSQL | `200`, `503` |
| `GET` | `/api/vehiculos` | Lista todos los vehículos (`?buscar=` y `?estado=`) | `200`, `400` |
| `GET` | `/api/vehiculos/:id` | Consulta un vehículo por su `id` | `200`, `400`, `404` |
| `POST` | `/api/vehiculos` | Registra un nuevo vehículo | `201`, `400`, `409` |
| `PUT` | `/api/vehiculos/:id` | Actualiza un vehículo existente | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/vehiculos/:id` | Elimina un vehículo existente | `200`, `400`, `404` |

---

## Pruebas con Postman

1. Con los contenedores encendidos, abre **Postman** → **Import**.
2. Importa `postman/Gestion_Vehiculos_API.postman_collection.json`.
3. Ejecuta las peticiones o usa **Run collection** para validar los **12 casos de prueba** (6 exitosos y 6 de error `400`, `404`, `409`).
