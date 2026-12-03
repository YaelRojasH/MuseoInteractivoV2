const API_URL = '/exposiciones';

const formulario = document.getElementById('formExposicion');
const idInput = document.getElementById('exposicionId');
const tituloInput = document.getElementById('titulo');
const descripcionInput = document.getElementById('descripcion');
const categoriaInput = document.getElementById('categoria');
const imagenInput = document.getElementById('imagen');
const contenedor = document.getElementById('contenedorExposiciones');
const mensaje = document.getElementById('mensaje');

// Elementos de la ventana emergente
const modal = document.getElementById('modalExposicion');
const modalImagen = document.getElementById('modalImagen');
const modalImagenContenedor = document.querySelector('.modal-imagen');
const modalTitulo = document.getElementById('modalTitulo');
const modalDescripcion = document.getElementById('modalDescripcion');
const modalCategoria = document.getElementById('modalCategoria');
const modalId = document.getElementById('modalId');
const btnCerrarModal = document.getElementById('btnCerrarModal');

let exposiciones = [];

function mostrarMensaje(texto, tipo = 'info') {
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
  window.clearTimeout(mostrarMensaje.temporizador);
  mostrarMensaje.temporizador = window.setTimeout(() => {
    mensaje.className = 'mensaje';
    mensaje.textContent = '';
  }, 5000);
}

function limpiarFormulario() {
  formulario.reset();
  idInput.value = '';
  document.getElementById('tituloFormulario').textContent = 'Registrar exposición';
  document.getElementById('btnGuardar').textContent = 'Guardar exposición';
  document.getElementById('btnCancelar').classList.add('oculto');
  document.querySelectorAll('.error-campo').forEach(el => el.textContent = '');
}

function validarFormulario() {
  let valido = true;
  const titulo = tituloInput.value.trim();
  const descripcion = descripcionInput.value.trim();
  const categoria = categoriaInput.value.trim();

  document.querySelectorAll('.error-campo').forEach(el => el.textContent = '');

  if (!titulo) {
    document.getElementById('errorTitulo').textContent = 'El título es obligatorio.';
    valido = false;
  }

  if (!descripcion) {
    document.getElementById('errorDescripcion').textContent = 'La descripción es obligatoria.';
    valido = false;
  }

  if (!categoria) {
    document.getElementById('errorCategoria').textContent = 'Selecciona una categoría.';
    valido = false;
  }

  if (imagenInput.value.trim()) {
    try {
      const url = new URL(imagenInput.value.trim());
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      mostrarMensaje('La URL de la imagen debe ser válida y comenzar con http:// o https://.', 'error');
      valido = false;
    }
  }

  return valido;
}

async function peticion(url, opciones = {}) {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(opciones.headers || {})
    }
  });

  const texto = await respuesta.text();
  let datos = {};

  try {
    datos = texto ? JSON.parse(texto) : {};
  } catch {
    datos = { mensaje: texto || 'Respuesta no válida del servidor' };
  }

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || `Error HTTP ${respuesta.status}`);
  }

  return datos;
}

async function consultarExposiciones() {
  contenedor.innerHTML = '<div class="cargando">Cargando exposiciones...</div>';

  try {
    const datos = await peticion(API_URL);
    exposiciones = Array.isArray(datos) ? datos : [];

    document.getElementById('estadoCatalogo').textContent = 'Conectado';

    actualizarResumen();
    renderizarExposiciones(exposiciones);
  } catch (error) {
    contenedor.innerHTML = '<div class="sin-resultados">No fue posible cargar el catálogo. Verifica que el servidor y MySQL estén funcionando.</div>';
    document.getElementById('estadoCatalogo').textContent = 'Sin conexión';
    mostrarMensaje(error.message, 'error');
  }
}

function actualizarResumen() {
  document.getElementById('totalExposiciones').textContent = exposiciones.length;

  const categorias = new Set(
    exposiciones.map(e => (e.categoria || '').trim().toLowerCase()).filter(Boolean)
  );

  document.getElementById('totalCategorias').textContent = categorias.size;
}

