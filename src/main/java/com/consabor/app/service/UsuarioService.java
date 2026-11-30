package com.consabor.app.service;

import com.consabor.app.model.Rol;
import com.consabor.app.model.Usuario;
import com.consabor.app.repository.RolRepository;
import com.consabor.app.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    public void validarPasswordAdmin(String emailAdmin, String passwordAdminPlano) {
        if (emailAdmin == null || emailAdmin.isBlank()) {
            throw new IllegalArgumentException("No se pudo identificar al administrador en sesión.");
        }
        if (passwordAdminPlano == null || passwordAdminPlano.isBlank()) {
            throw new IllegalArgumentException("Debes ingresar tu contraseña de administrador para confirmar la acción.");
        }

        Usuario admin = usuarioRepository.findByEmail(emailAdmin.trim())
                .orElseThrow(() -> new IllegalArgumentException("Administrador no encontrado."));

        if (!Boolean.TRUE.equals(admin.getActivo())) {
            throw new IllegalArgumentException("La cuenta del administrador no está activa.");
        }

        if (!passwordEncoder.matches(passwordAdminPlano, admin.getPasswordHash())) {
            throw new IllegalArgumentException("La contraseña del administrador es incorrecta.");
        }
    }

    @Transactional
    public Usuario crearUsuario(
            String nombre,
            String email,
            String passwordPlano,
            String nombreRol,
            Boolean activo,
            String emailAdmin,
            String passwordAdminPlano
    ) {
        validarPasswordAdmin(emailAdmin, passwordAdminPlano);

        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("El correo electrónico es obligatorio.");
        }
        String emailNormalizado = email.trim().toLowerCase();
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            throw new IllegalArgumentException("Ya existe un usuario registrado con ese correo.");
        }
        if (passwordPlano == null || passwordPlano.isBlank()) {
            throw new IllegalArgumentException("La contraseña del nuevo usuario es obligatoria.");
        }

        Rol rol = resolverRol(nombreRol);

        Usuario nuevo = new Usuario();
        nuevo.setNombre(nombre.trim());
        nuevo.setEmail(emailNormalizado);
        nuevo.setPasswordHash(passwordEncoder.encode(passwordPlano));
        nuevo.setActivo(activo != null ? activo : true);
        nuevo.setRoles(new HashSet<>(Set.of(rol)));

        return usuarioRepository.save(nuevo);
    }

    @Transactional
    public Usuario actualizarUsuario(
            Long id,
            String nombre,
            String email,
            String passwordPlano,
            String nombreRol,
            Boolean activo,
            String emailAdmin,
            String passwordAdminPlano
    ) {
        validarPasswordAdmin(emailAdmin, passwordAdminPlano);

        Usuario existente = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("El correo electrónico es obligatorio.");
        }

        String emailNormalizado = email.trim().toLowerCase();
        usuarioRepository.findByEmail(emailNormalizado).ifPresent((otro) -> {
            if (!otro.getId().equals(id)) {
                throw new IllegalArgumentException("Ese correo ya pertenece a otro usuario.");
            }
        });

        existente.setNombre(nombre.trim());
        existente.setEmail(emailNormalizado);

        if (passwordPlano != null && !passwordPlano.isBlank()) {
            existente.setPasswordHash(passwordEncoder.encode(passwordPlano));
        }

        if (activo != null) {
            existente.setActivo(activo);
        }

        if (nombreRol != null && !nombreRol.isBlank()) {
            Rol rol = resolverRol(nombreRol);
            existente.setRoles(new HashSet<>(Set.of(rol)));
        }

        return usuarioRepository.save(existente);
    }

    @Transactional
    public void eliminarUsuario(Long id, String emailAdmin, String passwordAdminPlano) {
        validarPasswordAdmin(emailAdmin, passwordAdminPlano);

        Usuario existente = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        if (emailAdmin != null && existente.getEmail().equalsIgnoreCase(emailAdmin.trim())) {
            throw new IllegalArgumentException("No puedes eliminar tu propio usuario administrador en sesión.");
        }

        usuarioRepository.delete(existente);
    }

    private Rol resolverRol(String nombreRol) {
        String clave = (nombreRol == null || nombreRol.isBlank())
                ? "STAFF"
                : nombreRol.trim().toUpperCase();

        return rolRepository.findByNombre(clave)
                .orElseThrow(() -> new IllegalArgumentException("Rol no válido o no registrado en BD: " + clave));
    }
}