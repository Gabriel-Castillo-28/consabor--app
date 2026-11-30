package com.consabor.app.repository;

import com.consabor.app.model.Oferta;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface OfertaRepository extends JpaRepository<Oferta, Long> {

    List<Oferta> findAllByOrderByIdDesc();

    List<Oferta> findByActivaTrueAndFechaFinGreaterThanEqualOrderByFechaFinAsc(LocalDate hoy);
}