# Avance y Tareas del Proyecto

## 1. Completado
* **Base de Datos (MySQL - `consabor_db`):** Esquema relacional creado con tablas `plato`, `oferta`, `comentario`, `usuario`, `rol` y `usuario_rol`. Datos de prueba insertados, hashes BCrypt configurados para usuarios y usuario de aplicación (`admin_consabor`) con privilegios mínimos. Valores de `rol.nombre` actualizados a `ADMIN` y `STAFF` en MySQL. Respaldos y scripts organizados en `database/` y `src/main/resources/consabor_db_backup.sql`.
* **Backend (Spring Boot):** Arquitectura por capas implementada (`config`, `controller`, `dto`, `model`, `repository`, `service`) con `PasswordConfig.java`, `OfertaController` / `OfertaService` / `OfertaRepository` / `Oferta`, `UsuarioController` / `UsuarioService` / `RolRepository`, y actualizaciones en `ComentarioController` / `ComentarioService` / `ComentarioRepository`. Arranque de Spring Boot verificado tras corregir la firma genérica de `listarUsuarios()` en `UsuarioController` y registrar el bean `PasswordEncoder` (`BCryptPasswordEncoder`).
* **Backend - CRUD de Platillos (`/api/platos`):** Implementados `GET /api/platos`, `POST /api/platos`, `PUT /api/platos/{id}` y `DELETE /api/platos/{id}` en `PlatoController`, `PlatoService` y `PlatoRepository` (incluyendo protección para no sobrescribir `descripcion` con `null` al editar).
* **Frontend - Home (`index.html`) y Menú Completo (`menu.html`):** Conexión activa mediante `js/script-index.js` y `js/script-menu.js` con `/api/platos` y comentarios aprobados.
* **Frontend - Autenticación y Panel Administrativo (`admin-login.html` / `admin-panel.html`):**
  * Inicio de sesión mediante `js/script-login.js` con redirección por rol (`ADMIN` a `admin-panel.html` y `STAFF` a `staff-panel.html`) y limpieza de sesión por URL (`?switch=1`).
  * Interfaz y conexión a MySQL del panel administrativo (`admin-panel.html`, `css/admin-panel.css` y `js/script-panel.js`) implementadas para los módulos de **Platillos**, **Ofertas**, **Comentarios** y **Usuarios y Roles** (incluyendo validación de contraseña del administrador en sesión, cifrado BCrypt de contraseñas de usuario y opción de alternar visibilidad de contraseña con el botón "ojito").
* **Seguridad y Repositorio:** Sanitización de textos, credenciales protegidas en `.gitignore` y proyecto versionado en GitHub.

## 2. En Progreso
* **Panel Staff (`src/main/resources/static/staff-panel.html` + `src/main/resources/static/js/script-staff.js` + `src/main/resources/static/css/staff-panel.css`):** Interfaz y flujo operativo para el rol `STAFF` aún no implementados/conectados.
* **Vista de Pedido (`src/main/resources/static/pedido.html`):** Presente en la estructura de `static/`, pendiente de completar su flujo funcional.

## 3. Tareas Pendientes (Orden de Prioridad)
1. **Implementar y conectar el Panel Staff (`staff-panel.html` + `js/script-staff.js`):**
   * Definir la interfaz y funcionalidades operativas permitidas para usuarios con rol `STAFF` y conectarlas con el backend y MySQL.
2. **Implementar el Carrito de Compras (Frontend):**
   * Guardar platos en `localStorage` desde `js/script-menu.js` y conectar la vista `pedido.html` (Checkout).
3. **Mejoras Futuras / Roadmap:**
   * Backend real de pedidos (`pedido` y `pedido_detalle`) para recojo en local y delivery.
   * **Seguridad de rutas y autorización en backend:** Proteger el acceso directo por URL a `admin-panel.html` y `staff-panel.html` (verificación de sesión/rol y respaldo en servidor) junto con la autorización por rol (`ADMIN` / `STAFF`) en los endpoints del backend (complementando `sessionStorage` y evitando accesos directos sin autenticación).
   * Migración a DTOs en endpoints y contenedorización con Docker / Docker Compose.

## 4. Siguiente paso inmediato
Diseñar e implementar la interfaz y lógica del **Panel Staff** (`src/main/resources/static/staff-panel.html` y `src/main/resources/static/js/script-staff.js`) alineada con el rol `STAFF` y conectada a los endpoints correspondientes del backend.