package com.consabor.app.service;

import com.consabor.app.model.Oferta;
import com.consabor.app.model.Plato;
import com.consabor.app.repository.OfertaRepository;
import com.consabor.app.repository.PlatoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class OfertaService {

    private final OfertaRepository ofertaRepository;
    private final PlatoRepository platoRepository;

    public OfertaService(OfertaRepository ofertaRepository, PlatoRepository platoRepository) {
        this.ofertaRepository = ofertaRepository;
        this.platoRepository = platoRepository;
    }

    public List<Oferta> listarTodas() {
        return ofertaRepository.findAllByOrderByIdDesc();
    }

    public List<Oferta> listarVigentes() {
        return ofertaRepository.findByActivaTrueAndFechaFinGreaterThanEqualOrderByFechaFinAsc(LocalDate.now());
    }

    @Transactional
    public Oferta crearOferta(Oferta datos, Long platoIdFallback) {
        Long idPlato = extraerPlatoId(datos, platoIdFallback);
        if (idPlato == null) {
            throw new IllegalArgumentException("Debe seleccionar un platillo asociado a la oferta.");
        }

        Plato plato = platoRepository.findById(idPlato)
                .orElseThrow(() -> new IllegalArgumentException("El platillo seleccionado no existe (ID: " + idPlato + ")."));

        validarFechasYPrecio(datos.getPrecioOferta(), datos.getFechaInicio(), datos.getFechaFin());

        Oferta nueva = new Oferta();
        nueva.setTitulo(datos.getTitulo().trim());
        nueva.setDescripcion(datos.getDescripcion() != null ? datos.getDescripcion().trim() : null);
        nueva.setPrecioOferta(datos.getPrecioOferta());
        nueva.setPlato(plato);
        nueva.setFechaInicio(datos.getFechaInicio());
        nueva.setFechaFin(datos.getFechaFin());
        nueva.setActiva(datos.getActiva() != null ? datos.getActiva() : Boolean.TRUE);

        return ofertaRepository.save(nueva);
    }

    @Transactional
    public Oferta actualizarOferta(Long id, Oferta datos, Long platoIdFallback) {
        Oferta existente = ofertaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Oferta no encontrada con ID: " + id));

        Long idPlato = extraerPlatoId(datos, platoIdFallback);
        if (idPlato != null) {
            Plato plato = platoRepository.findById(idPlato)
                    .orElseThrow(() -> new IllegalArgumentException("El platillo seleccionado no existe (ID: " + idPlato + ")."));
            existente.setPlato(plato);
        }

        if (datos.getTitulo() != null && !datos.getTitulo().isBlank()) {
            existente.setTitulo(datos.getTitulo().trim());
        }
        if (datos.getDescripcion() != null) {
            existente.setDescripcion(datos.getDescripcion().trim());
        }
        if (datos.getPrecioOferta() != null) {
            if (datos.getPrecioOferta().compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("El precio de oferta no puede ser negativo.");
            }
            existente.setPrecioOferta(datos.getPrecioOferta());
        }
        if (datos.getFechaInicio() != null) {
            existente.setFechaInicio(datos.getFechaInicio());
        }
        if (datos.getFechaFin() != null) {
            existente.setFechaFin(datos.getFechaFin());
        }
        if (existente.getFechaInicio() != null && existente.getFechaFin() != null
                && existente.getFechaFin().isBefore(existente.getFechaInicio())) {
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la fecha de inicio.");
        }
        if (datos.getActiva() != null) {
            existente.setActiva(datos.getActiva());
        }

        return ofertaRepository.save(existente);
    }

    @Transactional
    public void eliminarOferta(Long id) {
        if (!ofertaRepository.existsById(id)) {
            throw new IllegalArgumentException("Oferta no encontrada con ID: " + id);
        }
        ofertaRepository.deleteById(id);
    }

    private Long extraerPlatoId(Oferta datos, Long fallback) {
        if (datos != null && datos.getPlato() != null && datos.getPlato().getId() != null) {
            return datos.getPlato().getId();
        }
        return fallback;
    }

    private void validarFechasYPrecio(BigDecimal precio, LocalDate inicio, LocalDate fin) {
        if (precio == null || precio.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("El precio de oferta debe ser mayor o igual a 0.");
        }
        if (inicio == null || fin == null) {
            throw new IllegalArgumentException("Las fechas de inicio y fin son obligatorias.");
        }
        if (fin.isBefore(inicio)) {
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la fecha de inicio.");
        }
    }
}