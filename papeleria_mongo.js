// papeleria_mongo.js - AHD1 (RA2) - Base de datos "papeleria" en MongoDB
// Papelería "El Estudiante"
// Se ejecuta en la pestaña _MONGOSH de Compass, bloque por bloque.

// ── 1. Crear / seleccionar la base de datos ──────────────────────────
use('papeleria');
// db.dropDatabase();   // CUIDADO: borra todo. Descomentar solo para empezar limpio.

// ── 2. Crear colecciones (con esquema de validación en productos) ────
db.createCollection('categorias');
db.createCollection('productos', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['codigo', 'nombre', 'precio', 'stock', 'categoria_id'],
      properties: {
        codigo:       { bsonType: 'string', description: 'obligatorio, texto' },
        nombre:       { bsonType: 'string' },
        precio:       { bsonType: ['double', 'int'], minimum: 0 },
        stock:        { bsonType: 'int', minimum: 0 },
        categoria_id: { bsonType: 'objectId', description: 'referencia a categorias' }
      }
    }
  }
});
db.createCollection('clientes');
db.createCollection('ventas');
printjson(db.getCollectionNames());

// ── 3. Índices únicos: no repetir código de producto ni nombre de categoría
db.productos.createIndex({ codigo: 1 }, { unique: true });
db.categorias.createIndex({ nombre: 1 }, { unique: true });

// ── 4. Agregar documentos (CREATE) ───────────────────────────────────
// Categorías (guardamos los _id en cat para usarlos como referencia)
const cat = db.categorias.insertMany([
  { nombre: 'Cuadernos', descripcion: 'Cuadernos y libretas' },
  { nombre: 'Escritura', descripcion: 'Lápices, lapiceros y marcadores' },
  { nombre: 'Arte',      descripcion: 'Colores, crayones y pinturas' }
]).insertedIds;

// Productos (10). categoria_id es una REFERENCIA a categorias
db.productos.insertMany([
  { codigo: 'CUA-001', nombre: 'Cuaderno espiral 100 hojas', precio: 18.50, stock: NumberInt(40),  categoria_id: cat[0] },
  { codigo: 'CUA-002', nombre: 'Libreta de bolsillo',        precio: 7.00,  stock: NumberInt(60),  categoria_id: cat[0] },
  { codigo: 'CUA-003', nombre: 'Cuaderno cosido 80 hojas',   precio: 12.00, stock: NumberInt(35),  categoria_id: cat[0] },
  { codigo: 'ESC-001', nombre: 'Lápiz HB',                   precio: 1.50,  stock: NumberInt(200), categoria_id: cat[1] },
  { codigo: 'ESC-002', nombre: 'Lapicero azul',              precio: 2.25,  stock: NumberInt(150), categoria_id: cat[1] },
  { codigo: 'ESC-003', nombre: 'Marcador permanente negro',  precio: 6.50,  stock: NumberInt(80),  categoria_id: cat[1] },
  { codigo: 'ESC-004', nombre: 'Borrador blanco',            precio: 1.00,  stock: NumberInt(120), categoria_id: cat[1] },
  { codigo: 'ART-001', nombre: 'Caja de crayones 12',        precio: 12.00, stock: NumberInt(50),  categoria_id: cat[2],
    etiquetas: ['infantil', 'colores'] },   // NoSQL: un documento puede tener campos extra
  { codigo: 'ART-002', nombre: 'Témperas 6 colores',         precio: 25.00, stock: NumberInt(30),  categoria_id: cat[2] },
  { codigo: 'ART-003', nombre: 'Set de 3 pinceles',          precio: 15.50, stock: NumberInt(25),  categoria_id: cat[2] }
]);

// Clientes (4). direccion va EMBEBIDA
db.clientes.insertOne({ nombre: 'Consumidor Final', nit: 'CF' });
db.clientes.insertOne({ nombre: 'Ana López',     nit: '1234567-8', telefono: '5555-1234', direccion: { zona: 1, ciudad: 'Quetzaltenango' } });
db.clientes.insertOne({ nombre: 'Carlos Méndez', nit: '7654321-0', telefono: '5555-4321', direccion: { zona: 3, ciudad: 'Quetzaltenango' } });
db.clientes.insertOne({ nombre: 'María Pérez',   nit: '9988776-5', telefono: '5555-9876', direccion: { zona: 5, ciudad: 'Quetzaltenango' } });

