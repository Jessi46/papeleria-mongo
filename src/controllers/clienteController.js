// src/controllers/clienteController.js · Listar y registrar clientes
const Cliente = require('../models/Cliente');

exports.listar = async (req, res, next) => {
  try {
    const clientes = await Cliente.find().sort({ nombre: 1 });
    res.json({ ok: true, total: clientes.length, datos: clientes });
  } catch (err) { next(err); }
};

exports.crear = async (req, res, next) => {
  try {
    const cliente = await Cliente.create(req.body);
    res.status(201).json({ ok: true, datos: cliente });
  } catch (err) { next(err); }
};