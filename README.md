# 🍽️ Con Sabor a Arequipa - Proyecto Web

Este es un proyecto de aplicación web completa para la gestión de un restaurante, desarrollado como parte del curso de Programación Web.

## 🚀 Tecnologías utilizadas
*   **Backend:** Java con Spring Boot (Arquitectura en capas: Model, Repository, Service, Controller).
*   **Base de Datos:** MySQL (Gestión mediante MySQL Workbench).
*   **Frontend:** HTML5, CSS3, JavaScript (Fetch API), Bootstrap 5.
*   **Control de Versiones:** Git y GitHub.

## ⚙️ ¿Cómo ejecutar este proyecto localmente?

Para poner en marcha el proyecto, sigue estos pasos:

1. Clona este repositorio en tu máquina.
2. **Restaura la Base de Datos:** (Ver instrucciones en la sección inferior).
3. En la carpeta `src/main/resources`, copia el archivo `application.properties.example`, renómbralo a `application.properties` y configura tus credenciales locales de MySQL.
4. Ejecuta la clase `ConsaborAppApplication.java` en tu IDE (VS Code, IntelliJ, etc.).
5. Abre tu navegador en `http://localhost:8080`.

## 🗄️ Restauración de la Base de Datos

Para que la aplicación funcione correctamente con los datos de prueba (menú, ofertas y comentarios), debes importar el respaldo de la base de datos:

1. Abre **MySQL Workbench**.
2. Ve al menú superior **Server** > **Data Import**.
3. Selecciona la opción **Import from Self-Contained File**.
4. Busca y selecciona el archivo `consabor_db_backup.sql`. 
   * **📌 Ruta del archivo:** `src/main/resources/consabor_db_backup.sql`
5. Haz clic en **Start Import**.
6. *Nota: Esto creará automáticamente la base de datos `consabor_db`, sus tablas y cargará los datos de prueba.*

## 🔒 Seguridad
*   Las credenciales de la base de datos están protegidas mediante `.gitignore` (el archivo `application.properties` real no se sube al repositorio).
*   El formulario de comentarios cuenta con sanitización contra ataques XSS.
*   Los comentarios requieren moderación previa (estado "pendiente") para evitar spam o reseñas falsas.

## 👨‍💻 Autor
**Gabriel Castillo Apaza**
