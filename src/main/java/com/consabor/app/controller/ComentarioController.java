package com.consabor.app.controller;

import com.consabor.app.model.Comentario;
import com.consabor.app.service.ComentarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/comentarios")
@CrossOrigin(origins = "*")
public class ComentarioController {

    @Autowired
    private ComentarioService comentarioService;

    @GetMapping("/top")
    public List<Comentario> listarTop10() {
        return comentarioService.obtenerTop10Aprobados();
    }

    // Endpoint para recibir un comentario nuevo
    @PostMapping
    public Comentario crearComentario(@RequestBody Comentario comentario) {
        return comentarioService.guardarComentario(comentario);
    }
}