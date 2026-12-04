// src/routes/ventas.js · Rutas de ventas (requieren sesión)
const router = require('express').Router();
const c = require('../controllers/ventaController');
const { proteger } = require('../middlewares/auth');

router.get('/', proteger, c.listar);
router.post('/', proteger, c.crear);

module.exports = router;