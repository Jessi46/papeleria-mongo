// src/controllers/ventaController.js · Registrar y consultar ventas
const Venta = require('../models/Venta');
const Producto = require('../models/Producto');
const Cliente = require('../models/Cliente');

exports.listar = async (req, res, next) => {
  try {
    const ventas = await Venta.find().populate('cliente_id', 'nombre nit').sort({ fecha: -1 });
    res.json({ ok: true, total: ventas.length, datos: ventas });
  } catch (err) { next(err); }
};

// POST /api/ventas  { "cliente_id": "<id>", "items": [ { "producto_id": "<id>", "cantidad": 2 } ] }
// Descuenta stock. Si un producto no alcanza, devuelve lo ya descontado (como un ROLLBACK)
exports.crear = async (req, res, next) => {
  const descontados = [];
  try {
    const { cliente_id, items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(422).json({ ok: false, error: 'La venta necesita al menos un producto' });
    }
    if (!(await Cliente.exists({ _id: cliente_id }))) {
      return res.status(404).json({ ok: false, error: 'Cliente no encontrado' });
    }
    const detalle = [];
    for (const item of items) {
      const cantidad = Number(item.cantidad);
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        throw Object.assign(new Error('Cada cantidad debe ser un entero mayor que 0'), { status: 422 });
      }
      // Descuenta solo si hay stock suficiente (operación atómica en un documento)
      const producto = await Producto.findOneAndUpdate(
        { _id: item.producto_id, activo: { $ne: false }, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { new: true }
      );
      if (!producto) {
        throw Object.assign(new Error(`Producto ${item.producto_id} no existe o no tiene stock suficiente`), { status: 409 });
      }
      descontados.push({ id: producto._id, cantidad });
      detalle.push({ producto_id: producto._id, nombre: producto.nombre, cantidad, precio: producto.precio,
        subtotal: +(producto.precio * cantidad).toFixed(2) });
    }
    const total = +detalle.reduce((s, d) => s + d.subtotal, 0).toFixed(2);
    const venta = await Venta.create({ cliente_id, vendedor: req.usuario?.id, items: detalle, total });
    res.status(201).json({ ok: true, datos: venta });
  } catch (err) {
    for (const d of descontados) {            // devolver el stock descontado
      await Producto.updateOne({ _id: d.id }, { $inc: { stock: d.cantidad } });
    }
    next(err);
  }
};