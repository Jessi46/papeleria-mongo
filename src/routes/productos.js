// src/routes/productos.js · Leer es público; crear/editar requiere sesión; borrar solo admin
const router = require('express').Router();
const c = require('../controllers/productoController');
const { proteger, soloRol } = require('../middlewares/auth');
const subir = require('../middlewares/subir');

router.get('/', c.listar);
router.get('/:id', c.obtener);
router.post('/', proteger, c.crear);
router.put('/:id', proteger, c.actualizar);
router.delete('/:id', proteger, soloRol('admin'), c.eliminar);
router.post('/:id/imagen', proteger, subir.single('imagen'), c.subirImagen);

module.exports = router;