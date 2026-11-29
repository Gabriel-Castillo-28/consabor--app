// El disparador: cuando el HTML cargue
document.addEventListener("DOMContentLoaded", function() {
    cargarPlatos();
    cargarComentarios();
});

// ====================================================
// CONEXIÓN CON SPRING BOOT (API REST) PLATOS DEL MENU
// ====================================================

function cargarPlatos() {
    // Hacemos 3 peticiones en paralelo usando Promise.all
    Promise.all([
        fetch('http://localhost:8080/api/platos/top/entrada').then(res => res.json()),
        fetch('http://localhost:8080/api/platos/top/fondo').then(res => res.json()),
        fetch('http://localhost:8080/api/platos/top/postre').then(res => res.json())
    ])
    .then(([entradas, fondos, postres]) => {
        console.log("Top Entradas:", entradas);
        
        // Como las peticiones ya nos devuelven solo los 4, no necesitamos filtrar
        // Usamos una versión ligeramente adaptada de renderizarCategoria
        renderizarLista(entradas, 'lista-entradas');
        renderizarLista(fondos, 'lista-fondos');
        renderizarLista(postres, 'lista-postres');
    })
    .catch(error => {
        console.error("Hubo un problema:", error);
    });
}

// Adaptamos la función para que reciba la lista ya filtrada
function renderizarLista(platos, idContenedor) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;

    contenedor.innerHTML = '';

    if (platos.length === 0) {
        contenedor.innerHTML = '<p class="text-muted small py-2">No hay platos disponibles por ahora.</p>';
        return;
    }

    platos.forEach(plato => {
        const precioFormateado = parseFloat(plato.precio).toFixed(2);
        
        const divPlato = document.createElement('div');
        divPlato.className = 'plato py-2 border-bottom';
        
        divPlato.innerHTML = `
            <div class="info-plato">
                <span class="nombre-plato">${plato.nombre}</span>
                <span class="descripcion-plato">${plato.descripcion}</span>
            </div>
            <span class="precio-plato">S/ ${precioFormateado}</span>
        `;
        
        contenedor.appendChild(divPlato);
    });
}

// ==========================================
// CONEXIÓN CON LA API DE COMENTARIOS
// ==========================================

function cargarComentarios() {
    fetch('http://localhost:8080/api/comentarios/top')
        .then(respuesta => respuesta.json())
        .then(comentarios => {
            renderizarComentarios(comentarios);
        })
        .catch(error => console.error("Error al cargar comentarios:", error));
}

function renderizarComentarios(comentarios) {
    const contenedor = document.getElementById('contenedor-comentarios');
    if (!contenedor) return;

    contenedor.innerHTML = '';

    // Mostramos solo los primeros 3 para que no se sature la página
    const comentariosAMostrar = comentarios.slice(0, 3);

    comentariosAMostrar.forEach(comentario => {
        // 1. Avatar general (Silueta neutra de alta calidad)
        const urlAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

        // Solo el primer nombre
        const primerNombre = comentario.nombreCliente.split(' ')[0];

        // Estrellas
        let estrellasHTML = '';
        for (let i = 0; i < 5; i++) {
            estrellasHTML += (i < comentario.calificacion) 
                ? '<i class="fa-solid fa-star"></i>' 
                : '<i class="fa-regular fa-star"></i>';
        }

        // Crear Tarjeta
        const columna = document.createElement('div');
        columna.className = 'col-md-6 col-lg-4';

        columna.innerHTML = `
            <div class="tarjeta-comentario">
                <i class="fa-solid fa-quote-left icono-comilla"></i>
                <p class="texto-comentario">"${comentario.texto}"</p>
                <div class="cliente-info">
                    <img src="${urlAvatar}" alt="Avatar de ${primerNombre}" class="avatar-cliente">
                    <div>
                        <h4 class="nombre-cliente">${primerNombre}</h4>
                        <div class="estrellas-cliente">${estrellasHTML}</div>
                    </div>
                </div>
            </div>
        `;

        contenedor.appendChild(columna);
    });
}

// ==========================================
// LÓGICA PARA DEJAR COMENTARIOS
// ==========================================

// 1. Llenar el select de platos cuando cargue la página
document.addEventListener("DOMContentLoaded", function() {
    const selectPlato = document.getElementById('platoComentario');
    if (!selectPlato) return;

    fetch('http://localhost:8080/api/platos/todos')
        .then(res => res.json())
        .then(platos => {
            selectPlato.innerHTML = '<option value="">Selecciona un plato...</option>';
            platos.forEach(plato => {
                const option = document.createElement('option');
                option.value = plato.id;
                option.textContent = plato.nombre;
                selectPlato.appendChild(option);
            });
        });
});

// 2. Manejar el envío del formulario
const formComentario = document.getElementById('formularioComentario');
if (formComentario) {
    formComentario.addEventListener('submit', function(e) {
        e.preventDefault(); // Evitamos que la página se recargue

        const mensajeDiv = document.getElementById('mensaje-comentario');
        
        // Recopilamos los datos
        const nuevoComentario = {
            nombreCliente: document.getElementById('nombreComentario').value.trim(),
            celularCliente: document.getElementById('celularComentario').value.trim(),
            platoId: document.getElementById('platoComentario').value,
            calificacion: parseInt(document.getElementById('calificacionComentario').value),
            texto: document.getElementById('textoComentario').value.trim()
        };

        // Enviamos a Spring Boot
        fetch('http://localhost:8080/api/comentarios', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nuevoComentario)
        })
        .then(res => {
            if (!res.ok) throw new Error('Error al enviar');
            return res.json();
        })
        .then(data => {
            // Mostrar éxito
            mensajeDiv.textContent = "¡Gracias! Tu comentario será revisado y publicado pronto.";
            mensajeDiv.className = 'mensaje-formulario exito';
            formComentario.reset(); // Limpiar formulario
        })
        .catch(error => {
            // Mostrar error
            mensajeDiv.textContent = "Hubo un error. Por favor, verifica tus datos.";
            mensajeDiv.className = 'mensaje-formulario error';
        });
    });
}
