// server.js · Punto de arranque: conecta a MongoDB y enciende el servidor
require('dotenv').config();
const app = require('./src/app');
const conectarDB = require('./src/config/db');

const PORT = process.env.PORT || 3000;

conectarDB().then(() => {
  app.listen(PORT, () => console.log(`API lista en http://localhost:${PORT}`));
});