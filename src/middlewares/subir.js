// src/middlewares/subir.js · Subida de imágenes con multer
const multer = require('multer');
const path = require('path');

// Dónde y con qué nombre se guarda el archivo
const almacen = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `producto-${req.params.id}-${Date.now()}${ext}`);
  }
});

// Solo acepta JPG, PNG o WEBP
function soloImagenes(req, file, cb) {
  const permitidos = ['image/jpeg', 'image/png', 'image/webp'];
  if (permitidos.includes(file.mimetype)) return cb(null, true);
  const err = new Error('Solo se permiten imágenes JPG, PNG o WEBP');
  err.status = 400;
  cb(err);
}

// Límite de 2 MB por archivo
module.exports = multer({ storage: almacen, fileFilter: soloImagenes, limits: { fileSize: 2 * 1024 * 1024 } });