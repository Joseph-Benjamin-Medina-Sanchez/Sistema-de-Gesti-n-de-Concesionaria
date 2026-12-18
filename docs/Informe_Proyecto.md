# Informe Técnico del Proyecto
## Desarrollo de una Aplicación Web Full Stack con API REST para la Gestión de Vehículos

---

### Portada sugerida (completar antes de exportar a PDF/Word)
- **Institución:** Universidad de las Fuerzas Armadas ESPE
- **Asignatura:** Programación Web
- **Nivel:** Cuarto Semestre
- **Tema:** Aplicación Web Full Stack con API REST — Sistema de Gestión de Vehículos
- **Integrantes:** Joseph Medina, Cesar Vargas, Sais Pastor
- **Docente:** _[Colocar nombre del docente]_
- **NRC:** _[Colocar NRC]_
- **Fecha:** Diciembre de 2026

---

## 1. Introducción

En el desarrollo web moderno, la arquitectura cliente-servidor desacoplada basada en servicios **API REST (Representational State Transfer)** permite separar la lógica de negocio y la persistencia de datos (Backend) de la presentación e interacción con el usuario (Frontend). Este enfoque facilita el mantenimiento, la escalabilidad y la posibilidad de consumir los mismos servicios desde navegadores web, aplicaciones móviles o herramientas de prueba como Postman.

El presente proyecto implementa una **aplicación web Full Stack** orientada a la **Gestión de Vehículos**, permitiendo administrar un inventario vehicular completo mediante las cuatro operaciones fundamentales **CRUD** (Crear, Consultar, Actualizar y Eliminar), con validaciones tanto en el cliente como en el servidor y persistencia real sobre una base de datos relacional **SQLite**.

---

## 2. Objetivos

### 2.1 Objetivo general
Diseñar y desarrollar una aplicación web Full Stack funcional que permita gestionar el registro de vehículos en una base de datos relacional mediante una API REST y una interfaz web interactiva.

### 2.2 Objetivos específicos
1. Modelar e implementar una base de datos relacional con una tabla de al menos seis campos, clave primaria y restricciones de integridad.
2. Desarrollar una API REST en Node.js y Express que exponga los endpoints `GET`, `POST`, `PUT` y `DELETE` con intercambio en formato JSON y códigos de estado HTTP apropiados (`200`, `201`, `400`, `404`, `409`).
3. Construir una interfaz web sencilla y responsiva con HTML5, CSS3 y JavaScript puro que consuma la API REST mediante peticiones HTTP (`fetch`).
4. Implementar validaciones de entrada tanto en el Frontend como en el Backend para garantizar la calidad e integridad de los datos.
5. Verificar el comportamiento de todos los endpoints, incluyendo casos exitosos y escenarios de error, mediante una colección automatizada en Postman.

---

## 3. Arquitectura y Tecnologías Utilizadas

El sistema sigue una arquitectura de tres capas:

```text
[ Navegador Web (Frontend) ]
   HTML5 + CSS3 + JavaScript (fetch API)
               │
               │ Peticiones HTTP / JSON (GET, POST, PUT, DELETE)
               ▼
[ Servidor Backend (API REST) ]
   Node.js v24 + Express.js + CORS + Validadores
               │
               │ Consultas SQL parametrizadas (node:sqlite)
               ▼
[ Base de Datos Relacional ]
   SQLite 3 (database/vehiculos.db)
```

### Stack tecnológico
- **Backend:** Node.js y Express.js, con middleware `cors` y manejo estructurado de errores en JSON.
- **Base de datos relacional:** SQLite 3 (archivo `database/vehiculos.db`), inicializada automáticamente desde el script `database/schema.sql`.
- **Frontend:** HTML5 semántico, CSS3 (diseño responsivo con CSS Grid y Flexbox) y JavaScript moderno (ES6+ con `async/await` y `fetch`).
- **Pruebas de API:** Postman (colección exportada en formato v2.1 con scripts de aserciones `pm.test`).

