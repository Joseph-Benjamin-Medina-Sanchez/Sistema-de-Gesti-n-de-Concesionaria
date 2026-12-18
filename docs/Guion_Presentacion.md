# Guion y Estructura de Presentación
## Aplicación Web Full Stack con API REST — Gestión de Vehículos

Duración sugerida: **8 a 10 minutos** (incluyendo demostración en vivo).

---

### Diapositiva 1: Portada
- **Título:** Aplicación Web Full Stack con API REST: Gestión de Vehículos
- **Subtítulo:** Proyecto Segundo Parcial — Programación Web
- **Datos:** Nombre del estudiante, Universidad de las Fuerzas Armadas ESPE, fecha.
- **Qué decir:** *"Buenas tardes, hoy presentaré el diseño e implementación de una aplicación web Full Stack para la gestión de vehículos, conectando un Frontend en HTML, CSS y JavaScript con una API REST en Node.js y una base de datos relacional SQLite."*

---

### Diapositiva 2: Problema y Objetivo
- **Contenido:**
  - Necesidad de centralizar el registro, consulta, actualización y baja de vehículos.
  - Objetivo: construir una solución Full Stack con CRUD completo, validaciones en cliente y servidor y pruebas automatizadas en Postman.
- **Qué decir:** *"Elegí la entidad Vehículos porque permite aplicar validaciones variadas: formato de placa único, rangos de años, valores monetarios positivos y estados controlados."*

---

### Diapositiva 3: Arquitectura del Sistema
- **Contenido:** Diagrama de 3 capas (Frontend → HTTP/JSON → Backend Express → SQLite).
- **Tecnologías:**
  - Frontend: HTML5, CSS3, JavaScript (`fetch`)
  - Backend: Node.js + Express + CORS
  - Base de datos: SQLite 3 (`database/schema.sql`)
  - Pruebas: Postman
- **Qué decir:** *"El Frontend se comunica exclusivamente mediante peticiones HTTP con respuestas JSON, manteniendo separada la interfaz de la lógica de negocio y la base de datos."*

---

### Diapositiva 4: Base de Datos Relacional
- **Contenido:** Esquema de la tabla `vehiculos` (9 campos):
  - `id` (PK), `placa` (UNIQUE), `marca`, `modelo`, `anio`, `color`, `precio`, `estado`, `fecha_registro`.
  - Mostrar un fragmento breve de `database/schema.sql`.
- **Qué decir:** *"La tabla cumple y supera el mínimo de seis campos, incluye clave primaria autoincremental, restricción UNIQUE en placa y validaciones CHECK directamente en SQL."*

---

### Diapositiva 5: Diseño de la API REST
- **Contenido:** Tabla de endpoints:
  - `GET /api/vehiculos` (200)
  - `GET /api/vehiculos/:id` (200 / 400 / 404)
  - `POST /api/vehiculos` (201 / 400 / 409)
  - `PUT /api/vehiculos/:id` (200 / 400 / 404 / 409)
  - `DELETE /api/vehiculos/:id` (200 / 400 / 404)
- **Qué decir:** *"Cada endpoint respeta la semántica REST y devuelve códigos de estado HTTP estándar, junto con respuestas JSON uniformes."*

---

### Diapositiva 6: Validaciones (Frontend y Backend)
- **Contenido:**
  - Validación de formato de placa (`AAA-1234`), campos obligatorios, año válido, precio mayor a cero y estado permitido.
  - Doble barrera: retroalimentación inmediata en el formulario + verificación estricta en el servidor contra peticiones externas.
- **Qué decir:** *"Aunque alguien envíe datos inválidos directamente desde Postman saltándose el navegador, el Backend valida todo y responde con HTTP 400 o 409."*

---

### Diapositiva 7: Interfaz Web (Frontend)
- **Contenido:** 1 o 2 capturas limpias de la interfaz (`http://localhost:3000`) destacando:
  - Tarjetas de resumen en tiempo real.
  - Formulario de creación/edición.
  - Tabla con búsqueda, filtro por estado y modal de confirmación.

---

### Diapositiva 8: Pruebas con Postman
- **Contenido:** Captura del *Collection Runner* con las 12 pruebas en verde:
  - 6 pruebas CRUD exitosas (`200`, `201`).
  - 6 pruebas de error (`400` datos inválidos, `400` ID no numérico, `404` no encontrado, `409` placa duplicada).

---

### Diapositiva 9: Demostración en Vivo (Checklist)
1. Abrir `http://localhost:3000` (mostrar los 5 vehículos cargados desde SQLite).
2. Intentar guardar el formulario vacío o con placa mal escrita → mostrar validaciones del Frontend.
3. Registrar un vehículo nuevo (ej. `PQR-2026`, Honda Civic) → verificar que aparece en la tabla y suben los contadores.
4. Editar ese vehículo cambiando precio y estado a `Vendido` → verificar actualización.
5. Filtrar por estado o buscar por placa.
6. Eliminar el vehículo creado confirmando en el modal.
7. Abrir Postman y ejecutar `GET /api/vehiculos`, un `POST` con error `400` y un `GET /api/vehiculos/99999` (`404`) o correr la colección completa.

---

### Diapositiva 10: Conclusiones y Cierre
- **Contenido:**
  - Integración completa Frontend + API REST + Base de datos relacional.
  - Código modular, mantenible y probado de extremo a extremo.
  - Espacio para preguntas.
