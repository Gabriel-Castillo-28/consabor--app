# Arquitectura del Sistema: "Con Sabor a Arequipa"

## 1. Propósito General
El sistema es una plataforma web interactiva y adaptable diseñada para la gestión integral y digitalización del restaurante "Con Sabor a Arequipa". Para los comensales, ofrece un menú dinámico, visualización de ofertas vigentes, reseñas aprobadas, envío de comentarios sujetos a moderación previa y un flujo de pedidos mediante carrito de compras con opciones de recojo en local o envío a domicilio. Para la operación del negocio, contempla un panel administrativo multiusuario con control de roles y permisos jerárquicos (reservando acciones críticas a un administrador principal), capacidad de adaptación visual y promocional ante campañas o fechas especiales (como ajustar ofertas y el hero principal en el Día del Pollo a la Brasa) y una arquitectura preparada para su despliegue en contenedores[cite: 12].

## 2. Stack Tecnológico Real
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla, Fetch API), Bootstrap 5.3, Font Awesome y Google Fonts (Playfair Display, Lato)
* **Backend:** Java con Spring Boot (Spring Web, Spring Data JPA, BCrypt)
* **Base de Datos:** MySQL 8 (`consabor_db`)
* **Herramientas de Desarrollo:** VS Code, MySQL Workbench, Maven Wrapper (`mvnw` / `mvnw.cmd`)
* **Control de Versiones:** Git y GitHub[cite: 12, 13, 14, 15, 16, 17]

## 3. Organización de Carpetas y Capas
Estructura actual del repositorio `consabor-app`:

```text
consabor-app/
├── .mvn/
├── .vscode/
├── database/                         # Scripts y archivos de base de datos
├── docs/                             # Documentación del proyecto
├── src/
│   ├── main/
│   │   ├── java/com/consabor/app/
│   │   │   ├── controller/           # AuthController, ComentarioController, PlatoController
│   │   │   ├── dto/                  # LoginRequest, LoginResponse
│   │   │   ├── model/                # Comentario, Plato, Rol, Usuario
│   │   │   ├── repository/           # ComentarioRepository, PlatoRepository, RolRepository, UsuarioRepository
│   │   │   ├── service/              # AuthService, ComentarioService, PlatoService
│   │   │   └── ConsaborAppApplication.java
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/              # admin-login.css, admin-panel.css, estilos.css, staff-panel.css
│   │       │   ├── img/              # Recursos gráficos
│   │       │   ├── js/               # script-index.js, script-login.js, script-menu.js, script-panel.js, script-staff.js
│   │       │   ├── admin-login.html
│   │       │   ├── admin-panel.html
│   │       │   ├── index.html
│   │       │   ├── menu.html
│   │       │   ├── pedido.html
│   │       │   └── staff-panel.html
│   │       ├── templates/
│   │       ├── application.properties          # Configuración real (oculto en .gitignore)
│   │       ├── application.properties.example  # Plantilla pública
│   │       └── consabor_db_backup.sql          # Respaldo de la Base de Datos
│   └── test/
│       └── java/com/consabor/consabor/_app/
│           └── ConsaborAppApplicationTests.java
├── target/
├── .gitattributes
├── .gitignore
├── HELP.md
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```[cite: 13, 14, 15, 16, 17]

## 4. Esquema de Base de Datos y Endpoints Activos
* **Tablas en `consabor_db`:** `plato`, `oferta`, `comentario`, `usuario`, `rol` y `usuario_rol`[cite: 1, 8].
  * La tabla `plato` utiliza `id` autoincremental sin columna `codigo`, `categoria` en minúscula y singular (`entrada`, `fondo`, `postre`, `bebida`), `descripcion` y `disponible`[cite: 1, 6, 8].
  * `oferta` y `comentario` mantienen llaves foráneas hacia `plato(id)` con restricción `ON DELETE RESTRICT`[cite: 1, 8].
  * `rol` y `usuario_rol` gestionan los roles y asignación de usuarios[cite: 1].
* **Endpoints de Platillos (`/api/platos`):**
  * `GET /api/platos`: Lista todos los platillos ordenados por `id` descendente para el panel administrativo[cite: 4, 5].
  * `GET /api/platos/top/{categoria}` y `GET /api/platos/todos`: Consultas públicas de platillos disponibles[cite: 4, 5].
  * `POST /api/platos`: Crea un nuevo platillo[cite: 3, 4].
  * `PUT /api/platos/{id}`: Actualiza un platillo existente preservando `descripcion` e `imagenUrl` si no se envían cambios[cite: 3, 4].
  * `DELETE /api/platos/{id}`: Elimina un platillo (sujeto a integridad referencial en MySQL)[cite: 1, 3, 4].