---

## 4. Diseño de la Base de Datos

La base de datos contiene la tabla relacional `vehiculos` con **9 campos**, superando el mínimo requerido de 6 campos e incorporando clave primaria autoincremental, unicidad en la placa y restricciones `CHECK`:

| Campo | Tipo | Restricciones | Propósito |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Clave primaria única |
| `placa` | `TEXT` | `NOT NULL UNIQUE` | Identificador de matrícula del vehículo |
| `marca` | `TEXT` | `NOT NULL` | Fabricante del vehículo |
| `modelo` | `TEXT` | `NOT NULL` | Línea o modelo específico |
| `anio` | `INTEGER` | `NOT NULL CHECK (anio BETWEEN 1950 AND 2030)` | Año de fabricación |
| `color` | `TEXT` | `NOT NULL` | Color exterior |
| `precio` | `REAL` | `NOT NULL CHECK (precio > 0)` | Valor comercial en USD |
| `estado` | `TEXT` | `NOT NULL CHECK (estado IN (...))` | Estado actual del vehículo |
| `fecha_registro` | `TEXT` | `NOT NULL DEFAULT (datetime('now','localtime'))` | Marca temporal de registro |

El script completo se encuentra en `database/schema.sql` e incluye 5 registros iniciales de prueba para facilitar la demostración inmediata del sistema.

---

## 5. Diseño e Implementación de la API REST

El servidor expone los recursos bajo la ruta base `/api/vehiculos`:

| Operación | Método HTTP | Endpoint | Código exitoso | Códigos de error |
| :--- | :--- | :--- | :--- | :--- |
| Listar todos (con filtros opcionales) | `GET` | `/api/vehiculos` | `200 OK` | `400 Bad Request` |
| Consultar por ID | `GET` | `/api/vehiculos/:id` | `200 OK` | `400`, `404 Not Found` |
| Registrar nuevo vehículo | `POST` | `/api/vehiculos` | `201 Created` | `400`, `409 Conflict` |
| Actualizar vehículo existente | `PUT` | `/api/vehiculos/:id` | `200 OK` | `400`, `404`, `409` |
| Eliminar vehículo | `DELETE` | `/api/vehiculos/:id` | `200 OK` | `400`, `404` |

### Seguridad y calidad del código en el Backend
- **Consultas parametrizadas (`?`):** Todas las sentencias SQL utilizan parámetros enlazados para prevenir ataques de inyección SQL.
- **Separación de responsabilidades:** El código se organiza en módulos diferenciados (`db`, `validators`, `controllers`, `routes`, `app`, `server`).
- **Manejo de JSON malformado y rutas inexistentes:** Cualquier petición con JSON inválido devuelve `400` en formato JSON y cualquier ruta `/api/*` desconocida devuelve `404`.

---

## 6. Validaciones en Frontend y Backend

Para ofrecer una buena experiencia de usuario sin comprometer la integridad del servidor, las validaciones se implementaron en ambas capas:

1. **Validación de formato de placa:** Expresión regular `/^[A-Z]{3}-\d{3,4}$/` (ej. `PBA-1234`), normalizada automáticamente a mayúsculas.
2. **Campos obligatorios y longitud:** `marca` (2–50 caracteres), `modelo` (1–60 caracteres) y `color` (2–30 caracteres).
3. **Rangos numéricos:** `anio` debe ser un entero entre `1950` y el año siguiente al actual; `precio` debe ser mayor a `0`.
4. **Dominio cerrado de estado:** Solo se aceptan `Disponible`, `Vendido` y `En mantenimiento`.
5. **Unicidad de placa:** El Backend verifica duplicados tanto al crear (`POST`) como al editar (`PUT`), retornando `409 Conflict` cuando corresponde.
6. **Validación de identificador:** Se valida que `:id` sea un entero positivo antes de consultar la base de datos.

