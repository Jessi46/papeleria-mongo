// src/middlewares/errores.js · Respuestas de error claras y con el código HTTP correcto
function noEncontrado(req, res) {
  res.status(404).json({ ok: false, error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

function manejarErrores(err, req, res, next) {
  if (err.name === 'ValidationError') {          // datos que no cumplen el esquema
    const detalles = Object.values(err.errors).map(e => e.message);
    return res.status(422).json({ ok: false, error: 'Datos inválidos', detalles });
  }
  if (err.name === 'CastError') {                // _id con formato incorrecto
    return res.status(400).json({ ok: false, error: `Valor inválido para ${err.path}` });
  }
  if (err.code === 11000) {                      // valor repetido en campo unique
    return res.status(409).json({ ok: false, error: `Ya existe un registro con ese ${Object.keys(err.keyValue).join(', ')}` });
  }
  if (err.name === 'MulterError') {   // problemas al subir archivos
  return res.status(400).json({ ok: false, error: err.message });
}
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ ok: false, error: status === 500 ? 'Error interno del servidor' : err.message });
}

module.exports = { noEncontrado, manejarErrores };