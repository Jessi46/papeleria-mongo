// src/routes/categorias.js · Leer es público; crear/editar requiere sesión; borrar solo admin
const router = require('express').Router();
const c = require('../controllers/categoriaController');
const { proteger, soloRol } = require('../middlewares/auth');

router.get('/', c.listar);
router.get('/:id', c.obtener);
router.post('/', proteger, c.crear);
router.put('/:id', proteger, c.actualizar);
router.delete('/:id', proteger, soloRol('admin'), c.eliminar);

module.exports = router;