package com.consabor.app.service;

import com.consabor.app.model.Comentario;
import com.consabor.app.repository.ComentarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class ComentarioService {

    private static final Set<String> ESTADOS_VALIDOS = Set.of("pendiente", "aprobado", "rechazado");

    private final ComentarioRepository comentarioRepository;

    public ComentarioService(ComentarioRepository comentarioRepository) {
        this.comentarioRepository = comentarioRepository;
    }

    public List<Comentario> obtenerTop10Aprobados() {
        return comentarioRepository.findTop10ByEstadoOrderByCalificacionDescFechaDesc("aprobado");
    }

    public List<Comentario> listarComentarios(String estado) {
        if (estado == null || estado.isBlank() || estado.equalsIgnoreCase("todos")) {
            return comentarioRepository.findAllByOrderByFechaDesc();
        }
        String estadoNormalizado = normalizarYValidarEstado(estado);
        return comentarioRepository.findByEstadoOrderByFechaDesc(estadoNormalizado);
    }

    public Comentario guardarComentario(Comentario comentario) {
        comentario.setEstado("pendiente");

        String textoSeguro = sanitizarTexto(comentario.getTexto());
        comentario.setTexto(textoSeguro);

        return comentarioRepository.save(comentario);
    }

    @Transactional
    public Comentario actualizarEstado(Long id, String nuevoEstado) {
        Comentario existente = comentarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Comentario no encontrado con ID: " + id));

        String estadoNormalizado = normalizarYValidarEstado(nuevoEstado);

        existente.setEstado(estadoNormalizado);
        return comentarioRepository.save(existente);
    }

    private String normalizarYValidarEstado(String estado) {
        String normalizado = estado.trim().toLowerCase();
        if (!ESTADOS_VALIDOS.contains(normalizado)) {
            throw new IllegalArgumentException(
                    "Estado inválido: '" + estado + "'. Use: pendiente, aprobado o rechazado."
            );
        }
        return normalizado;
    }

    private String sanitizarTexto(String texto) {
        if (texto == null) return "";
        return texto.replace("<", "&lt;")
                    .replace(">", "&gt;")
                    .replace("\"", "&quot;")
                    .replace("'", "&#x27;");
    }
}