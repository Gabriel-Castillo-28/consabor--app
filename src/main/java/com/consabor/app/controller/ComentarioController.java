package com.consabor.app.controller;

import com.consabor.app.model.Comentario;
import com.consabor.app.service.ComentarioService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comentarios")
@CrossOrigin(origins = "*")
public class ComentarioController {

    private final ComentarioService comentarioService;

    public ComentarioController(ComentarioService comentarioService) {
        this.comentarioService = comentarioService;
    }

    @GetMapping
    public ResponseEntity<?> listarComentarios(
            @RequestParam(name = "estado", required = false) String estado
    ) {
        try {
            return ResponseEntity.ok(comentarioService.listarComentarios(estado));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/top")
    public List<Comentario> listarTop10() {
        return comentarioService.obtenerTop10Aprobados();
    }

    @PostMapping
    public Comentario crearComentario(@RequestBody Comentario comentario) {
        return comentarioService.guardarComentario(comentario);
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<?> cambiarEstado(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            @RequestParam(name = "estado", required = false) String estadoParam
    ) {
        try {
            String estadoSolicitado = (body != null && body.get("estado") != null)
                    ? body.get("estado")
                    : estadoParam;

            if (estadoSolicitado == null || estadoSolicitado.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Debe indicar el campo 'estado'."));
            }

            Comentario actualizado = comentarioService.actualizarEstado(id, estadoSolicitado);
            return ResponseEntity.ok(actualizado);
        } catch (IllegalArgumentException ex) {
            HttpStatus status = ex.getMessage() != null && ex.getMessage().contains("no encontrado")
                    ? HttpStatus.NOT_FOUND
                    : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("error", ex.getMessage()));
        }
    }
}