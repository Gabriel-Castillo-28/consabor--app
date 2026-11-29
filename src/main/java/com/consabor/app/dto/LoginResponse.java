package com.consabor.app.dto;

import java.util.List;

public class LoginResponse {
    private Long id;
    private String nombre;
    private String email;
    private List<String> roles;
    private String mensaje;

    public LoginResponse() {}

    public LoginResponse(Long id, String nombre, String email, List<String> roles, String mensaje) {
        this.id = id;
        this.nombre = nombre;
        this.email = email;
        this.roles = roles;
        this.mensaje = mensaje;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(List<String> roles) {
        this.roles = roles;
    }

    public String getMensaje() {
        return mensaje;
    }

    public void setMensaje(String mensaje) {
        this.mensaje = mensaje;
    }
}