// src/controllers/productoController.js · CRUD de productos
const Producto = require('../models/Producto');

// GET /api/productos?q=texto&categoria=<id>
exports.listar = async (req, res, next) => {
  try {
    const filtro = { activo: { $ne: false } };   // los de la AHD1 no traen "activo"
    if (req.query.q) filtro.nombre = { $regex: req.query.q, $options: 'i' };
    if (req.query.categoria) filtro.categoria_id = req.query.categoria;
    const productos = await Producto.find(filtro).populate('categoria_id', 'nombre').sort({ nombre: 1 });
    res.json({ ok: true, total: productos.length, datos: productos });
  } catch (err) { next(err); }
};

exports.obtener = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id).populate('categoria_id', 'nombre');
    if (!producto) return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    res.json({ ok: true, datos: producto });
  } catch (err) { next(err); }
};

exports.crear = async (req, res, next) => {
  try {
    const producto = await Producto.create(req.body);
    res.status(201).json({ ok: true, datos: producto });
  } catch (err) { next(err); }
};

exports.actualizar = async (req, res, next) => {
  try {
    const producto = await Producto.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!producto) return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    res.json({ ok: true, datos: producto });
  } catch (err) { next(err); }
};

exports.eliminar = async (req, res, next) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    res.status(204).end();
  } catch (err) { next(err); }
};
// POST /api/productos/:id/imagen  (campo del formulario: "imagen")
exports.subirImagen = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ ok: false, error: 'Adjunta una imagen en el campo "imagen"' });
    const producto = await Producto.findByIdAndUpdate(
      req.params.id, { imagen: `/uploads/${req.file.filename}` }, { new: true });
    if (!producto) return res.status(404).json({ ok: false, error: 'Producto no encontrado' });
    res.json({ ok: true, datos: producto });
  } catch (err) { next(err); }
};