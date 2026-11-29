package com.consabor.app.repository;

import com.consabor.app.model.Plato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PlatoRepository extends JpaRepository<Plato, Long> {
    
    // Trae los primeros 4 platos de la categoría, ordenados por ID descendente
    List<Plato> findTop4ByCategoriaAndDisponibleTrueOrderByIdDesc(String categoria);

    // Para la página de Menú Completo (Todos los de una categoría o general)
    List<Plato> findByDisponibleTrue();

    // Listar todos los platillos ordenados por ID descendente
    List<Plato> findAllByOrderByIdDesc();
}