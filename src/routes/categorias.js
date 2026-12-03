// src/routes/categorias.js · Rutas REST de categorías
const router = require('express').Router();
const c = require('../controllers/categoriaController');

router.get('/', c.listar);          // GET    /api/categorias
router.get('/:id', c.obtener);      // GET    /api/categorias/:id
router.post('/', c.crear);          // POST   /api/categorias
router.put('/:id', c.actualizar);   // PUT    /api/categorias/:id
router.delete('/:id', c.eliminar);  // DELETE /api/categorias/:id

module.exports = router;