---

## 7. Interfaz Web (Frontend)

La interfaz fue diseñada bajo principios de simplicidad y claridad visual:
- **Indicador de estado de la API** en la barra superior (`/api/health`).
- **Panel de resumen** con contadores dinámicos (Total, Disponibles, Vendidos y En mantenimiento).
- **Formulario unificado de Registro/Edición** con validación en tiempo real y mensajes específicos por campo.
- **Tabla dinámica de vehículos** con búsqueda en tiempo real (por placa, marca, modelo o color), filtro por estado, etiquetas de estado con color diferenciado y botones de acción (`Editar` y `Eliminar`).
- **Modal de confirmación** antes de ejecutar un `DELETE`, evitando borrados accidentales.

> **Sugerencia para el documento final:** Insertar aquí capturas de pantalla de:
> 1. Pantalla principal con el listado inicial de vehículos.
> 2. Formulario mostrando mensajes de validación en rojo.
> 3. Registro y actualización de un vehículo con notificación verde de confirmación.
> 4. Modal de eliminación de un vehículo.

---

## 8. Pruebas con Postman

Se elaboró la colección `postman/Gestion_Vehiculos_API.postman_collection.json` con **12 solicitudes organizadas en 2 carpetas**, cada una con pruebas automatizadas (`pm.test`):

### 8.1 Casos exitosos
1. `GET /api/health` → `200 OK`
2. `GET /api/vehiculos` → `200 OK` (devuelve lista JSON y total)
3. `POST /api/vehiculos` → `201 Created` (guarda automáticamente el `vehiculoId` creado)
4. `GET /api/vehiculos/{{vehiculoId}}` → `200 OK`
5. `PUT /api/vehiculos/{{vehiculoId}}` → `200 OK`
6. `DELETE /api/vehiculos/{{vehiculoId}}` → `200 OK`

### 8.2 Casos de error
7. `POST /api/vehiculos` con datos inválidos → `400 Bad Request`
8. `POST /api/vehiculos` con placa existente (`PBA-1024`) → `409 Conflict`
9. `GET /api/vehiculos/abc` (ID no numérico) → `400 Bad Request`
10. `GET /api/vehiculos/99999` (ID inexistente) → `404 Not Found`
11. `PUT /api/vehiculos/99999` (ID inexistente) → `404 Not Found`
12. `DELETE /api/vehiculos/99999` (ID inexistente) → `404 Not Found`

> **Sugerencia para el documento final:** Insertar capturas de Postman ejecutando un `POST` (201), un `GET` (200), un error `400` y el resumen del *Collection Runner* con las 12 pruebas aprobadas.

---

## 9. Conclusiones

- Se logró construir una aplicación web Full Stack completa y funcional que integra persistencia relacional en SQLite, una API REST bien estructurada en Node.js/Express y una interfaz web intuitiva en HTML5, CSS3 y JavaScript.
- El uso adecuado de los códigos de estado HTTP (`200`, `201`, `400`, `404`, `409`) y respuestas JSON consistentes simplifica tanto el consumo desde el Frontend como la depuración y validación en Postman.
- Implementar validaciones en ambas capas (cliente y servidor) mejora la experiencia del usuario al ofrecer retroalimentación inmediata y, al mismo tiempo, protege la base de datos frente a peticiones externas o manipuladas.

---

## 10. Referencias Bibliográficas

- Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based Software Architectures*. University of California, Irvine.
- MDN Web Docs. *Fetch API & HTTP Response Status Codes*. Mozilla Developer Network. https://developer.mozilla.org/
- Express.js Documentation. *Routing and Error Handling*. https://expressjs.com/
- Node.js Documentation. *SQLite Module (`node:sqlite`)*. https://nodejs.org/api/sqlite.html
- SQLite Documentation. *SQL Language Specification*. https://www.sqlite.org/lang.html
