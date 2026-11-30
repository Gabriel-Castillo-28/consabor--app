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
    ofertas: [],
    comentarios: [],
    usuarios: [],
    filtroTextoPlatillo: "",
    filtroCategoriaPlatillo: "TODAS",
    pestanaOfertaActiva: "ACTIVA",
    pestanaComentarioActiva: "pendiente",
    filtroTextoUsuario: "",
    filtroRolUsuario: "TODOS"
};

let modalPlatilloInstancia = null;
let modalOfertaInstancia = null;
let modalUsuarioInstancia = null;

document.addEventListener("DOMContentLoaded", async () => {
    await cargarPlatillosDesdeBackend();
    await cargarOfertasDesdeBackend();
    await cargarComentariosDesdeBackend();
    await cargarUsuariosDesdeBackend();
    verificarSesionYMostrarUsuario();
    inicializarModales();
    configurarNavegacionYEventos();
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

    // Alternar visibilidad de campos de contraseña (ojito)
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const inputId = btn.dataset.togglePassword;
            const input = document.getElementById(inputId);
            const icon = btn.querySelector("i");
            if (!input) return;

            const esOculto = input.type === "password";
            input.type = esOculto ? "text" : "password";

            if (icon) {
                icon.classList.toggle("fa-eye", !esOculto);
                icon.classList.toggle("fa-eye-slash", esOculto);
            }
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

    // Ofertas (solo pestañas de la sección de ofertas)
    document.querySelectorAll('#seccion-ofertas .oferta-tab-btn[data-oferta-tab]').forEach((tab) => {
        tab.addEventListener("click", () => {
            document.querySelectorAll('#seccion-ofertas .oferta-tab-btn[data-oferta-tab]').forEach((t) => {
                t.classList.remove("is-active");
            });
            tab.classList.add("is-active");
            estadoPanel.pestanaOfertaActiva = tab.dataset.ofertaTab;
            renderizarOfertas();
        });
    });

    const btnNuevaOferta = document.getElementById("btnAbrirModalOferta");
    if (btnNuevaOferta) btnNuevaOferta.addEventListener("click", () => abrirModalOferta());
    const formOferta = document.getElementById("formOferta");
    if (formOferta) formOferta.addEventListener("submit", guardarOferta);

    // Comentarios (3 pestañas: pendiente, aprobado, rechazado)
    document.querySelectorAll(".comentario-tab-btn").forEach((tab) => {
        tab.addEventListener("click", async () => {
            document.querySelectorAll(".comentario-tab-btn").forEach((t) => t.classList.remove("is-active"));
            tab.classList.add("is-active");
            estadoPanel.pestanaComentarioActiva = tab.dataset.comentarioTab;
            actualizarTituloComentarios();
            await cargarComentariosDesdeBackend();
        });
    });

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
                <td colspan="7" class="text-center text-muted py-4">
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
    const plato = estadoPanel.platillos.find((item) => item.id === id);
    const nombrePlato = plato?.nombre ? `"${plato.nombre}"` : `el platillo #${id}`;

    const confirmado = window.confirm(
        `¿Estás seguro de que deseas eliminar ${nombrePlato}? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;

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
   OFERTAS (CONECTADO A /api/ofertas)
   ========================================================= */
function formatearFechaISOaPeru(fechaIso) {
    if (!fechaIso) return "";
    const soloFecha = String(fechaIso).slice(0, 10);
    const partes = soloFecha.split("-");
    if (partes.length !== 3) return fechaIso;
    const [anio, mes, dia] = partes;
    return `${dia}/${mes}/${anio}`;
}

function obtenerHoyISO() {
    const hoy = new Date();
    const y = hoy.getFullYear();
    const m = String(hoy.getMonth() + 1).padStart(2, "0");
    const d = String(hoy.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function normalizarOfertaBackend(oferta) {
    const fechaInicioIso = oferta.fechaInicio ? String(oferta.fechaInicio).slice(0, 10) : "";
    const fechaFinIso = oferta.fechaFin ? String(oferta.fechaFin).slice(0, 10) : "";
    const estaActivaFlag = Boolean(oferta.activa);
    const estaVencidaPorFecha = fechaFinIso ? fechaFinIso < obtenerHoyISO() : false;
    const estadoCalculado = (estaActivaFlag && !estaVencidaPorFecha) ? "ACTIVA" : "VENCIDA";

    const platoObj = oferta.plato && typeof oferta.plato === "object" ? oferta.plato : null;
    const platoId = platoObj?.id ?? oferta.platoId ?? "";
    const platoNombre = platoObj?.nombre ?? "";

    return {
        id: oferta.id,
        titulo: oferta.titulo || "",
        descripcion: oferta.descripcion || "",
        precioOferta: Number(oferta.precioOferta ?? 0),
        platoId: platoId !== "" ? Number(platoId) : "",
        platoNombre,
        fechaInicio: fechaInicioIso,
        fechaFin: fechaFinIso,
        vigenciaFormateada: formatearFechaISOaPeru(fechaFinIso),
        activa: estaActivaFlag,
        estado: estadoCalculado
    };
}

async function cargarOfertasDesdeBackend() {
    const contenedor = document.getElementById("contenedorOfertas");
    if (contenedor) {
        contenedor.innerHTML = `
            <div class="col-12">
                <div class="oferta-card-item text-muted small">
                    Cargando ofertas desde la base de datos...
                </div>
            </div>`;
    }

    try {
        const resp = await fetch(API_ENDPOINTS.ofertas, {
            credentials: "include",
            headers: { "Accept": "application/json" }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        estadoPanel.ofertas = Array.isArray(data) ? data.map(normalizarOfertaBackend) : [];
        renderizarOfertas();
    } catch (err) {
        console.error("Error cargando ofertas:", err);
        estadoPanel.ofertas = [];
        renderizarOfertas();
        mostrarAlertaGlobal("No se pudieron cargar las ofertas desde el servidor.", "danger");
    }
}

function poblarSelectPlatillosOferta(platoIdSeleccionado = "") {
    const select = document.getElementById("ofertaPlatoId");
    if (!select) return;

    const opciones = [`<option value="">Selecciona un platillo...</option>`];
    estadoPanel.platillos.forEach((plato) => {
        const precioTxt = `S/. ${Number(plato.precio).toFixed(2)}`;
        opciones.push(
            `<option value="${escaparHtml(plato.id)}">${escaparHtml(plato.nombre)} (${precioTxt})</option>`
        );
    });

    select.innerHTML = opciones.join("");
    if (platoIdSeleccionado !== "" && platoIdSeleccionado !== null && platoIdSeleccionado !== undefined) {
        select.value = String(platoIdSeleccionado);
    }
}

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

    contenedor.innerHTML = lista.map((oferta) => {
        const precioTexto = `S/. ${Number(oferta.precioOferta).toFixed(2)}`;
        const vigenciaTexto = oferta.vigenciaFormateada
            ? `Válido hasta: ${oferta.vigenciaFormateada}`
            : "Sin fecha límite";

        return `
            <div class="col-12 col-md-6">
                <div class="oferta-card-item">
                    <div class="oferta-card-title">${escaparHtml(oferta.titulo)}</div>
                    <div class="oferta-card-precio">${precioTexto}</div>
                    <div class="oferta-card-meta">
                        <span>${escaparHtml(vigenciaTexto)}</span>
                        <div class="d-flex gap-1">
                            <button type="button" class="btn-tabla-editar" onclick="abrirModalOferta(${oferta.id})">Editar</button>
                            <button type="button" class="btn-tabla-eliminar" onclick="eliminarOferta(${oferta.id})">Eliminar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join("");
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
        poblarSelectPlatillosOferta(oferta.platoId);
        document.getElementById("ofertaPrecio").value = oferta.precioOferta;
        document.getElementById("ofertaFechaInicio").value = oferta.fechaInicio;
        document.getElementById("ofertaFechaFin").value = oferta.fechaFin;
        document.getElementById("ofertaEstado").value = oferta.estado;
        document.getElementById("ofertaDescripcion").value = oferta.descripcion || "";
    } else {
        tituloModal.textContent = "Nueva Oferta";
        poblarSelectPlatillosOferta("");
        const hoy = obtenerHoyISO();
        document.getElementById("ofertaFechaInicio").value = hoy;
        document.getElementById("ofertaFechaFin").value = hoy;
        document.getElementById("ofertaEstado").value = estadoPanel.pestanaOfertaActiva;
        document.getElementById("ofertaDescripcion").value = "";
    }

    if (modalOfertaInstancia) modalOfertaInstancia.show();
}

async function guardarOferta(event) {
    event.preventDefault();
    const idVal = document.getElementById("ofertaId").value;
    const titulo = document.getElementById("ofertaTitulo").value.trim();
    const platoId = Number(document.getElementById("ofertaPlatoId").value);
    const precioOferta = parseFloat(document.getElementById("ofertaPrecio").value);
    const fechaInicio = document.getElementById("ofertaFechaInicio").value;
    const fechaFin = document.getElementById("ofertaFechaFin").value;
    const estado = document.getElementById("ofertaEstado").value;
    const descripcion = document.getElementById("ofertaDescripcion").value.trim();

    if (!titulo || !platoId || Number.isNaN(precioOferta) || precioOferta < 0 || !fechaInicio || !fechaFin) {
        mostrarAlertaGlobal("Completa todos los campos obligatorios de la oferta.", "warning");
        return;
    }

    if (fechaFin < fechaInicio) {
        mostrarAlertaGlobal("La fecha de fin no puede ser menor que la fecha de inicio.", "warning");
        return;
    }

    const esEdicion = Boolean(idVal);
    const payload = {
        titulo,
        descripcion: descripcion || null,
        precioOferta,
        plato: { id: platoId },
        fechaInicio,
        fechaFin,
        activa: estado === "ACTIVA"
    };

    const url = esEdicion ? `${API_ENDPOINTS.ofertas}/${Number(idVal)}` : API_ENDPOINTS.ofertas;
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
            const errJson = await resp.json().catch(() => null);
            throw new Error(errJson?.error || `HTTP ${resp.status}`);
        }

        await cargarOfertasDesdeBackend();

        const pestanaDestino = (estado === "ACTIVA" && fechaFin >= obtenerHoyISO()) ? "ACTIVA" : "VENCIDA";
        estadoPanel.pestanaOfertaActiva = pestanaDestino;
        document.querySelectorAll(".oferta-tab-btn").forEach((tab) => {
            tab.classList.toggle("is-active", tab.dataset.ofertaTab === pestanaDestino);
        });
        renderizarOfertas();

        mostrarAlertaGlobal(
            esEdicion ? "Oferta actualizada correctamente." : "Oferta creada correctamente.",
            "success"
        );
        if (modalOfertaInstancia) modalOfertaInstancia.hide();
    } catch (err) {
        console.error("Error guardando oferta:", err);
        mostrarAlertaGlobal(err.message || "No se pudo guardar la oferta.", "danger");
    }
}

