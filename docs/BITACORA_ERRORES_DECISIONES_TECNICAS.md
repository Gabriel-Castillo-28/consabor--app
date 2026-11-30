# Bitácora de Errores y Decisiones Técnicas

## 1. Errores Resueltos durante el Desarrollo

| Error / Problema | Causa | Solución Aplicada |
| :--- | :--- | :--- |
| **Error 1142 (CREATE denied)** en MySQL Workbench. | El usuario `admin_consabor` no tenía permisos para crear tablas. | Se ejecutó el script de creación de tablas conectados como `root`. (Mantener el mínimo privilegio para la app). |
| **Error 1175 (Safe update mode)** al intentar un `UPDATE`. | MySQL Workbench bloquea actualizaciones que no usan la clave primaria en el `WHERE`. | Se ejecutó `SET SQL_SAFE_UPDATES = 0;` antes de los `UPDATE` masivos (como el de las imágenes). |
| **JSON vacío en el navegador** o error en consola. | Spring Boot no encontraba el archivo `application.properties` o la base de datos no estaba creada. | Se configuró correctamente el archivo en `src/main/resources` y se verificó la conexión. |
| **Error "Repository not found"** en Git al hacer Push. | La URL del repositorio en VS Code tenía un solo guion (`consabor-app`), pero en GitHub se creó con dos (`consabor--app`). | Se ejecutó `git remote set-url origin https://...consabor--app.git` y se reintentó el push. |
| **Error "user.name and user.email"** en Git. | Git no sabía quién era el autor de los cambios. | Se configuró con `git config --global user.name` y `user.email`. |
| **Error "Can't push refs... Try Pull"**. | Se editó el README directamente en GitHub, creando divergencia con el local. | Se hizo un `Pull` (traer cambios) primero y luego un `Push`. |
| **Fotos de perfil de hombre/mujer erróneas**. | La lógica en JS (`endsWith('a')`) fallaba con tildes (ej. Lucía). | Se optó por usar un avatar genérico para todos (silueta) o validar con un array de nombres comunes. |
| **Advertencia amarilla** en `-webkit-line-clamp`. | VS Code no reconoce propiedades CSS específicas de navegadores. | Es solo un warning, no un error. Se ignoró o se agregó `line-clamp` estándar. |
| **Falta de directivas en CSS** de Bootstrap. | El HTML no encontraba el archivo CSS o el script JS. | Se verificó la ruta relativa de los archivos en `src/main/resources/static`. |
| **Alerta "No se pudieron cargar los platillos desde el servidor"** en `admin-panel.html` tras agregar los endpoints. | El servidor Spring Boot seguía corriendo con la compilación anterior sin los nuevos métodos en `PlatoController` / `PlatoService`. | Se reinició el servidor Spring Boot para cargar los endpoints `GET`, `POST`, `PUT` y `DELETE` de `/api/platos`. |
| **Filtro de categorías en `admin-panel.html` no coincidía** con los registros de MySQL. | Los `<option>` del HTML tenían valores en plural/mayúscula (`Entradas`, `Platos de Fondo`), mientras la tabla `plato` guarda `entrada`, `fondo`, `postre`, `bebida`. | Se actualizaron los `value` de `#selectFiltroCategoria` y `#platilloCategoria` a minúscula singular y se creó `formatearCategoriaLabel()` en `js/script-panel.js` para mostrar etiquetas legibles. |
| **Pérdida de `descripcion` al editar el estado de un platillo** desde el modal. | `PlatoService.actualizarPlato()` ejecutaba `setDescripcion(datos.getDescripcion())` sin validar `null`, y el modal del panel no enviaba el campo `descripcion`. | Se validó `if (datos.getDescripcion() != null)` en `PlatoService`, se añadió la columna y el campo `#platilloDescripcion` a `admin-panel.html` y se conservó la descripción previa en `js/script-panel.js` si no se modifica. |
| **Error de compilación en `UsuarioController.listarUsuarios()`** (`Syntax error on token ">"` / `Return type for the method is missing`). | Faltaba `>` en el tipo de retorno `List` y quedó un `>` suelto en la firma del método. | Se corrigió la firma a `public List> listarUsuarios()` y se guardó el archivo. |
| **`APPLICATION FAILED TO START` por falta de bean `PasswordEncoder`**. | `UsuarioService` exigía un bean de tipo `PasswordEncoder` en su constructor y no estaba registrado en el contexto de Spring. | Se definió un `@Bean` de `BCryptPasswordEncoder` en `src/main/java/com/consabor/app/config/PasswordConfig.java` y se verificó el arranque de Spring Boot. |

## 2. Decisiones Técnicas Clave y Convenciones

* **Desnormalización de la tabla `comentario`:** Se decidió no crear una tabla `cliente` para simplificar las consultas del Top 10 y permitir comentarios sin registro. Los datos del cliente (nombre, celular) se guardan en la misma tabla.
* **Moderación Manual:** Todo comentario ingresa con estado `"pendiente"`. Ningún usuario puede publicar directamente. El administrador cambia el estado a `"aprobado"`.
* **Mínimo Privilegio:** La aplicación nunca usa el usuario `root` de MySQL. Usa `admin_consabor` con permisos de `SELECT, INSERT, UPDATE, DELETE`.
* **Protección de Credenciales:** El archivo `application.properties` está en `.gitignore`. Se sube un `application.properties.example` como plantilla.
* **Maquetación Dinámica (El "Molde"):** El HTML tiene contenedores vacíos (ej. `<div id="lista-entradas"></div>`) que son llenados por JavaScript (`fetch` + `Template Literals`) tras consumir la API.
* **Separación de Archivos JS:** `js/script-index.js` maneja `index.html`, `js/script-menu.js` maneja `menu.html`, `js/script-login.js` maneja `admin-login.html`, `js/script-panel.js` maneja `admin-panel.html` y `js/script-staff.js` maneja `staff-panel.html`.
* **Imágenes:** Se optó por usar URLs de Unsplash/Pexels para las fotos de los platos, almacenadas en la columna `imagen_url` de la tabla `plato`.
* **Identificador de Platillos sin columna `codigo`:** La tabla `plato` usa únicamente su `id` numérico autoincremental (`1`, `2`, `3`...), sin prefijo `#` ni columna `codigo` adicional.
* **Borrado lógico / cambio de estado sobre eliminación física:** Debido a las restricciones `ON DELETE RESTRICT` entre `plato`, `oferta` y `comentario` y para preservar historial operativo, en `js/script-panel.js` se prioriza cambiar el estado (`Activo` / `Inactivo`) en lugar de eliminar registros con relaciones activas.
* **Nombres de roles en BD alineados con el frontend:** Se actualizaron los valores de `rol.nombre` a `ADMIN` y `STAFF` en MySQL para evitar cambios en el HTML del panel.
* **Autorización de operaciones en `/api/usuarios` y cifrado BCrypt:** Crear, editar o eliminar usuarios requiere validar la contraseña del administrador en sesión mediante BCrypt (`matches`), y las contraseñas nuevas o modificadas del usuario objetivo se cifran automáticamente con BCrypt (`encode`) dejando intacto el hash previo si el campo queda vacío al editar.
* **Visibilidad de contraseña en modal de usuarios:** Se incorporó un botón "ojito" (`data-toggle-password`) para alternar entre `password` y `text`, restableciéndose a oculto (`password` / `fa-eye`) cada vez que se abre el modal.
