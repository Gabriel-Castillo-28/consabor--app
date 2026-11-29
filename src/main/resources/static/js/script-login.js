const API_LOGIN_URL = "/api/auth/login";
const ADMIN_PANEL_URL = "admin-panel.html";
const STAFF_PANEL_URL = "staff-panel.html";
const SESSION_KEY = "adminSession";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formAdminLogin");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const btnTogglePassword = document.getElementById("btnTogglePassword");
    const btnIngresar = document.getElementById("btnIngresar");
    const alertaLogin = document.getElementById("alertaLogin");

    // Si viene del acceso principal con ?switch=1, limpia la sesión anterior para permitir cambiar de usuario
    const params = new URLSearchParams(window.location.search);
    if (params.get("switch") === "1") {
        sessionStorage.removeItem(SESSION_KEY);
    }

    // Si ya existe una sesión activa, redirige según el rol guardado
    const sesionExistente = leerSesionActiva();
    if (sesionExistente) {
        window.location.href = obtenerRutaPorRol(sesionExistente.rol);
        return;
    }

    // Mostrar / ocultar contraseña
    if (btnTogglePassword && passwordInput) {
        btnTogglePassword.addEventListener("click", () => {
            const esPassword = passwordInput.type === "password";
            passwordInput.type = esPassword ? "text" : "password";

            const icono = btnTogglePassword.querySelector("i");
            if (icono) {
                icono.classList.toggle("fa-eye", !esPassword);
                icono.classList.toggle("fa-eye-slash", esPassword);
            }
        });
    }

    // Limpiar alerta al escribir nuevamente
    [emailInput, passwordInput].forEach((campo) => {
        if (!campo) return;
        campo.addEventListener("input", () => ocultarAlerta(alertaLogin));
    });

    // Envío del formulario de inicio de sesión
    if (form) {
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            ocultarAlerta(alertaLogin);

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            const errorValidacion = validarCredenciales(email, password);
            if (errorValidacion) {
                mostrarAlerta(alertaLogin, errorValidacion, "danger");
                return;
            }

            setCargando(btnIngresar, true);

            try {
                const respuesta = await fetch(API_LOGIN_URL, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });

                const datos = await parsearRespuestaSegura(respuesta);

                if (!respuesta.ok || datos.success === false) {
                    const mensajeError =
                        datos?.mensaje ||
                        datos?.message ||
                        datos?.error ||
                        "Correo o contraseña incorrectos.";
                    mostrarAlerta(alertaLogin, mensajeError, "danger");
                    return;
                }

                const rolPrincipal = resolverRolPrincipal(datos);
                if (!rolPrincipal) {
                    mostrarAlerta(
                        alertaLogin,
                        "El usuario no tiene un rol asignado para ingresar al panel.",
                        "danger"
                    );
                    return;
                }

                const rolesNormalizados = Array.isArray(datos?.roles)
                    ? datos.roles.map((r) => String(r).replace(/^ROLE_/i, "").toUpperCase())
                    : [rolPrincipal];

                sessionStorage.setItem(
                    SESSION_KEY,
                    JSON.stringify({
                        id: datos?.id ?? null,
                        email: datos?.email || email,
                        nombre: datos?.nombre || (rolPrincipal === "ADMIN" ? "Administrador" : "Staff"),
                        rol: rolPrincipal,
                        roles: rolesNormalizados,
                        loginAt: new Date().toISOString()
                    })
                );

                const destino = obtenerRutaPorRol(rolPrincipal);

                mostrarAlerta(
                    alertaLogin,
                    datos?.mensaje || datos?.message || "Acceso concedido. Redirigiendo...",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = destino;
                }, 500);

            } catch (error) {
                console.error("Error al iniciar sesión:", error);
                mostrarAlerta(
                    alertaLogin,
                    "No se pudo conectar con el servidor. Verifica que el backend esté activo.",
                    "danger"
                );
            } finally {
                setCargando(btnIngresar, false);
            }
        });
    }
});

function resolverRolPrincipal(datos) {
    const listaRoles = Array.isArray(datos?.roles)
        ? datos.roles.map((r) => String(r).replace(/^ROLE_/i, "").trim().toUpperCase()).filter(Boolean)
        : [];

    if (listaRoles.includes("ADMIN_PRINCIPAL")) return "ADMIN_PRINCIPAL";
    if (listaRoles.includes("ADMIN_OPERATIVO")) return "ADMIN_OPERATIVO";
    if (listaRoles.includes("STAFF")) return "STAFF";
    if (listaRoles.length > 0) return listaRoles[0];

    if (datos?.rol) {
        return String(datos.rol).replace(/^ROLE_/i, "").trim().toUpperCase();
    }

    return null;
}

function obtenerRutaPorRol(rol) {
    const rolNormalizado = String(rol || "").toUpperCase();
    return rolNormalizado === "ADMIN_PRINCIPAL" ? ADMIN_PANEL_URL : STAFF_PANEL_URL;
}

function leerSesionActiva() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        return parsed && (parsed.email || parsed.rol) ? parsed : null;
    } catch {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
    }
}

function validarCredenciales(email, password) {
    if (!email) {
        return "Por favor, ingresa tu correo electrónico.";
    }
    const formatoEmailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formatoEmailValido.test(email)) {
        return "Ingresa un correo electrónico con formato válido.";
    }
    if (!password) {
        return "Por favor, ingresa tu contraseña.";
    }
    return null;
}

async function parsearRespuestaSegura(respuesta) {
    const texto = await respuesta.text();
    if (!texto) return {};
    try {
        return JSON.parse(texto);
    } catch {
        return { mensaje: texto };
    }
}

function mostrarAlerta(contenedor, mensaje, tipo = "danger") {
    if (!contenedor) return;
    contenedor.textContent = mensaje;
    contenedor.className = `alert alert-${tipo} py-2 px-3 small mb-3 rounded-0`;
}

function ocultarAlerta(contenedor) {
    if (!contenedor) return;
    contenedor.textContent = "";
    contenedor.className = "alert d-none py-2 px-3 small mb-3 rounded-0";
}

function setCargando(boton, cargando) {
    if (!boton) return;
    if (cargando) {
        boton.dataset.textoOriginal = boton.innerHTML;
        boton.disabled = true;
        boton.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i>Ingresando...`;
    } else {
        boton.disabled = false;
        if (boton.dataset.textoOriginal) {
            boton.innerHTML = boton.dataset.textoOriginal;
        }
    }
}