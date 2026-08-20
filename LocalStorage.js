// 1. DATOS INICIALES Y LOCALSTORAGE
// ==========================================

// Cargar películas guardadas o usar un listado inicial si está vacío
let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [
    {
        id: 1,
        titulo: "Inception",
        genero: "Ciencia Ficción",
        director: "Christopher Nolan",
        ano: 2010,
        calificacion: 8.8,
        descripcion: "Un ladrón que ingresa a los sueños para robar secretos.",
        imagen: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_.jpg"
    },
    {
        id: 2,
        titulo: "The Dark Knight",
        genero: "Acción",
        director: "Christopher Nolan",
        ano: 2008,
        calificacion: 9.0,
        descripcion: "Batman se enfrenta al Guasón para salvar Ciudad Gótica.",
        imagen: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_.jpg"
    }
];

// Variable para saber si estamos editando una película existente (guarda su ID)
let idPeliculaEditando = null;

// Guardar los datos iniciales en el LocalStorage si es la primera vez
if (!localStorage.getItem('peliculas')) {
    localStorage.setItem('peliculas', JSON.stringify(peliculas));
}

// ==========================================
// 2. INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Mostrar las películas al cargar la página
    mostrarPeliculas();

    // Eventos para el Login y Logout simplificados
    document.getElementById('formLogin').addEventListener('submit', iniciarSesion);
    document.getElementById('btnLogout').addEventListener('click', cerrarSesion);

    // Evento para guardar película (Agregar o Editar)
    document.getElementById('btnGuardarPelicula').addEventListener('click', guardarPelicula);

    // Evento al presionar el botón de "Agregar Película" para limpiar el formulario
    document.getElementById('btnAgregar').addEventListener('click', () => {
        idPeliculaEditando = null;
        document.getElementById('modalTitulo').innerText = 'Agregar Película';
        document.getElementById('formPelicula').reset();
    });

    // Eventos para Buscador y Filtro por Género (Nota 4.5 y 5.0)
    document.getElementById('inputBuscar').addEventListener('input', mostrarPeliculas);
    document.getElementById('selectGenero').addEventListener('change', mostrarPeliculas);
});

// ==========================================
// 3. AUTENTICACIÓN SIMPLE (LOGIN / LOGOUT)
// ==========================================
function iniciarSesion(e) {
    e.preventDefault();
    const usuario = document.getElementById('inputUser').value;
    const clave = document.getElementById('inputPassword').value;

    // Validación básica de usuario
    if ((usuario === 'admin' && clave === 'admin123') || (usuario === 'usuario' && clave === '1234')) {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        document.getElementById('btnAgregar').style.display = 'inline-block';
        document.getElementById('btnLogout').style.display = 'inline-block';
        document.getElementById('btnLogin').style.display = 'none';
        mostrarPeliculas();
    } else {
        alert('Usuario o contraseña incorrectos');
    }
}

function cerrarSesion() {
    document.getElementById('loginSection').style.display = 'flex';
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('btnAgregar').style.display = 'none';
    document.getElementById('btnLogout').style.display = 'none';
    document.getElementById('btnLogin').style.display = 'inline-block';
}

