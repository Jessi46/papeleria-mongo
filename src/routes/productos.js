// src/routes/productos.js · Rutas REST de productos
const router = require('express').Router();
const c = require('../controllers/productoController');

router.get('/', c.listar);          // GET    /api/productos?q=texto
router.get('/:id', c.obtener);      // GET    /api/productos/:id
router.post('/', c.crear);          // POST   /api/productos
router.put('/:id', c.actualizar);   // PUT    /api/productos/:id
router.delete('/:id', c.eliminar);  // DELETE /api/productos/:id

module.exports = router;