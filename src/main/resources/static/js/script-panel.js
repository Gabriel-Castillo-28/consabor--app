const SESSION_KEY = "adminSession";

// Endpoints preparados para el backend
const API_ENDPOINTS = {
    platillos: "/api/platos",
    ofertas: "/api/ofertas",
    comentarios: "/api/comentarios",
    usuarios: "/api/usuarios"
};

let estadoPanel = {
    platillos: [],
    ofertas: [
        { id: 1, titulo: "Promoción: Menú Ejecutivo Criollo", vigencia: "30/06/2026", estado: "ACTIVA" },
        { id: 2, titulo: "Oferta: 2x1 Pisco Sour", vigencia: "15/06/2026", estado: "ACTIVA" },
        { id: 3, titulo: "Especial Domingo Familiar", vigencia: "10/04/2026", estado: "VENCIDA" }
    ],
    comentarios: [
        { id: 1, fecha: "12/05/2026", cliente: "Ana López", estrellas: 5, texto: "¡El Rocoto Relleno es espectacular! Un sabor único..." },
        { id: 2, fecha: "13/05/2026", cliente: "Carlos Dávila", estrellas: 4, texto: "El Adobo estuvo bien, pero el servicio fue algo lento." }
    ],
    usuarios: [
        { id: 1, nombre: "Administrador Principal", email: "admin@consabor.pe", rol: "ADMIN", estado: "Activo" },
        { id: 2, nombre: "Encargado de Turno", email: "staff@consabor.pe", rol: "STAFF", estado: "Activo" }
    ],
    filtroTextoPlatillo: "",
    filtroCategoriaPlatillo: "TODAS",
    pestanaOfertaActiva: "ACTIVA",
    filtroTextoUsuario: "",
    filtroRolUsuario: "TODOS"
};

let modalPlatilloInstancia = null;
let modalOfertaInstancia = null;
let modalUsuarioInstancia = null;

document.addEventListener("DOMContentLoaded", async () => {
    verificarSesionYMostrarUsuario();
    inicializarModales();
    configurarNavegacionYEventos();
    renderizarOfertas();
    renderizarComentarios();
    renderizarUsuarios();
    await cargarPlatillosDesdeBackend();
});

function verificarSesionYMostrarUsuario() {
    const rawSession = sessionStorage.getItem(SESSION_KEY);
    const nombreDisplay = document.getElementById("adminNombreDisplay");

    if (!rawSession) {
        if (nombreDisplay) nombreDisplay.textContent = "Administrador";
        return;
    }

    try {
        const sesion = JSON.parse(rawSession);
        if (nombreDisplay && sesion?.nombre) {
            nombreDisplay.textContent = sesion.nombre;
        }
    } catch {
        if (nombreDisplay) nombreDisplay.textContent = "Administrador";
    }
}

function inicializarModales() {
    const elPlatillo = document.getElementById("modalPlatillo");
    const elOferta = document.getElementById("modalOferta");
    const elUsuario = document.getElementById("modalUsuario");

    if (elPlatillo && window.bootstrap) modalPlatilloInstancia = new bootstrap.Modal(elPlatillo);
    if (elOferta && window.bootstrap) modalOfertaInstancia = new bootstrap.Modal(elOferta);
    if (elUsuario && window.bootstrap) modalUsuarioInstancia = new bootstrap.Modal(elUsuario);
}