// ==========================================
// 4. MOSTRAR Y FILTRAR PELÍCULAS (READ)
// ==========================================
function mostrarPeliculas() {
    const contenedor = document.getElementById('gridPeliculas');
    const textoBuscar = document.getElementById('inputBuscar').value.toLowerCase();
    const generoSeleccionado = document.getElementById('selectGenero').value;

    // Limpiar contenedor antes de volver a llenar
    contenedor.innerHTML = '';

    // Filtrar la lista de películas según el texto de búsqueda y el género
    const peliculasFiltradas = peliculas.filter(pelicula => {
        const coincideTitulo = pelicula.titulo.toLowerCase().includes(textoBuscar);
        const coincideGenero = generoSeleccionado === '' || pelicula.genero === generoSeleccionado;
        return coincideTitulo && coincideGenero;
    });

    // Dibujar cada película en el HTML
    peliculasFiltradas.forEach(pelicula => {
        contenedor.innerHTML += `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="movie-card">
                    <img src="${pelicula.imagen}" class="movie-image" alt="${pelicula.titulo}">
                    <div class="movie-content">
                        <h5 class="movie-title">${pelicula.titulo}</h5>
                        <div><span class="movie-genre">${pelicula.genero}</span></div>
                        <p class="movie-meta mb-1"><strong>Año:</strong> ${pelicula.ano}</p>
                        <p class="movie-rating">⭐ ${pelicula.calificacion}/10</p>
                        <p class="movie-description">${pelicula.descripcion}</p>
                        <div class="movie-actions">
                            <button class="btn btn-sm btn-info" onclick="verDetalles(${pelicula.id})"><i class="bi bi-eye"></i></button>
                            <button class="btn btn-sm btn-warning" onclick="cargarDatosEditar(${pelicula.id})"><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-danger" onclick="eliminarPelicula(${pelicula.id})"><i class="bi bi-trash"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

// ==========================================
// 5. AGREGAR Y EDITAR (CREATE / UPDATE)
// ==========================================
function guardarPelicula() {
    // Obtener los valores de los inputs
    const titulo = document.getElementById('inputTitulo').value;
    const genero = document.getElementById('inputGenero').value;
    const director = document.getElementById('inputDirector').value;
    const ano = document.getElementById('inputAno').value;
    const calificacion = document.getElementById('inputCalificacion').value;
    const descripcion = document.getElementById('inputDescripcion').value;
    const imagen = document.getElementById('inputImagen').value;

    // Validar que no haya campos vacíos
    if (!titulo || !genero || !director || !ano || !calificacion || !descripcion || !imagen) {
        alert('Por favor completa todos los campos');
        return;
    }

    if (idPeliculaEditando === null) {
        // CREAR: Nueva película
        const nuevaPelicula = {
            id: Date.now(), // Genera un ID único basado en el tiempo
            titulo, genero, director, ano, calificacion, descripcion, imagen
        };
        peliculas.push(nuevaPelicula);
    } else {
        // EDITAR: Actualizar datos de película existente
        peliculas = peliculas.map(pelicula => {
            if (pelicula.id === idPeliculaEditando) {
                return { id: idPeliculaEditando, titulo, genero, director, ano, calificacion, descripcion, imagen };
            }
            return pelicula;
        });
    }

    // Guardar cambios en LocalStorage y refrescar vista
    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    mostrarPeliculas();

    // Cerrar el modal usando la API de Bootstrap
    const modalElement = document.getElementById('modalPelicula');
    const modalBootstrap = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
    modalBootstrap.hide();
}

function cargarDatosEditar(id) {
    const pelicula = peliculas.find(p => p.id === id);
    if (!pelicula) return;

    idPeliculaEditando = id;
    document.getElementById('modalTitulo').innerText = 'Editar Película';

    // Llenar el formulario con los datos guardados
    document.getElementById('inputTitulo').value = pelicula.titulo;
    document.getElementById('inputGenero').value = pelicula.genero;
    document.getElementById('inputDirector').value = pelicula.director;
    document.getElementById('inputAno').value = pelicula.ano;
    document.getElementById('inputCalificacion').value = pelicula.calificacion;
    document.getElementById('inputDescripcion').value = pelicula.descripcion;
    document.getElementById('inputImagen').value = pelicula.imagen;

    // Abrir el modal
    const modalElement = document.getElementById('modalPelicula');
    const modalBootstrap = new bootstrap.Modal(modalElement);
    modalBootstrap.show();
}

// ==========================================
// 6. ELIMINAR (DELETE) Y VER DETALLES
// ==========================================
function eliminarPelicula(id) {
    if (confirm('¿Deseas eliminar esta película?')) {
        // Filtrar el arreglo para remover el ID seleccionado
        peliculas = peliculas.filter(pelicula => pelicula.id !== id);
        
        // Guardar el arreglo actualizado en LocalStorage
        localStorage.setItem('peliculas', JSON.stringify(peliculas));
        mostrarPeliculas();
    }
}

function verDetalles(id) {
    const pelicula = peliculas.find(p => p.id === id);
    if (!pelicula) return;

    document.getElementById('detallesTitulo').innerText = pelicula.titulo;
    document.getElementById('detallesImagen').src = pelicula.imagen;
    document.getElementById('detallesGenero').innerText = pelicula.genero;
    document.getElementById('detallesDirector').innerText = pelicula.director;
    document.getElementById('detallesAno').innerText = pelicula.ano;
    document.getElementById('detallesCalificacion').innerText = pelicula.calificacion;
    document.getElementById('detallesDescripcion').innerText = pelicula.descripcion;

    const modalElement = document.getElementById('modalDetalles');
    const modalBootstrap = new bootstrap.Modal(modalElement);
    modalBootstrap.show();
}
