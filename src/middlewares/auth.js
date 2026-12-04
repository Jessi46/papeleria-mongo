// src/middlewares/auth.js · Protege rutas con JWT (control de usuarios)
const jwt = require('jsonwebtoken');

// Exige un token válido en la cabecera  Authorization: Bearer <token>
function proteger(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const [tipo, token] = cabecera.split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ ok: false, error: 'Debes iniciar sesión' });
  }
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRETO); // { id, nombre, rol }
    next();
  } catch {
    res.status(401).json({ ok: false, error: 'Token inválido o vencido' });
  }
}

// Permite pasar solo a ciertos roles, por ejemplo soloRol('admin')
function soloRol(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ ok: false, error: 'No tienes permiso para esta acción' });
    }
    next();
  };
}

module.exports = { proteger, soloRol };