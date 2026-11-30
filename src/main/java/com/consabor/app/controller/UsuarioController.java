package com.consabor.app.controller;

import com.consabor.app.model.Rol;
import com.consabor.app.model.Usuario;
import com.consabor.app.service.UsuarioService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

   @GetMapping
    public List<Map<String,Object>> listarUsuarios() {
        return usuarioService.listarUsuarios().stream()
                .map(this::mapearUsuarioSeguro)
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> crearUsuario(@RequestBody Map<String, Object> body) {
        try {
            String nombre = leerTexto(body, "nombre");
            String email = leerTexto(body, "email");
            String password = leerTexto(body, "password");
            String rol = leerRol(body);
            Boolean activo = leerActivo(body);
            String emailAdmin = leerTexto(body, "emailAdmin");
            String passwordAdmin = leerTexto(body, "passwordAdmin");

            Usuario creado = usuarioService.crearUsuario(
                    nombre, email, password, rol, activo, emailAdmin, passwordAdmin
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(mapearUsuarioSeguro(creado));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarUsuario(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        try {
            String nombre = leerTexto(body, "nombre");
            String email = leerTexto(body, "email");
            String password = leerTexto(body, "password");
            String rol = leerRol(body);
            Boolean activo = leerActivo(body);
            String emailAdmin = leerTexto(body, "emailAdmin");
            String passwordAdmin = leerTexto(body, "passwordAdmin");

            Usuario actualizado = usuarioService.actualizarUsuario(
                    id, nombre, email, password, rol, activo, emailAdmin, passwordAdmin
            );
            return ResponseEntity.ok(mapearUsuarioSeguro(actualizado));
        } catch (IllegalArgumentException ex) {
            HttpStatus status = ex.getMessage() != null && ex.getMessage().contains("no encontrado")
                    ? HttpStatus.NOT_FOUND
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("error", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarUsuario(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body,
            @RequestParam(name = "emailAdmin", required = false) String emailAdminParam,
            @RequestParam(name = "passwordAdmin", required = false) String passwordAdminParam
    ) {
        try {
            String emailAdmin = body != null && body.get("emailAdmin") != null
                    ? String.valueOf(body.get("emailAdmin"))
                    : emailAdminParam;
            String passwordAdmin = body != null && body.get("passwordAdmin") != null
                    ? String.valueOf(body.get("passwordAdmin"))
                    : passwordAdminParam;

            usuarioService.eliminarUsuario(id, emailAdmin, passwordAdmin);
            return ResponseEntity.ok(Map.of("mensaje", "Usuario eliminado correctamente."));
        } catch (IllegalArgumentException ex) {
            HttpStatus status = ex.getMessage() != null && ex.getMessage().contains("no encontrado")
                    ? HttpStatus.NOT_FOUND
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("error", ex.getMessage()));
        }
    }

    private Map<String, Object> mapearUsuarioSeguro(Usuario u) {
        String rolPrincipal = "STAFF";
        if (u.getRoles() != null && !u.getRoles().isEmpty()) {
            rolPrincipal = u.getRoles().stream()
                    .map(Rol::getNombre)
                    .filter(n -> n != null && !n.isBlank())
                    .findFirst()
                    .orElse("STAFF");
        }

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", u.getId());
        dto.put("nombre", u.getNombre());
        dto.put("email", u.getEmail());
        dto.put("rol", rolPrincipal);
        dto.put("activo", Boolean.TRUE.equals(u.getActivo()));
        dto.put("estado", Boolean.TRUE.equals(u.getActivo()) ? "Activo" : "Inactivo");
        return dto;
    }

    private String leerTexto(Map<String, Object> body, String clave) {
        if (body == null || body.get(clave) == null) return null;
        return String.valueOf(body.get(clave));
    }

    private String leerRol(Map<String, Object> body) {
        if (body == null) return null;
        if (body.get("rol") != null) return String.valueOf(body.get("rol"));
        if (body.get("role") != null) return String.valueOf(body.get("role"));
        return null;
    }

    private Boolean leerActivo(Map<String, Object> body) {
        if (body == null) return null;
        if (body.get("activo") instanceof Boolean b) return b;
        if (body.get("estado") != null) {
            String est = String.valueOf(body.get("estado")).trim().toLowerCase();
            if ("activo".equals(est) || "true".equals(est)) return true;
            if ("inactivo".equals(est) || "false".equals(est)) return false;
        }
        return null;
    }
}