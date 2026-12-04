// src/models/Venta.js · Esquema de la colección "ventas"
// El detalle va EMBEBIDO (items) y el cliente REFERENCIADO (cliente_id)
const { Schema, model } = require('mongoose');

const itemSchema = new Schema({
  producto_id: { type: Schema.Types.ObjectId, ref: 'Producto', required: true },
  nombre: String,
  cantidad: { type: Number, required: true, min: 1 },
  precio: Number,      // copia del precio al momento de vender
  subtotal: Number
}, { _id: false });

const ventaSchema = new Schema({
  cliente_id: { type: Schema.Types.ObjectId, ref: 'Cliente', required: [true, 'El cliente es obligatorio'] },
  vendedor: { type: Schema.Types.ObjectId, ref: 'Usuario' },
  items: { type: [itemSchema], validate: [v => v.length > 0, 'La venta necesita al menos un producto'] },
  total: { type: Number, default: 0 },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = model('Venta', ventaSchema, 'ventas');