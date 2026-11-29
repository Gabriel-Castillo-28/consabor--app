package com.consabor.app.service;

import com.consabor.app.model.Plato;
import com.consabor.app.repository.PlatoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PlatoService {

    @Autowired
    private PlatoRepository platoRepository;

    public List<Plato> obtenerTop4PorCategoria(String categoria) {
        return platoRepository.findTop4ByCategoriaAndDisponibleTrueOrderByIdDesc(categoria);
    }

    public List<Plato> obtenerTodosLosPlatos() {
        return platoRepository.findByDisponibleTrue();
    }

    public List<Plato> obtenerTodosParaAdmin() {
        return platoRepository.findAllByOrderByIdDesc();
    }

    public Plato crearPlato(Plato plato) {
        plato.setId(null);
        if (plato.getDisponible() == null) {
            plato.setDisponible(true);
        }
        return platoRepository.save(plato);
    }

    public Plato actualizarPlato(Long id, Plato datos) {
        Plato existente = platoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Platillo no encontrado con id: " + id));

        existente.setNombre(datos.getNombre());
        if (datos.getDescripcion() != null) {
            existente.setDescripcion(datos.getDescripcion());
        }
        existente.setPrecio(datos.getPrecio());
        existente.setCategoria(datos.getCategoria());
        if (datos.getImagenUrl() != null) {
            existente.setImagenUrl(datos.getImagenUrl());
        }
        if (datos.getDisponible() != null) {
            existente.setDisponible(datos.getDisponible());
        }

        return platoRepository.save(existente);
    }

    public void eliminarPlato(Long id) {
        if (!platoRepository.existsById(id)) {
            throw new RuntimeException("Platillo no encontrado con id: " + id);
        }
        platoRepository.deleteById(id);
    }
}