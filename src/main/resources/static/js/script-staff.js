const STAFF_PANEL_PAGE = "staff-panel.html";
const STAFF_SESSION_KEY = "staffSession";

document.addEventListener("DOMContentLoaded", () => {
    personalizarMensajeStaff();
});

function personalizarMensajeStaff() {
    const rawSession = sessionStorage.getItem(STAFF_SESSION_KEY);
    const destino = document.getElementById("mensajeProximamente");
    if (!rawSession || !destino) return;

    try {
        const sesion = JSON.parse(rawSession);
        if (sesion?.nombre) {
            destino.textContent = `Hola ${sesion.nombre}, el panel de ${STAFF_PANEL_PAGE} estará disponible próximamente.`;
        }
    } catch {
        // Conserva el mensaje por defecto si la sesión no es un JSON válido
    }
}