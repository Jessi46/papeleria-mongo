const mongoose = require('mongoose');

async function conectarDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB');
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message);
    process.exit(1); // sin base de datos la API no puede trabajar
  }
}

module.exports = conectarDB;