function abrirModal(exposicion) {
  modalTitulo.textContent = exposicion.titulo || 'Sin título';
  modalDescripcion.textContent = exposicion.descripcion || 'Sin descripción';
  modalCategoria.textContent = exposicion.categoria || 'Sin categoría';
  modalId.textContent = `Identificador: #${exposicion.id}`;

  if (exposicion.imagen) {
    modalImagen.src = exposicion.imagen;
    modalImagen.alt = `Imagen de ${exposicion.titulo || 'la exposición'}`;
    modalImagen.style.display = 'block';
    modalImagenContenedor.style.display = 'flex';
  } else {
    modalImagen.removeAttribute('src');
    modalImagen.style.display = 'none';
    modalImagenContenedor.style.display = 'none';
  }

  modal.classList.add('activo');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-abierto');

  btnCerrarModal.focus();
}

function cerrarModal() {
  modal.classList.remove('activo');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-abierto');
}

// Cerrar con el botón X
btnCerrarModal.addEventListener('click', cerrarModal);

// Cerrar al hacer clic fuera del contenido
modal.addEventListener('click', evento => {
  if (evento.target === modal) {
    cerrarModal();
  }
});

// Cerrar al presionar Escape
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && modal.classList.contains('activo')) {
    cerrarModal();
  }
});

function crearTarjeta(exposicion) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta-exposicion';

  const imagen = document.createElement('div');
  imagen.className = 'imagen-exposicion';

  if (exposicion.imagen) {
    const img = document.createElement('img');
    img.src = exposicion.imagen;
    img.alt = `Imagen de ${exposicion.titulo || 'la exposición'}`;
    img.loading = 'lazy';
    img.onerror = () => {
      imagen.textContent = 'M';
    };
    imagen.appendChild(img);
  } else {
    imagen.textContent = 'M';
  }

  const contenido = document.createElement('div');
  contenido.className = 'contenido-exposicion';

  const meta = document.createElement('div');
  meta.className = 'meta-exposicion';

  const categoria = document.createElement('span');
  categoria.textContent = exposicion.categoria || 'Sin categoría';

  const id = document.createElement('span');
  id.className = 'id-exposicion';
  id.textContent = `ID #${exposicion.id}`;

  meta.append(categoria, id);

  const titulo = document.createElement('h3');
  titulo.textContent = exposicion.titulo || 'Sin título';

  const descripcion = document.createElement('p');
  descripcion.textContent = exposicion.descripcion || 'Sin descripción';

  const acciones = document.createElement('div');
  acciones.className = 'acciones-tarjeta';

  // Botón para ver la exposición
  const ver = document.createElement('button');
  ver.type = 'button';
  ver.className = 'boton';
  ver.textContent = 'Ver obra';
  ver.addEventListener('click', () => abrirModal(exposicion));

  // Botón para editar
  const editar = document.createElement('button');
  editar.type = 'button';
  editar.className = 'boton boton-editar';
  editar.textContent = 'Editar';
  editar.addEventListener('click', () => seleccionarExposicion(exposicion.id));

  // Botón para eliminar
  const eliminar = document.createElement('button');
  eliminar.type = 'button';
  eliminar.className = 'boton boton-eliminar';
  eliminar.textContent = 'Eliminar';
  eliminar.addEventListener('click', () => eliminarExposicion(exposicion.id));

  acciones.append(ver, editar, eliminar);

  contenido.append(meta, titulo, descripcion, acciones);
  tarjeta.append(imagen, contenido);

  return tarjeta;
}

function renderizarExposiciones(lista) {
  contenedor.replaceChildren();

  if (!lista.length) {
    contenedor.innerHTML = '<div class="sin-resultados">Todavía no hay exposiciones registradas. ¡Agrega la primera!</div>';
  } else {
    lista.forEach(exposicion => contenedor.appendChild(crearTarjeta(exposicion)));
  }

  document.getElementById('contadorResultados').textContent =
    `${lista.length} ${lista.length === 1 ? 'exposición encontrada' : 'exposiciones encontradas'}`;
}

