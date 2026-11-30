package com.consabor.app.repository;

import com.consabor.app.model.Comentario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComentarioRepository extends JpaRepository<Comentario, Long> {

    List<Comentario> findTop10ByEstadoOrderByCalificacionDescFechaDesc(String estado);

    List<Comentario> findByEstadoOrderByFechaDesc(String estado);

    List<Comentario> findAllByOrderByFechaDesc();
}