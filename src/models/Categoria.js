// src/models/Categoria.js · Esquema de la colección "categorias"
const { Schema, model } = require('mongoose');

const categoriaSchema = new Schema({
  nombre: { type: String, required: [true, 'El nombre es obligatorio'], unique: true, trim: true },
  descripcion: { type: String, trim: true, default: '' }
}, { timestamps: true });

module.exports = model('Categoria', categoriaSchema, 'categorias');