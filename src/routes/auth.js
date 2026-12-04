// src/routes/auth.js
const router = require('express').Router();
const c = require('../controllers/authController');

router.post('/registro', c.registro);
router.post('/login', c.login);

module.exports = router;