async function seleccionarExposicion(id) {
  try {
    const exposicion = await peticion(`${API_URL}/${encodeURIComponent(id)}`);

    idInput.value = exposicion.id;
    tituloInput.value = exposicion.titulo || '';
    descripcionInput.value = exposicion.descripcion || '';
    categoriaInput.value = exposicion.categoria || '';
    imagenInput.value = exposicion.imagen || '';

    document.getElementById('tituloFormulario').textContent = `Editar exposición #${exposicion.id}`;
    document.getElementById('btnGuardar').textContent = 'Guardar cambios';
    document.getElementById('btnCancelar').classList.remove('oculto');

    document.getElementById('formulario').scrollIntoView({ behavior: 'smooth' });
    tituloInput.focus();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

async function guardarExposicion(evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    mostrarMensaje('Revisa los campos señalados antes de continuar.', 'error');
    return;
  }

  const datos = {
    titulo: tituloInput.value.trim(),
    descripcion: descripcionInput.value.trim(),
    categoria: categoriaInput.value.trim(),
    imagen: imagenInput.value.trim()
  };

  const id = idInput.value;
  const esEdicion = Boolean(id);
  const boton = document.getElementById('btnGuardar');

  boton.disabled = true;
  boton.textContent = 'Guardando...';

  try {
    const resultado = await peticion(
      esEdicion ? `${API_URL}/${encodeURIComponent(id)}` : API_URL,
      {
        method: esEdicion ? 'PUT' : 'POST',
        body: JSON.stringify(datos)
      }
    );

    mostrarMensaje(
      resultado.mensaje || (esEdicion
        ? 'Exposición actualizada correctamente.'
        : 'Exposición registrada correctamente.'),
      'exito'
    );

    limpiarFormulario();
    await consultarExposiciones();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  } finally {
    boton.disabled = false;
    boton.textContent = idInput.value ? 'Guardar cambios' : 'Guardar exposición';
  }
}

async function eliminarExposicion(id) {
  const exposicion = exposiciones.find(e => String(e.id) === String(id));
  const nombre = exposicion?.titulo || `la exposición #${id}`;

  if (!window.confirm(`¿Estás seguro de que deseas eliminar "${nombre}"? Esta acción no se puede deshacer.`)) {
    return;
  }

  try {
    const resultado = await peticion(
      `${API_URL}/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );

    mostrarMensaje(resultado.mensaje || 'Exposición eliminada correctamente.', 'exito');
    await consultarExposiciones();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

function filtrarExposiciones() {
  const termino = document.getElementById('buscarExposicion').value.trim().toLowerCase();

  const filtradas = exposiciones.filter(e =>
    String(e.id).includes(termino) ||
    (e.titulo || '').toLowerCase().includes(termino) ||
    (e.categoria || '').toLowerCase().includes(termino)
  );

  renderizarExposiciones(filtradas);
}

async function buscarPorId() {
  const id = document.getElementById('buscarId').value.trim();

  if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
    mostrarMensaje('Escribe un ID entero mayor que cero.', 'error');
    return;
  }

  try {
    const exposicion = await peticion(`${API_URL}/${encodeURIComponent(id)}`);

    renderizarExposiciones([exposicion]);
    mostrarMensaje(`Se encontró la exposición con ID ${id}.`, 'exito');

    document.getElementById('coleccion').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    mostrarMensaje(error.message, 'error');
    renderizarExposiciones([]);
  }
}

formulario.addEventListener('submit', guardarExposicion);

document.getElementById('btnCancelar').addEventListener('click', limpiarFormulario);

document.getElementById('btnActualizar').addEventListener('click', consultarExposiciones);

document.getElementById('buscarExposicion').addEventListener('input', filtrarExposiciones);

document.getElementById('btnBuscarId').addEventListener('click', buscarPorId);

document.getElementById('buscarId').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    buscarPorId();
  }
});

consultarExposiciones();