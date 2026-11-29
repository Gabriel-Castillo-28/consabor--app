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

    @GetMapping
    public List<Plato> listarTodosAdmin() {
        return platoService.obtenerTodosParaAdmin();
    }

    @GetMapping("/top/{categoria}")
    public List<Plato> listarTopPorCategoria(@PathVariable String categoria) {
        return platoService.obtenerTop4PorCategoria(categoria);
    }

    @GetMapping("/todos")
    public List<Plato> listarTodos() {
        return platoService.obtenerTodosLosPlatos();
    }

    @PostMapping
    public Plato crear(@RequestBody Plato plato) {
        return platoService.crearPlato(plato);
    }

    @PutMapping("/{id}")
    public Plato actualizar(@PathVariable Long id, @RequestBody Plato plato) {
        return platoService.actualizarPlato(id, plato);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        platoService.eliminarPlato(id);
    }

}