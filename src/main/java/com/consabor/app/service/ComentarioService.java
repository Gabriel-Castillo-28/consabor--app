package com.consabor.app.service;

import com.consabor.app.model.Comentario;
import com.consabor.app.repository.ComentarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ComentarioService {

    @Autowired
    private ComentarioRepository comentarioRepository;

    public List<Comentario> obtenerTop10Aprobados() {
        return comentarioRepository.findTop10ByEstadoOrderByCalificacionDescFechaDesc("aprobado");
    }

    public Comentario guardarComentario(Comentario comentario) {
        // --- SEGURIDAD ---
        // 1. Forzamos que el estado SIEMPRE sea "pendiente" (nadie puede aprobarse solo)
        comentario.setEstado("pendiente");
        
        // 2. Limpiamos el texto de posibles etiquetas HTML (Sanitización contra XSS)
        String textoSeguro = sanitizarTexto(comentario.getTexto());
        comentario.setTexto(textoSeguro);

        // 3. Guardamos en la BD
        return comentarioRepository.save(comentario);
    }

    // Función auxiliar para quitar <script> y otras etiquetas HTML maliciosas
    private String sanitizarTexto(String texto) {
        if (texto == null) return "";
        // Reemplaza <, > y comillas para evitar inyección de HTML
        return texto.replace("<", "&lt;")
                    .replace(">", "&gt;")
                    .replace("\"", "&quot;")
                    .replace("'", "&#x27;");
    }
}