// Ventas (3). El detalle (items) va EMBEBIDO; el cliente va REFERENCIADO.
// Se guarda una copia del nombre y precio del producto al momento de la venta.
const item = (codigo, cantidad) => {
  const p = db.productos.findOne({ codigo: codigo });
  return { producto_id: p._id, nombre: p.nombre, cantidad: cantidad, precio: p.precio };
};
const totalDe = items => Math.round(items.reduce((s, i) => s + i.cantidad * i.precio, 0) * 100) / 100;

const ana    = db.clientes.findOne({ nit: '1234567-8' });
const carlos = db.clientes.findOne({ nit: '7654321-0' });
const maria  = db.clientes.findOne({ nit: '9988776-5' });

const i1 = [item('CUA-001', 2), item('ESC-001', 5)];
const i2 = [item('ESC-002', 3), item('ESC-003', 2)];
const i3 = [item('ART-002', 1), item('ART-003', 1), item('ESC-004', 2)];

db.ventas.insertOne({ cliente_id: ana._id,    fecha: new Date(), items: i1, total: totalDe(i1) });
db.ventas.insertOne({ cliente_id: carlos._id, fecha: new Date(), items: i2, total: totalDe(i2) });
db.ventas.insertOne({ cliente_id: maria._id,  fecha: new Date(), items: i3, total: totalDe(i3) });

// ── 5. Buscar y extraer documentos (READ) ────────────────────────────
db.productos.find();                                                  // todos
db.productos.findOne({ codigo: 'ESC-002' });                          // uno
db.productos.find({ precio: { $lt: 10 } });                           // precio menor a 10
db.productos.find({ stock: { $lte: 50 } }, { nombre: 1, stock: 1, _id: 0 }); // poco stock (proyección)
db.productos.find({ nombre: { $regex: 'cuaderno', $options: 'i' } }); // contiene texto
db.productos.find({ codigo: { $in: ['CUA-001', 'ART-001'] } });       // dentro de una lista
db.productos.find().sort({ precio: -1 }).limit(3);                    // los 3 más caros
db.productos.countDocuments({ categoria_id: cat[1] });                // cuántos de Escritura

// ── 6. Modificar documentos (UPDATE) ─────────────────────────────────
db.productos.updateOne({ codigo: 'ESC-002' }, { $set: { precio: 2.50 } });
db.productos.updateOne({ codigo: 'ART-001' }, { $inc: { stock: NumberInt(20) } });   // +20 de stock
db.productos.updateMany({ categoria_id: cat[0] }, { $set: { proveedor: 'Distribuidora Escolar' } });
db.clientes.updateOne({ nit: '1234567-8' }, { $set: { 'direccion.zona': 3 } });      // campo embebido

// ── 7. Eliminar documentos (DELETE) ──────────────────────────────────
db.productos.insertOne({ codigo: 'TMP-001', nombre: 'Producto de prueba', precio: 1, stock: NumberInt(1), categoria_id: cat[0] });
db.productos.deleteOne({ codigo: 'TMP-001' });

// ── 8. Relaciones: unir colecciones con $lookup (como un JOIN) ───────
// Ventas con los datos de su cliente
db.ventas.aggregate([
  { $lookup: { from: 'clientes', localField: 'cliente_id', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $project: { _id: 0, fecha: 1, total: 1, 'cliente.nombre': 1, productos: { $size: '$items' } } }
]);

// Total vendido por producto (lee el detalle embebido)
db.ventas.aggregate([
  { $unwind: '$items' },
  { $group: { _id: '$items.nombre', unidades: { $sum: '$items.cantidad' },
              total: { $sum: { $multiply: ['$items.cantidad', '$items.precio'] } } } },
  { $sort: { total: -1 } }
]);

// ── 9. Probar la validación del esquema (este insert DEBE fallar) ────
try {
  db.productos.insertOne({ codigo: 'MAL-001', nombre: 'Sin precio', stock: NumberInt(1), categoria_id: cat[0] });
} catch (e) {
  print('Validación funcionando: ' + e.message);
}

// ── 10. Respaldo: en Compass, cada colección → Export Data → Export the full collection → JSON
//        Guardar los 4 archivos en la carpeta respaldo/ y subir todo a GitHub.
