const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/salud', (req, res) => res.json({ estado: 'ok' }));

mongoose.connect('mongodb://127.0.0.1:27017/papeleria')
  .then(() => {
    console.log('Conectado a MongoDB');
    app.listen(3000, () => console.log('API en http://localhost:3000'));
  })
  .catch((error) => console.error('No se pudo conectar:', error.message));