async function eliminarOferta(id) {
    const oferta = estadoPanel.ofertas.find((item) => item.id === id);
    const tituloOferta = oferta?.titulo ? `"${oferta.titulo}"` : `la oferta #${id}`;

    const confirmado = window.confirm(
        `¿Estás seguro de que deseas eliminar ${tituloOferta}? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;

    try {
        const resp = await fetch(`${API_ENDPOINTS.ofertas}/${id}`, {
            method: "DELETE",
            credentials: "include"
        });
        if (!resp.ok) {
            const errJson = await resp.json().catch(() => null);
            throw new Error(errJson?.error || `HTTP ${resp.status}`);
        }

        await cargarOfertasDesdeBackend();
        mostrarAlertaGlobal("Oferta eliminada.", "warning");
    } catch (err) {
        console.error("Error eliminando oferta:", err);
        mostrarAlertaGlobal(err.message || "No se pudo eliminar la oferta.", "danger");
    }
}

/* =========================================================
   COMENTARIOS (CONECTADO A /api/comentarios)
   ========================================================= */
function formatearFechaComentario(fechaRaw) {
    if (!fechaRaw) return "—";
    const fechaObj = new Date(fechaRaw);
    if (Number.isNaN(fechaObj.getTime())) {
        return String(fechaRaw).slice(0, 10);
    }
    const d = String(fechaObj.getDate()).padStart(2, "0");
    const m = String(fechaObj.getMonth() + 1).padStart(2, "0");
    const y = fechaObj.getFullYear();
    return `${d}/${m}/${y}`;
}

function normalizarComentarioBackend(item) {
    return {
        id: item.id,
        fecha: formatearFechaComentario(item.fecha),
        cliente: item.nombreCliente || "Cliente",
        estrellas: Number(item.calificacion ?? 0),
        texto: item.texto ?? "",
        estado: String(item.estado || "pendiente").toLowerCase()
    };
}

function actualizarTituloComentarios() {
    const tituloEl = document.getElementById("tituloSeccionComentarios");
    if (!tituloEl) return;

    const titulos = {
        pendiente: "Moderación de Reseñas Pendientes",
        aprobado: "Reseñas Aprobadas",
        rechazado: "Reseñas Rechazadas"
    };
    tituloEl.textContent = titulos[estadoPanel.pestanaComentarioActiva] || "Moderación de Reseñas";
}

async function cargarComentariosDesdeBackend() {
    const tbody = document.getElementById("tbodyComentarios");
    actualizarTituloComentarios();

    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    Cargando comentarios desde la base de datos...
                </td>
            </tr>`;
    }

    const estadoFiltro = estadoPanel.pestanaComentarioActiva || "pendiente";

    try {
        const resp = await fetch(`${API_ENDPOINTS.comentarios}?estado=${encodeURIComponent(estadoFiltro)}`, {
            credentials: "include",
            headers: { "Accept": "application/json" }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        estadoPanel.comentarios = Array.isArray(data) ? data.map(normalizarComentarioBackend) : [];
        renderizarComentarios();
    } catch (err) {
        console.error("Error cargando comentarios:", err);
        estadoPanel.comentarios = [];
        renderizarComentarios();
        mostrarAlertaGlobal("No se pudieron cargar los comentarios desde el servidor.", "danger");
    }
}

function renderizarAccionesComentario(id, estadoActual) {
    if (estadoActual === "pendiente") {
        return `
            <button type="button" class="btn-aprobar-resena" onclick="moderarComentario(${id}, 'aprobado')">Aprobar / Visto Bueno</button>
            <button type="button" class="btn-rechazar-resena" onclick="moderarComentario(${id}, 'rechazado')">Rechazar</button>
        `;
    }

    if (estadoActual === "aprobado") {
        return `
            <button type="button" class="btn-rechazar-resena" onclick="moderarComentario(${id}, 'rechazado')">Rechazar</button>
            <button type="button" class="btn-tabla-editar" onclick="moderarComentario(${id}, 'pendiente')">Marcar Pendiente</button>
        `;
    }

    return `
        <button type="button" class="btn-aprobar-resena" onclick="moderarComentario(${id}, 'aprobado')">Aprobar</button>
        <button type="button" class="btn-tabla-editar" onclick="moderarComentario(${id}, 'pendiente')">Marcar Pendiente</button>
    `;
}

function renderizarComentarios() {
    const tbody = document.getElementById("tbodyComentarios");
    if (!tbody) return;

    const mensajesVacios = {
        pendiente: "No hay reseñas pendientes de moderación.",
        aprobado: "No hay reseñas aprobadas por el momento.",
        rechazado: "No hay reseñas rechazadas por el momento."
    };

    if (estadoPanel.comentarios.length === 0) {
        const msg = mensajesVacios[estadoPanel.pestanaComentarioActiva] || "No hay reseñas en esta vista.";
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    ${escaparHtml(msg)}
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
                    ${renderizarAccionesComentario(item.id, item.estado)}
                </td>
            </tr>`;
    }).join("");
}

async function moderarComentario(id, nuevoEstado) {
    try {
        const resp = await fetch(`${API_ENDPOINTS.comentarios}/${id}/estado`, {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (!resp.ok) {
            const errJson = await resp.json().catch(() => null);
            throw new Error(errJson?.error || `HTTP ${resp.status}`);
        }

        await cargarComentariosDesdeBackend();

        const mensajes = {
            aprobado: "Reseña aprobada correctamente.",
            rechazado: "Reseña marcada como rechazada.",
            pendiente: "Reseña devuelta a pendientes."
        };
        const tipoAlerta = nuevoEstado === "aprobado" ? "success" : "secondary";
        mostrarAlertaGlobal(mensajes[nuevoEstado] || "Estado de reseña actualizado.", tipoAlerta);
    } catch (err) {
        console.error("Error actualizando estado de comentario:", err);
        mostrarAlertaGlobal(err.message || "No se pudo actualizar el estado del comentario.", "danger");
    }
}

/* =========================================================
   USUARIOS Y ROLES (CONECTADO A /api/usuarios)
   ========================================================= */
function obtenerEmailAdminSesion() {
    const rawSession = sessionStorage.getItem(SESSION_KEY);
    if (!rawSession) return "";

    try {
        const sesion = JSON.parse(rawSession);
        return sesion?.email || sesion?.correo || "";
    } catch {
        return "";
    }
}

function normalizarUsuarioBackend(usr) {
    const estaActivo = usr.activo !== undefined
        ? Boolean(usr.activo)
        : String(usr.estado || "").toLowerCase() === "activo";

    let rolNombre = "STAFF";
    if (usr.rol) {
        rolNombre = String(usr.rol).toUpperCase();
    } else if (Array.isArray(usr.roles) && usr.roles.length > 0) {
        const primero = usr.roles[0];
        rolNombre = String(typeof primero === "string" ? primero : (primero?.nombre || "STAFF")).toUpperCase();
    }

    return {
        id: usr.id,
        nombre: usr.nombre || "",
        email: usr.email || "",
        rol: rolNombre,
        activo: estaActivo,
        estado: estaActivo ? "Activo" : "Inactivo"
    };
}

async function cargarUsuariosDesdeBackend() {
    const tbody = document.getElementById("tbodyUsuarios");
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    Cargando usuarios desde la base de datos...
                </td>
            </tr>`;
    }

    try {
        const resp = await fetch(API_ENDPOINTS.usuarios, {
            credentials: "include",
            headers: { "Accept": "application/json" }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        estadoPanel.usuarios = Array.isArray(data) ? data.map(normalizarUsuarioBackend) : [];
        renderizarUsuarios();
    } catch (err) {
        console.error("Error cargando usuarios:", err);
        estadoPanel.usuarios = [];
        renderizarUsuarios();
        mostrarAlertaGlobal("No se pudieron cargar los usuarios desde el servidor.", "danger");
    }
}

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
    const inputAdminPass = document.getElementById("adminConfirmPassword");
    if (form) form.reset();
    document.getElementById("usuarioId").value = "";
    if (inputAdminPass) inputAdminPass.value = "";

    // Restablece los campos de contraseña a oculto y el ícono a "ojito" normal
    document.querySelectorAll('#modalUsuario [data-toggle-password]').forEach((btn) => {
        const input = document.getElementById(btn.dataset.togglePassword);
        const icon = btn.querySelector("i");
        if (input) input.type = "password";
        if (icon) {
            icon.classList.remove("fa-eye-slash");
            icon.classList.add("fa-eye");
        }
    });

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

async function guardarUsuario(event) {
    event.preventDefault();
    const idVal = document.getElementById("usuarioId").value;
    const nombre = document.getElementById("usuarioNombre").value.trim();
    const email = document.getElementById("usuarioEmail").value.trim();
    const password = document.getElementById("usuarioPassword").value;
    const rol = document.getElementById("usuarioRol").value;
    const estado = document.getElementById("usuarioEstado").value;
    const inputAdminPass = document.getElementById("adminConfirmPassword");
    const passwordAdmin = inputAdminPass ? inputAdminPass.value : "";
    const emailAdmin = obtenerEmailAdminSesion();

    if (!nombre || !email) {
        mostrarAlertaGlobal("Completa el nombre y correo del usuario.", "warning");
        return;
    }

    if (!idVal && !password) {
        mostrarAlertaGlobal("Ingresa una contraseña para el nuevo usuario.", "warning");
        return;
    }

    if (!passwordAdmin) {
        mostrarAlertaGlobal("Debes ingresar tu contraseña de administrador para confirmar.", "warning");
        return;
    }

    if (!emailAdmin) {
        mostrarAlertaGlobal("No se encontró el correo del administrador en sesión. Inicia sesión nuevamente.", "danger");
        return;
    }

    const esEdicion = Boolean(idVal);
    const payload = {
        nombre,
        email,
        ...(password ? { password } : {}),
        rol,
        activo: estado === "Activo",
        emailAdmin,
        passwordAdmin
    };

    const url = esEdicion ? `${API_ENDPOINTS.usuarios}/${Number(idVal)}` : API_ENDPOINTS.usuarios;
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
            const errJson = await resp.json().catch(() => null);
            throw new Error(errJson?.error || `HTTP ${resp.status}`);
        }

        await cargarUsuariosDesdeBackend();
        mostrarAlertaGlobal(
            esEdicion ? "Usuario y rol actualizados correctamente." : "Usuario registrado correctamente.",
            "success"
        );
        if (modalUsuarioInstancia) modalUsuarioInstancia.hide();
    } catch (err) {
        console.error("Error guardando usuario:", err);
        mostrarAlertaGlobal(err.message || "No se pudo guardar el usuario.", "danger");
    }
}

async function eliminarUsuario(id) {
    const usr = estadoPanel.usuarios.find((item) => item.id === id);
    const nombreUsr = usr?.nombre ? `"${usr.nombre}"` : `el usuario #${id}`;
    const emailAdmin = obtenerEmailAdminSesion();

    if (!emailAdmin) {
        mostrarAlertaGlobal("No se encontró el correo del administrador en sesión. Inicia sesión nuevamente.", "danger");
        return;
    }

    const passwordAdmin = window.prompt(
        `Vas a eliminar a ${nombreUsr}. Ingresa tu contraseña de administrador para confirmar:`
    );
    if (passwordAdmin === null) return;
    if (!passwordAdmin.trim()) {
        mostrarAlertaGlobal("Debes ingresar tu contraseña de administrador para eliminar.", "warning");
        return;
    }

    try {
        const resp = await fetch(`${API_ENDPOINTS.usuarios}/${id}`, {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ emailAdmin, passwordAdmin })
        });

        if (!resp.ok) {
            const errJson = await resp.json().catch(() => null);
            throw new Error(errJson?.error || `HTTP ${resp.status}`);
        }

        await cargarUsuariosDesdeBackend();
        mostrarAlertaGlobal("Usuario eliminado correctamente.", "warning");
    } catch (err) {
        console.error("Error eliminando usuario:", err);
        mostrarAlertaGlobal(err.message || "No se pudo eliminar el usuario.", "danger");
    }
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