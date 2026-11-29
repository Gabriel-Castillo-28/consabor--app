# Avance y Tareas del Proyecto

## 1. Completado
* **Base de Datos (MySQL - `consabor_db`):** Esquema relacional creado con tablas `plato`, `oferta`, `comentario`, `usuario`, `rol` y `usuario_rol`. Datos de prueba insertados, hashes BCrypt configurados para usuarios administradores (`ADMIN_PRINCIPAL`, `ADMIN_OPERATIVO`) y usuario de aplicación (`admin_consabor`) con privilegios mínimos. Respaldos y scripts organizados en `database/` y `src/main/resources/consabor_db_backup.sql`.
* **Backend (Spring Boot):** Arquitectura por capas implementada (`controller`, `dto`, `model`, `repository`, `service`) para autenticación (`AuthController`, `AuthService`), Platos y Comentarios. Endpoints públicos de consulta y creación de comentarios operativos.
* **Backend - CRUD de Platillos (`/api/platos`):** Implementados `GET /api/platos`, `POST /api/platos`, `PUT /api/platos/{id}` y `DELETE /api/platos/{id}` en `PlatoController`, `PlatoService` y `PlatoRepository` (incluyendo protección para no sobrescribir `descripcion` con `null` al editar).
* **Frontend - Home (`index.html`) y Menú Completo (`menu.html`):** Conexión activa mediante `js/script-index.js` y `js/script-menu.js` con `/api/platos` y comentarios aprobados.
* **Frontend - Autenticación y Panel Administrativo (`admin-login.html` / `admin-panel.html`):**
  * Inicio de sesión mediante `js/script-login.js` con redirección por rol y limpieza de sesión por URL (`?switch=1`).
  * Módulo de **Platillos** conectado a MySQL desde `js/script-panel.js`: listado real desde `/api/platos`, búsqueda, filtro por categoría (`entrada`, `fondo`, `postre`, `bebida`), creación (`POST`), edición completa incluyendo `descripcion` y `disponible` (`PUT`), y visualización numérica limpia del `id`.
* **Seguridad y Repositorio:** Sanitización de textos, credenciales protegidas en `.gitignore` y proyecto versionado en GitHub.

## 2. En Progreso
* **Panel Administrativo (`src/main/resources/static/admin-panel.html` + `src/main/resources/static/js/script-panel.js`):**
  * Módulo **Platillos**: listado, creación y edición verificados; `DELETE /api/platos/{id}` implementado en código `[Pendiente de probar]` (se priorizará el cambio de estado `Activo`/`Inactivo` sobre el borrado físico por restricciones `ON DELETE RESTRICT`).
  * Módulos **Ofertas**, **Comentarios** y **Usuarios y Roles**: maquetados en HTML y operando actualmente con datos de prueba en memoria en `js/script-panel.js` (pendientes de conectar a Spring Boot).
* **Vista de Pedido (`src/main/resources/static/pedido.html`) y Panel Staff (`src/main/resources/static/staff-panel.html` / `js/script-staff.js`):** Presentes en la estructura de `static/`, pendientes de completar su flujo funcional.

## 3. Tareas Pendientes (Orden de Prioridad)
1. **Conectar el resto de módulos del Panel Administrativo con MySQL (Spring Boot):**
  * **Ofertas (`oferta`):** Crear `Oferta`, `OfertaRepository`, `OfertaService` y `OfertaController` (`/api/ofertas`) para listar, crear, editar y cambiar estado (`activa`) vinculando el `plato_id` correspondiente.
  * **Comentarios (`comentario`):** Ampliar endpoints en backend (`/api/comentarios`) para listar reseñas pendientes y moderar su estado (`aprobado` / `rechazado`) desde el panel sin depender de MySQL Workbench.
  * **Usuarios y Roles (`usuario`, `rol`, `usuario_rol`):** Crear endpoints (`/api/usuarios`) para listar, crear (con hash BCrypt), editar rol/estado y probar borrado/desactivación.
2. **Implementar el Carrito de Compras (Frontend):**
  * Guardar platos en `localStorage` desde `js/script-menu.js` y conectar la vista `pedido.html` (Checkout).
3. **Mejoras Futuras / Roadmap:**
  * Backend real de pedidos (`pedido` y `pedido_detalle`) para recojo en local y delivery.
  * Autenticación y autorización en backend mediante Spring Security (complementando `sessionStorage`).
  * Migración a DTOs en endpoints y contenedorización con Docker / Docker Compose.

## 4. Siguiente paso inmediato
Seleccionar entre **Ofertas**, **Comentarios** o **Usuarios y Roles** para conectar el siguiente módulo de `src/main/resources/static/admin-panel.html` con MySQL. Si se inicia con **Usuarios y Roles** (donde es viable probar tanto el cambio de estado como la eliminación), corresponde implementar el repositorio, servicio y controlador `/api/usuarios` sobre `Usuario` y `Rol` respetando `usuario_rol` y el cifrado BCrypt de `password_hash`, y posteriormente sustituir los datos mock de `usuarios` en `src/main/resources/static/js/script-panel.js`.[cite: 1, 8, 11, 13, 14, 15, 16, 17]