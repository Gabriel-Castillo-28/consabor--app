# 🍽️ Con Sabor a Arequipa - Proyecto Web

Este es un proyecto de aplicación web completa para la gestión de un restaurante, desarrollado como parte del curso de Programación Web.

## 🚀 Tecnologías utilizadas
*   **Backend:** Java con Spring Boot (Arquitectura en capas: Model, Repository, Service, Controller).
*   **Base de Datos:** MySQL (Gestión mediante MySQL Workbench).
*   **Frontend:** HTML5, CSS3, JavaScript (Fetch API), Bootstrap 5.
*   **Control de Versiones:** Git y GitHub.

## ⚙️ ¿Cómo ejecutar este proyecto localmente?
1. Clona este repositorio en tu máquina.
2. Crea una base de datos en MySQL llamada `consabor_db`.
3. En la carpeta `src/main/resources`, copia el archivo `application.properties.example`, renómbralo a `application.properties` y configura tus credenciales de MySQL.
4. Ejecuta la clase `ConsaborAppApplication.java` en tu IDE (VS Code, IntelliJ, etc.).
5. Abre tu navegador en `http://localhost:8080`.

## 🔒 Seguridad
*   Las credenciales de la base de datos están protegidas mediante `.gitignore`.
*   El formulario de comentarios cuenta con sanitización contra ataques XSS.
*   Los comentarios requieren moderación previa (estado "pendiente").

## 👨‍💻 Autor
**Gabriel Castillo Apaza**
