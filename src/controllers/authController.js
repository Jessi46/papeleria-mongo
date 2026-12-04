// src/controllers/authController.js · Registro e inicio de sesión
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

function firmarToken(u) {
  return jwt.sign({ id: u._id, nombre: u.nombre, rol: u.rol }, process.env.JWT_SECRETO,
    { expiresIn: process.env.JWT_EXPIRA || '8h' });
}

// POST /api/auth/registro  { nombre, email, password }
// El primer usuario que se registra queda como admin; los demás, como vendedor.
exports.registro = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;
    const rol = (await Usuario.countDocuments()) === 0 ? 'admin' : 'vendedor';
    const usuario = await Usuario.create({ nombre, email, password, rol });
    res.status(201).json({ ok: true, datos: { id: usuario._id, nombre, email: usuario.email, rol } });
  } catch (err) { next(err); }
};

// POST /api/auth/login  { email, password }  → devuelve el token
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!usuario || !(await usuario.compararPassword(String(password || '')))) {
      return res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos' });
    }
    res.json({ ok: true, token: firmarToken(usuario), usuario: { nombre: usuario.nombre, rol: usuario.rol } });
  } catch (err) { next(err); }
};