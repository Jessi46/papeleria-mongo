// public/app.js · Consume la API con fetch()
const API = '/api';            // si la página está en otro servidor: 'http://localhost:3000/api'
const $ = id => document.getElementById(id);

// Función única para hablar con la API
async function api(ruta, opciones = {}) {
  const resp = await fetch(API + ruta, { ...opciones, headers: { 'Content-Type': 'application/json' } });
  if (resp.status === 204) return null;
  const datos = await resp.json();
  if (!resp.ok) throw new Error(datos.detalles ? datos.detalles.join(', ') : datos.error);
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
      <td>${e(p.codigo)}</td><td>${e(p.nombre)}</td><td>${e(p.categoria_id?.nombre)}</td>
      <td>Q ${p.precio.toFixed(2)}</td><td>${p.stock}</td>
      <td class="acciones">
        <button onclick="editar('${p._id}')">Editar</button>
        <button onclick="eliminar('${p._id}')">Eliminar</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="6">Sin productos</td></tr>';
}

$('formProducto').addEventListener('submit', async ev => {
  ev.preventDefault();
  const id = $('id').value;
  const cuerpo = { codigo: $('codigo').value, nombre: $('nombre').value, precio: +$('precio').value,
    stock: +$('stock').value, categoria_id: $('categoria').value };
  try {
    await api(id ? `/productos/${id}` : '/productos', { method: id ? 'PUT' : 'POST', body: JSON.stringify(cuerpo) });
    mensaje(id ? 'Producto actualizado' : 'Producto creado');
    limpiar(); cargarProductos();
  } catch (err) { mensaje(err.message, true); }
});

async function editar(id) {
  const { datos: p } = await api(`/productos/${id}`);
  $('id').value = p._id; $('codigo').value = p.codigo; $('nombre').value = p.nombre;
  $('precio').value = p.precio; $('stock').value = p.stock; $('categoria').value = p.categoria_id?._id || '';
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

cargarCategorias().then(cargarProductos).catch(err => mensaje('No se pudo conectar con la API: ' + err.message, true));