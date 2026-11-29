// El disparador exclusivo para menu.html
document.addEventListener("DOMContentLoaded", function() {
    cargarMenuCompleto();
});

function cargarMenuCompleto() {
    // Llamamos al endpoint que trae TODOS los platos
    fetch('http://localhost:8080/api/platos/todos')
        .then(respuesta => respuesta.json())
        .then(platos => {
            // Filtramos y renderizamos cada categoría
            renderizarMenuCategoria(platos, 'entrada', 'menu-entradas');
            renderizarMenuCategoria(platos, 'fondo', 'menu-fondos');
            renderizarMenuCategoria(platos, 'postre', 'menu-postres');
        })
        .catch(error => console.error("Error al cargar el menú:", error));
}

function renderizarMenuCategoria(platos, categoria, idContenedor) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;

    const platosFiltrados = platos.filter(plato => plato.categoria === categoria);
    contenedor.innerHTML = '';

    platosFiltrados.forEach(plato => {
        const precioFormateado = parseFloat(plato.precio).toFixed(2);

        // Si el plato no tiene imagen en la BD, usamos una de comida por defecto
        const imagenPorDefecto = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80';
        const urlImagen = plato.imagenUrl ? plato.imagenUrl : imagenPorDefecto;

        const columna = document.createElement('div');
        columna.className = 'col';

        columna.innerHTML = `
            <div class="tarjeta-plato">
                <img src="${urlImagen}" alt="${plato.nombre}" class="imagen-plato-card">
                <div class="info-plato-card">
                    <h3 class="nombre-plato-card">${plato.nombre}</h3>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="precio-plato-card">S/ ${precioFormateado}</span>
                        <button class="btn btn-sm btn-outline-dark" title="Agregar al carrito">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        contenedor.appendChild(columna);
    });
}