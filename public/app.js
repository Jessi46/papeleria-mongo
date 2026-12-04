// public/app.js · Consume la API con fetch()
const API = '/api';   // si la página está en otro servidor: 'http://localhost:3000/api'
const $ = id => document.getElementById(id);

// Sesión: guardar el token y enviarlo en cada petición
let token = sessionStorage.getItem('token') || '';

// Función única para hablar con la API (agrega el token si hay sesión)
async function api(ruta, opciones = {}) {
  const headers = opciones.body instanceof FormData ? {} : { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const resp = await fetch(API + ruta, { ...opciones, headers });
  if (resp.status === 204) return null;
  const datos = await resp.json();
  if (!resp.ok) throw new Error(datos.detalles ? datos.detalles.join(', ') : (datos.error || 'Error en la petición'));
  return datos;
}

function mensaje(texto, error = false) {
  $('mensaje').textContent = texto;
  $('mensaje').className = error ? 'error' : 'ok';
  setTimeout(() => ($('mensaje').textContent = ''), 4000);
}

// Escapa texto antes de ponerlo en el HTML (evita XSS)
const e = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function cargarCategorias() {
  const { datos } = await api('/categorias');
  $('categoria').innerHTML = '<option value="">Categoría...</option>' +
    datos.map(c => `<option value="${c._id}">${e(c.nombre)}</option>`).join('');
}

async function cargarProductos() {
  const q = $('buscar').value.trim();
  const { datos } = await api('/productos' + (q ? `?q=${encodeURIComponent(q)}` : ''));
  $('tabla').innerHTML = datos.map(p => `
    <tr>
      <td>${p.imagen ? `<img src="${e(p.imagen)}" alt="">` : ''}</td>
      <td>${e(p.codigo)}</td><td>${e(p.nombre)}</td><td>${e(p.categoria_id?.nombre)}</td>
      <td>Q ${p.precio.toFixed(2)}</td><td>${p.stock}</td>
      <td class="acciones">
        <label class="subir">Imagen<input type="file" accept="image/*" onchange="subirImagen('${p._id}', this)"></label>
        <button onclick="editar('${p._id}')">Editar</button>
        <button onclick="eliminar('${p._id}')">Eliminar</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="7">Sin productos</td></tr>';
}

// Guarda: POST si es nuevo, PUT si se está editando
$('formProducto').addEventListener('submit', async ev => {
  ev.preventDefault();
  const id = $('id').value;
  const cuerpo = {
    codigo: $('codigo').value, nombre: $('nombre').value, precio: +$('precio').value,
    stock: +$('stock').value, categoria_id: $('categoria').value
  };
  try {
    await api(id ? `/productos/${id}` : '/productos', { method: id ? 'PUT' : 'POST', body: JSON.stringify(cuerpo) });
    mensaje(id ? 'Producto actualizado' : 'Producto creado');
    limpiar(); cargarProductos();
  } catch (err) { mensaje(err.message, true); }
});

async function editar(id) {
  const { datos: p } = await api(`/productos/${id}`);
  $('id').value = p._id; $('codigo').value = p.codigo; $('nombre').value = p.nombre;
  $('precio').value = p.precio; $('stock').value = p.stock; $('categoria').value = p.categoria_id?._id || p.categoria_id;
  $('tituloForm').textContent = 'Editar producto';
}

async function eliminar(id) {
  if (!confirm('¿Eliminar este producto?')) return;
  try { await api(`/productos/${id}`, { method: 'DELETE' }); mensaje('Producto eliminado'); cargarProductos(); }
  catch (err) { mensaje(err.message, true); }
}

function limpiar() { $('formProducto').reset(); $('id').value = ''; $('tituloForm').textContent = 'Nuevo producto'; }
$('cancelar').onclick = limpiar;
$('buscar').addEventListener('input', cargarProductos);

// Subir la imagen de un producto
async function subirImagen(id, input) {
  const datos = new FormData();
  datos.append('imagen', input.files[0]);
  try { await api(`/productos/${id}/imagen`, { method: 'POST', body: datos }); mensaje('Imagen subida'); cargarProductos(); }
  catch (err) { mensaje(err.message, true); }
}

// Sesión: iniciar y cerrar
$('formLogin').addEventListener('submit', async ev => {
  ev.preventDefault();
  try {
    const r = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: $('email').value, password: $('password').value })
    });
    token = r.token;
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('nombre', r.usuario.nombre);
    mostrarSesion();
  } catch (err) { mensaje(err.message, true); }
});
$('salir').onclick = () => { token = ''; sessionStorage.clear(); mostrarSesion(); };

function mostrarSesion() {
  const hay = Boolean(token);
  $('formLogin').hidden = hay; $('bienvenida').hidden = !hay; $('salir').hidden = !hay;
  $('bienvenida').textContent = hay ? `Hola, ${sessionStorage.getItem('nombre')}` : '';
}

mostrarSesion();
cargarCategorias().then(cargarProductos).catch(err => mensaje('No se pudo conectar con la API: ' + err.message, true));