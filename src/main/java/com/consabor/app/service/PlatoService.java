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
}