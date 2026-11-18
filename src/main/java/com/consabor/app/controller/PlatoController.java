package com.consabor.app.controller;

import com.consabor.app.model.Plato;
import com.consabor.app.service.PlatoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/platos")
@CrossOrigin(origins = "*")
public class PlatoController {

    @Autowired
    private PlatoService platoService;

    @GetMapping("/top/{categoria}")
    public List<Plato> listarTopPorCategoria(@PathVariable String categoria) {
        return platoService.obtenerTop4PorCategoria(categoria);
    }

    // Endpoint para traer TODOS los platos disponibles
    @GetMapping("/todos")
    public List<Plato> listarTodos() {
        return platoService.obtenerTodosLosPlatos();
    }
}