# Con Sabor a Arequipa - Proyecto Web

Aplicación web desarrollada para la gestión y digitalización del restaurante Con Sabor a Arequipa, construida con Spring Boot, MySQL y frontend en HTML, CSS y JavaScript. Incluye vistas públicas de carta, reseñas y pedidos, junto con acceso y panel de gestión (con CRUD de platillos conectado a la base de datos y módulos adicionales en desarrollo).

## Tecnologías utilizadas
* Backend: Java con Spring Boot (Arquitectura en capas: `controller`, `dto`, `model`, `repository`, `service`, con BCrypt para contraseñas).
* Base de Datos: MySQL 8 (`consabor_db`, administrada mediante MySQL Workbench).
* Frontend: HTML5, CSS3, JavaScript (Fetch API), Bootstrap 5.3, Font Awesome y Google Fonts.
* Control de Versiones: Git y GitHub.

## Cómo ejecutar este proyecto localmente

Para poner en marcha el proyecto, sigue estos pasos:

1. Clona este repositorio en tu máquina.
2. Restaura la Base de Datos (ver instrucciones en la sección inferior).
3. En `src/main/resources`, copia `application.properties.example`, renómbralo a `application.properties` y configura tus credenciales locales de MySQL.
4. Ejecuta la clase `ConsaborAppApplication.java` desde tu IDE o con Maven (`./mvnw spring-boot:run` / `mvnw.cmd spring-boot:run`).
5. Abre tu navegador en `http://localhost:8080` (o en las rutas correspondientes dentro de `src/main/resources/static`, como `admin-login.html` y `admin-panel.html`).

## Restauración de la Base de Datos

Para cargar la estructura y los datos de prueba en `consabor_db`:

1. Abre MySQL Workbench.
2. Ve al menú superior Server > Data Import.
3. Selecciona la opción Import from Self-Contained File.
4. Busca y selecciona el archivo `consabor_db_backup.sql_2`.
   * Ruta del archivo: `src/main/resources/consabor_db_backup.sql` (también puedes revisar la carpeta `database/` si contiene scripts complementarios).
5. Haz clic en Start Import.

## Seguridad
* Las credenciales reales de conexión están excluidas del repositorio mediante `.gitignore` (`application.properties` se configura a partir de `application.properties.example`).
* Las contraseñas de usuarios se almacenan con hash BCrypt y el acceso a datos se configura con usuario de aplicación de privilegios mínimos.
* El formulario de comentarios contempla sanitización de entradas y moderación previa (estado "pendiente") antes de publicarse.

## Autor
Gabriel Castillo Apaza
```[cite: 13, 14, 15, 16, 18]