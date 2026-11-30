package com.consabor.app.controller;

import com.consabor.app.model.Oferta;
import com.consabor.app.service.OfertaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ofertas")
public class OfertaController {

    private final OfertaService ofertaService;

    public OfertaController(OfertaService ofertaService) {
        this.ofertaService = ofertaService;
    }

    @GetMapping
    public List<Oferta> listarTodas() {
        return ofertaService.listarTodas();
    }

    @GetMapping("/vigentes")
    public List<Oferta> listarVigentes() {
        return ofertaService.listarVigentes();
    }

    @PostMapping
    public ResponseEntity<?> crear(
            @RequestBody Oferta oferta,
            @RequestParam(name = "platoId", required = false) Long platoId
    ) {
        try {
            Oferta creada = ofertaService.crearOferta(oferta, platoId);
            return ResponseEntity.status(HttpStatus.CREATED).body(creada);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Oferta oferta,
            @RequestParam(name = "platoId", required = false) Long platoId
    ) {
        try {
            Oferta actualizada = ofertaService.actualizarOferta(id, oferta, platoId);
            return ResponseEntity.ok(actualizada);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            ofertaService.eliminarOferta(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));
        }
    }
}