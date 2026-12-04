// src/app.js · Configura Express: middlewares, rutas y manejo de errores
const express = require('express');
const cors = require('cors');
const path = require('path');
const { noEncontrado, manejarErrores } = require('./middlewares/errores');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGEN || '*' })); // quién puede consumir la API
app.use(express.json());                                     // leer cuerpos JSON
app.use(express.static(path.join(__dirname, '..', 'public')));             // página web
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'))); // imágenes subidas

app.get('/api/salud', (req, res) => res.json({ ok: true, mensaje: 'API Papelería funcionando' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/ventas', require('./routes/ventas'));

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;