function configurarNavegacionYEventos() {
    const btnSalir = document.getElementById("btnCerrarSesion");
    if (btnSalir) {
        btnSalir.addEventListener("click", () => {
            sessionStorage.removeItem(SESSION_KEY);
            window.location.href = "admin-login.html";
        });
    }

    const btnToggleSidebar = document.getElementById("btnToggleSidebar");
    const sidebar = document.getElementById("panelSidebar");
    if (btnToggleSidebar && sidebar) {
        btnToggleSidebar.addEventListener("click", () => {
            sidebar.classList.toggle("is-open");
        });
    }

    document.querySelectorAll('.sidebar-nav a[data-nav-section]').forEach((enlace) => {
        enlace.addEventListener("click", () => {
            document.querySelectorAll('.sidebar-nav .nav-item-btn').forEach((item) => {
                item.classList.remove("is-active");
            });
            enlace.classList.add("is-active");
            if (sidebar) sidebar.classList.remove("is-open");
        });
    });

    // Platillos
    const inputBuscarPlatillo = document.getElementById("inputBuscarPlatillo");
    const selectCategoria = document.getElementById("selectFiltroCategoria");
    if (inputBuscarPlatillo) {
        inputBuscarPlatillo.addEventListener("input", (e) => {
            estadoPanel.filtroTextoPlatillo = e.target.value.trim().toLowerCase();
            renderizarPlatillos();
        });
    }
    if (selectCategoria) {
        selectCategoria.addEventListener("change", (e) => {
            estadoPanel.filtroCategoriaPlatillo = e.target.value;
            renderizarPlatillos();
        });
    }
    const btnNuevoPlatillo = document.getElementById("btnAbrirModalPlatillo");
    if (btnNuevoPlatillo) btnNuevoPlatillo.addEventListener("click", () => abrirModalPlatillo());
    const formPlatillo = document.getElementById("formPlatillo");
    if (formPlatillo) formPlatillo.addEventListener("submit", guardarPlatillo);

    // Ofertas
    document.querySelectorAll(".oferta-tab-btn").forEach((tab) => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".oferta-tab-btn").forEach((t) => t.classList.remove("is-active"));
            tab.classList.add("is-active");
            estadoPanel.pestanaOfertaActiva = tab.dataset.ofertaTab;
            renderizarOfertas();
        });
    });
    const btnNuevaOferta = document.getElementById("btnAbrirModalOferta");
    if (btnNuevaOferta) btnNuevaOferta.addEventListener("click", () => abrirModalOferta());
    const formOferta = document.getElementById("formOferta");
    if (formOferta) formOferta.addEventListener("submit", guardarOferta);

    // Usuarios y Roles
    const inputBuscarUsuario = document.getElementById("inputBuscarUsuario");
    const selectRol = document.getElementById("selectFiltroRol");
    if (inputBuscarUsuario) {
        inputBuscarUsuario.addEventListener("input", (e) => {
            estadoPanel.filtroTextoUsuario = e.target.value.trim().toLowerCase();
            renderizarUsuarios();
        });
    }
    if (selectRol) {
        selectRol.addEventListener("change", (e) => {
            estadoPanel.filtroRolUsuario = e.target.value;
            renderizarUsuarios();
        });
    }
    const btnNuevoUsuario = document.getElementById("btnAbrirModalUsuario");
    if (btnNuevoUsuario) btnNuevoUsuario.addEventListener("click", () => abrirModalUsuario());
    const formUsuario = document.getElementById("formUsuario");
    if (formUsuario) formUsuario.addEventListener("submit", guardarUsuario);
}

function renderizarTodo() {
    renderizarPlatillos();
    renderizarOfertas();
    renderizarComentarios();
    renderizarUsuarios();
}

/* =========================================================
   PLATILLOS (CONECTADO A /api/platos)
   ========================================================= */
function formatearCategoriaLabel(categoria) {
    const mapa = {
        entrada: "Entradas",
        fondo: "Platos de Fondo",
        postre: "Postres",
        bebida: "Bebidas"
    };
    const clave = String(categoria || "").trim().toLowerCase();
    return mapa[clave] || categoria || "Sin categoría";
}

function normalizarPlatoBackend(plato) {
    const disponible = Boolean(plato.disponible);
    const categoriaRaw = String(plato.categoria || "").trim().toLowerCase();
    return {
        id: plato.id,
        codigo: String(plato.id ?? ""),
        nombre: plato.nombre || "",
        descripcion: plato.descripcion || "",
        categoria: categoriaRaw,
        categoriaLabel: formatearCategoriaLabel(categoriaRaw),
        precio: Number(plato.precio ?? 0),
        imagenUrl: plato.imagenUrl || "",
        disponible,
        estado: disponible ? "Activo" : "Inactivo"
    };
}

