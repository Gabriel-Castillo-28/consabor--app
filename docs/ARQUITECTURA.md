# Arquitectura del Sistema: "Con Sabor a Arequipa"

## 1. Propósito General
El sistema es una plataforma web interactiva y adaptable diseñada para la gestión integral y digitalización del restaurante "Con Sabor a Arequipa". Para los comensales, ofrece un menú dinámico, visualización de ofertas vigentes, reseñas aprobadas, envío de comentarios sujetos a moderación previa y un flujo de pedidos mediante carrito de compras con opciones de recojo en local o envío a domicilio. Para la operación del negocio, contempla un panel administrativo multiusuario con control de roles y permisos jerárquicos (reservando acciones críticas a un administrador principal), capacidad de adaptación visual y promocional ante campañas o fechas especiales (como ajustar ofertas y el hero principal en el Día del Pollo a la Brasa) y una arquitectura preparada para su despliegue en contenedores.

## 2. Stack Tecnológico Real
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla, Fetch API), Bootstrap 5.3, Font Awesome y Google Fonts (Playfair Display, Lato)
* **Backend:** Java con Spring Boot (Spring Web, Spring Data JPA, BCrypt)
* **Base de Datos:** MySQL 8 (`consabor_db`)
* **Herramientas de Desarrollo:** VS Code, MySQL Workbench, Maven Wrapper (`mvnw` / `mvnw.cmd`)
* **Control de Versiones:** Git y GitHub

## 3. Organización de Carpetas y Capas
Estructura actual del repositorio `consabor-app`:

```text
consabor-app/
├── .mvn/
├── .vscode/
├── database/                         # Scripts y archivos de base de datos
├── docs/
│   ├── ARQUITECTURA.md
│   ├── AVANCE_Y_TAREAS.md
│   └── BITACORA_ERRORES_DECISIONES_TECNICAS.md
├── src/
│   ├── main/
│   │   ├── java/com/consabor/app/
│   │   │   ├── config/               # PasswordConfig.java
│   │   │   ├── controller/           # AuthController, ComentarioController, OfertaController, PlatoController, UsuarioController
│   │   │   ├── dto/                  # LoginRequest, LoginResponse
│   │   │   ├── model/                # Comentario, Oferta, Plato, Rol, Usuario
│   │   │   ├── repository/           # ComentarioRepository, OfertaRepository, PlatoRepository, RolRepository, UsuarioRepository
│   │   │   ├── service/              # AuthService, ComentarioService, OfertaService, PlatoService, UsuarioService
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