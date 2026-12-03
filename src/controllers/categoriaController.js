// src/controllers/categoriaController.js · CRUD de categorías
const Categoria = require('../models/Categoria');
const Producto = require('../models/Producto');

exports.listar = async (req, res, next) => {
  try {
    const categorias = await Categoria.find().sort({ nombre: 1 });
    res.json({ ok: true, total: categorias.length, datos: categorias });
  } catch (err) { next(err); }
};

exports.obtener = async (req, res, next) => {
  try {
    const categoria = await Categoria.findById(req.params.id);
    if (!categoria) return res.status(404).json({ ok: false, error: 'Categoría no encontrada' });
    res.json({ ok: true, datos: categoria });
  } catch (err) { next(err); }
};

exports.crear = async (req, res, next) => {
  try {
    const categoria = await Categoria.create(req.body);
    res.status(201).json({ ok: true, datos: categoria });
  } catch (err) { next(err); }
};

exports.actualizar = async (req, res, next) => {
  try {
    const categoria = await Categoria.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!categoria) return res.status(404).json({ ok: false, error: 'Categoría no encontrada' });
    res.json({ ok: true, datos: categoria });
  } catch (err) { next(err); }
};

exports.eliminar = async (req, res, next) => {
  try {
    // Regla de negocio: no borrar una categoría que todavía tiene productos
    const enUso = await Producto.countDocuments({ categoria_id: req.params.id });
    if (enUso > 0) return res.status(409).json({ ok: false, error: `La categoría tiene ${enUso} producto(s)` });
    const categoria = await Categoria.findByIdAndDelete(req.params.id);
    if (!categoria) return res.status(404).json({ ok: false, error: 'Categoría no encontrada' });
    res.status(204).end();
  } catch (err) { next(err); }
};