async function cargarPlatillosDesdeBackend() {
    const tbody = document.getElementById("tbodyPlatillos");
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">
                    Cargando platillos desde la base de datos...
                </td>
            </tr>`;
    }

    try {
        const resp = await fetch(API_ENDPOINTS.platillos, {
            credentials: "include",
            headers: { "Accept": "application/json" }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        estadoPanel.platillos = Array.isArray(data) ? data.map(normalizarPlatoBackend) : [];
        renderizarPlatillos();
    } catch (err) {
        console.error("Error cargando platillos:", err);
        estadoPanel.platillos = [];
        renderizarPlatillos();
        mostrarAlertaGlobal("No se pudieron cargar los platillos desde el servidor.", "danger");
    }
}

function renderizarPlatillos() {
    const tbody = document.getElementById("tbodyPlatillos");
    if (!tbody) return;

    const filtrados = estadoPanel.platillos.filter((plato) => {
        const coincideTexto =
            !estadoPanel.filtroTextoPlatillo ||
            plato.nombre.toLowerCase().includes(estadoPanel.filtroTextoPlatillo) ||
            (plato.descripcion || "").toLowerCase().includes(estadoPanel.filtroTextoPlatillo) ||
            String(plato.id ?? "").toLowerCase().includes(estadoPanel.filtroTextoPlatillo) ||
            plato.categoriaLabel.toLowerCase().includes(estadoPanel.filtroTextoPlatillo);

        const coincideCategoria =
            estadoPanel.filtroCategoriaPlatillo === "TODAS" ||
            plato.categoria === estadoPanel.filtroCategoriaPlatillo;

        return coincideTexto && coincideCategoria;
    });

    if (filtrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    No se encontraron platillos con los filtros actuales.
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = filtrados.map((plato) => {
        const claseEstado = plato.estado === "Activo" ? "estado-activo" : "estado-inactivo";
        const precioFormateado = `S/. ${Number(plato.precio).toFixed(2)}`;
        const descTexto = plato.descripcion && plato.descripcion.trim()
            ? plato.descripcion
            : "—";

        return `
            <tr>
                <td>${escaparHtml(plato.id)}</td>
                <td>${escaparHtml(plato.nombre)}</td>
                <td>${escaparHtml(descTexto)}</td>
                <td>${escaparHtml(plato.categoriaLabel)}</td>
                <td>${precioFormateado}</td>
                <td><span class="estado-badge ${claseEstado}">${escaparHtml(plato.estado)}</span></td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn-tabla-editar" onclick="abrirModalPlatillo(${plato.id})">Editar</button>
                    <button type="button" class="btn-tabla-eliminar" onclick="eliminarPlatillo(${plato.id})">Eliminar</button>
                </td>
            </tr>`;
    }).join("");
}

function abrirModalPlatillo(id = null) {
    const form = document.getElementById("formPlatillo");
    const tituloModal = document.getElementById("modalPlatilloLabel");
    const inputCodigo = document.getElementById("platilloCodigo");
    const inputDescripcion = document.getElementById("platilloDescripcion");
    if (form) form.reset();
    document.getElementById("platilloId").value = "";

    if (inputCodigo) {
        inputCodigo.required = false;
        inputCodigo.disabled = true;
    }

    if (id !== null) {
        const plato = estadoPanel.platillos.find((item) => item.id === id);
        if (!plato) return;
        tituloModal.textContent = "Editar Platillo";
        document.getElementById("platilloId").value = plato.id;
        if (inputCodigo) inputCodigo.value = String(plato.id ?? "");
        document.getElementById("platilloNombre").value = plato.nombre;
        if (inputDescripcion) inputDescripcion.value = plato.descripcion || "";
        document.getElementById("platilloCategoria").value = plato.categoria || "entrada";
        document.getElementById("platilloPrecio").value = plato.precio;
        document.getElementById("platilloEstado").value = plato.estado;
    } else {
        tituloModal.textContent = "Añadir Nuevo Platillo";
        if (inputCodigo) inputCodigo.value = "Automático";
        if (inputDescripcion) inputDescripcion.value = "";
        document.getElementById("platilloCategoria").value = "entrada";
        document.getElementById("platilloEstado").value = "Activo";
    }

    if (modalPlatilloInstancia) modalPlatilloInstancia.show();
}

async function guardarPlatillo(event) {
    event.preventDefault();
    const idVal = document.getElementById("platilloId").value;
    const nombre = document.getElementById("platilloNombre").value.trim();
    const inputDescripcion = document.getElementById("platilloDescripcion");
    const descripcionInput = inputDescripcion ? inputDescripcion.value.trim() : "";
    const categoria = document.getElementById("platilloCategoria").value;
    const precio = parseFloat(document.getElementById("platilloPrecio").value);
    const estado = document.getElementById("platilloEstado").value;

    if (!nombre || Number.isNaN(precio) || precio < 0) {
        mostrarAlertaGlobal("Completa un nombre válido y un precio mayor o igual a 0.", "warning");
        return;
    }

    const esEdicion = Boolean(idVal);
    const platoOriginal = esEdicion
        ? estadoPanel.platillos.find((item) => item.id === Number(idVal))
        : null;

    // Al editar: si el usuario no escribió nada y antes tenía descripción, conserva la anterior;
    // si modificó el texto, envía el nuevo valor.
    const descripcionFinal = esEdicion
        ? (descripcionInput !== "" ? descripcionInput : (platoOriginal?.descripcion || ""))
        : descripcionInput;

    const payload = {
        nombre,
        descripcion: descripcionFinal,
        categoria,
        precio,
        disponible: estado === "Activo"
    };

    const url = esEdicion ? `${API_ENDPOINTS.platillos}/${Number(idVal)}` : API_ENDPOINTS.platillos;
    const method = esEdicion ? "PUT" : "POST";

    try {
        const resp = await fetch(url, {
            method,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        });
        if (!resp.ok) {
            const detalle = await resp.text();
            throw new Error(detalle || `HTTP ${resp.status}`);
        }

        await cargarPlatillosDesdeBackend();
        mostrarAlertaGlobal(
            esEdicion ? "Platillo actualizado correctamente." : "Platillo agregado a la carta.",
            "success"
        );
        if (modalPlatilloInstancia) modalPlatilloInstancia.hide();
    } catch (err) {
        console.error("Error guardando platillo:", err);
        mostrarAlertaGlobal("No se pudo guardar el platillo en la base de datos.", "danger");
    }
}

async function eliminarPlatillo(id) {
    try {
        const resp = await fetch(`${API_ENDPOINTS.platillos}/${id}`, {
            method: "DELETE",
            credentials: "include"
        });
        if (!resp.ok) {
            const detalle = await resp.text();
            throw new Error(detalle || `HTTP ${resp.status}`);
        }

        await cargarPlatillosDesdeBackend();
        mostrarAlertaGlobal("Platillo eliminado.", "warning");
    } catch (err) {
        console.error("Error eliminando platillo:", err);
        mostrarAlertaGlobal(
            "No se pudo eliminar el platillo (puede estar vinculado a una oferta o comentario).",
            "danger"
        );
    }
}

/* =========================================================
   OFERTAS
   ========================================================= */
function renderizarOfertas() {
    const contenedor = document.getElementById("contenedorOfertas");
    if (!contenedor) return;

    const lista = estadoPanel.ofertas.filter((of) => of.estado === estadoPanel.pestanaOfertaActiva);

    if (lista.length === 0) {
        contenedor.innerHTML = `
            <div class="col-12">
                <div class="oferta-card-item text-muted small">
                    No hay ofertas en esta pestaña por el momento.
                </div>
            </div>`;
        return;
    }

    contenedor.innerHTML = lista.map((oferta) => `
        <div class="col-12 col-md-6">
            <div class="oferta-card-item">
                <div class="oferta-card-title">${escaparHtml(oferta.titulo)}</div>
                <div class="oferta-card-meta">
                    <span>Válido hasta: ${escaparHtml(oferta.vigencia)}</span>
                    <div class="d-flex gap-1">
                        <button type="button" class="btn-tabla-editar" onclick="abrirModalOferta(${oferta.id})">Editar</button>
                        <button type="button" class="btn-tabla-eliminar" onclick="eliminarOferta(${oferta.id})">Eliminar</button>
                    </div>
                </div>
            </div>
        </div>
    `).join("");
}

function abrirModalOferta(id = null) {
    const form = document.getElementById("formOferta");
    const tituloModal = document.getElementById("modalOfertaLabel");
    if (form) form.reset();
    document.getElementById("ofertaId").value = "";

    if (id !== null) {
        const oferta = estadoPanel.ofertas.find((item) => item.id === id);
        if (!oferta) return;
        tituloModal.textContent = "Editar Oferta";
        document.getElementById("ofertaId").value = oferta.id;
        document.getElementById("ofertaTitulo").value = oferta.titulo;
        document.getElementById("ofertaVigencia").value = oferta.vigencia;
        document.getElementById("ofertaEstado").value = oferta.estado;
    } else {
        tituloModal.textContent = "Nueva Oferta";
        document.getElementById("ofertaEstado").value = estadoPanel.pestanaOfertaActiva;
    }

    if (modalOfertaInstancia) modalOfertaInstancia.show();
}

function guardarOferta(event) {
    event.preventDefault();
    const idVal = document.getElementById("ofertaId").value;
    const titulo = document.getElementById("ofertaTitulo").value.trim();
    const vigencia = document.getElementById("ofertaVigencia").value.trim();
    const estado = document.getElementById("ofertaEstado").value;

    if (!titulo || !vigencia) return;

    if (idVal) {
        const idNum = Number(idVal);
        estadoPanel.ofertas = estadoPanel.ofertas.map((of) =>
            of.id === idNum ? { ...of, titulo, vigencia, estado } : of
        );
        mostrarAlertaGlobal("Oferta actualizada.", "success");
    } else {
        estadoPanel.ofertas.push({ id: Date.now(), titulo, vigencia, estado });
        mostrarAlertaGlobal("Oferta creada.", "success");
    }

    estadoPanel.pestanaOfertaActiva = estado;
    document.querySelectorAll(".oferta-tab-btn").forEach((tab) => {
        tab.classList.toggle("is-active", tab.dataset.ofertaTab === estado);
    });

    renderizarOfertas();
    if (modalOfertaInstancia) modalOfertaInstancia.hide();
}

function eliminarOferta(id) {
    estadoPanel.ofertas = estadoPanel.ofertas.filter((of) => of.id !== id);
    renderizarOfertas();
    mostrarAlertaGlobal("Oferta eliminada.", "warning");
}

/* =========================================================
   COMENTARIOS
   ========================================================= */
function renderizarComentarios() {
    const tbody = document.getElementById("tbodyComentarios");
    if (!tbody) return;

    if (estadoPanel.comentarios.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    No hay reseñas pendientes de moderación.
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = estadoPanel.comentarios.map((item) => {
        const llenas = "★".repeat(Math.max(0, Math.min(5, Number(item.estrellas) || 0)));
        const vacias = "☆".repeat(Math.max(0, 5 - llenas.length));

        return `
            <tr>
                <td class="text-nowrap">${escaparHtml(item.fecha)}</td>
                <td class="text-nowrap">${escaparHtml(item.cliente)}</td>
                <td><span class="estrellas-doradas">${llenas}${vacias}</span></td>
                <td>${escaparHtml(item.texto)}</td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn-aprobar-resena" onclick="moderarComentario(${item.id}, 'APROBADO')">Aprobar / Visto Bueno</button>
                    <button type="button" class="btn-rechazar-resena" onclick="moderarComentario(${item.id}, 'RECHAZADO')">Rechazar</button>
                </td>
            </tr>`;
    }).join("");
}

function moderarComentario(id, accion) {
    estadoPanel.comentarios = estadoPanel.comentarios.filter((item) => item.id !== id);
    renderizarComentarios();
    const mensaje = accion === "APROBADO"
        ? "Reseña aprobada para mostrarse en el sitio."
        : "Reseña rechazada y removida de pendientes.";
    mostrarAlertaGlobal(mensaje, accion === "APROBADO" ? "success" : "secondary");
}

/* =========================================================
   USUARIOS Y ROLES
   ========================================================= */
function renderizarUsuarios() {
    const tbody = document.getElementById("tbodyUsuarios");
    if (!tbody) return;

    const filtrados = estadoPanel.usuarios.filter((usr) => {
        const coincideTexto =
            !estadoPanel.filtroTextoUsuario ||
            usr.nombre.toLowerCase().includes(estadoPanel.filtroTextoUsuario) ||
            usr.email.toLowerCase().includes(estadoPanel.filtroTextoUsuario);

        const coincideRol =
            estadoPanel.filtroRolUsuario === "TODOS" ||
            usr.rol === estadoPanel.filtroRolUsuario;

        return coincideTexto && coincideRol;
    });

    if (filtrados.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    No se encontraron usuarios con ese criterio.
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = filtrados.map((usr) => {
        const claseRol = usr.rol === "ADMIN" ? "rol-admin" : "rol-staff";
        const claseEstado = usr.estado === "Activo" ? "estado-activo" : "estado-inactivo";

        return `
            <tr>
                <td>${escaparHtml(usr.nombre)}</td>
                <td>${escaparHtml(usr.email)}</td>
                <td><span class="rol-badge ${claseRol}">${escaparHtml(usr.rol)}</span></td>
                <td><span class="estado-badge ${claseEstado}">${escaparHtml(usr.estado)}</span></td>
                <td class="text-end text-nowrap">
                    <button type="button" class="btn-tabla-editar" onclick="abrirModalUsuario(${usr.id})">Editar</button>
                    <button type="button" class="btn-tabla-eliminar" onclick="eliminarUsuario(${usr.id})">Eliminar</button>
                </td>
            </tr>`;
    }).join("");
}

function abrirModalUsuario(id = null) {
    const form = document.getElementById("formUsuario");
    const tituloModal = document.getElementById("modalUsuarioLabel");
    const inputPass = document.getElementById("usuarioPassword");
    if (form) form.reset();
    document.getElementById("usuarioId").value = "";

    if (id !== null) {
        const usr = estadoPanel.usuarios.find((item) => item.id === id);
        if (!usr) return;
        tituloModal.textContent = "Editar Usuario y Rol";
        document.getElementById("usuarioId").value = usr.id;
        document.getElementById("usuarioNombre").value = usr.nombre;
        document.getElementById("usuarioEmail").value = usr.email;
        document.getElementById("usuarioRol").value = usr.rol;
        document.getElementById("usuarioEstado").value = usr.estado;
        if (inputPass) inputPass.required = false;
    } else {
        tituloModal.textContent = "Nuevo Usuario";
        document.getElementById("usuarioRol").value = "STAFF";
        document.getElementById("usuarioEstado").value = "Activo";
        if (inputPass) inputPass.required = true;
    }

    if (modalUsuarioInstancia) modalUsuarioInstancia.show();
}

function guardarUsuario(event) {
    event.preventDefault();
    const idVal = document.getElementById("usuarioId").value;
    const nombre = document.getElementById("usuarioNombre").value.trim();
    const email = document.getElementById("usuarioEmail").value.trim();
    const password = document.getElementById("usuarioPassword").value;
    const rol = document.getElementById("usuarioRol").value;
    const estado = document.getElementById("usuarioEstado").value;

    if (!nombre || !email) return;

    if (idVal) {
        const idNum = Number(idVal);
        estadoPanel.usuarios = estadoPanel.usuarios.map((usr) =>
            usr.id === idNum
                ? { ...usr, nombre, email, rol, estado, ...(password ? { password } : {}) }
                : usr
        );
        mostrarAlertaGlobal("Usuario y rol actualizados.", "success");
    } else {
        estadoPanel.usuarios.push({ id: Date.now(), nombre, email, password, rol, estado });
        mostrarAlertaGlobal("Usuario registrado correctamente.", "success");
    }

    renderizarUsuarios();
    if (modalUsuarioInstancia) modalUsuarioInstancia.hide();
}

function eliminarUsuario(id) {
    estadoPanel.usuarios = estadoPanel.usuarios.filter((usr) => usr.id !== id);
    renderizarUsuarios();
    mostrarAlertaGlobal("Usuario eliminado.", "warning");
}

/* =========================================================
   UTILIDADES
   ========================================================= */
function mostrarAlertaGlobal(mensaje, tipo = "info") {
    const alerta = document.getElementById("panelAlertaGlobal");
    if (!alerta) return;

    alerta.textContent = mensaje;
    alerta.className = `alert alert-${tipo} mb-4 rounded-0`;

    clearTimeout(alerta._timeout);
    alerta._timeout = setTimeout(() => {
        alerta.className = "alert d-none mb-4 rounded-0";
    }, 3200);
}

function escaparHtml(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}