# Papelería «El Estudiante» · API REST

API en Node, Express y Mongoose para administrar categorías, productos, clientes y ventas de la papelería, con control de usuarios (JWT), imágenes de productos y una página web que consume la API.

Autora: Jessica Valeska Cardona López

## Instalación
1. npm install
2. Copiar .env.ejemplo como .env y ajustar los valores.
3. Encender MongoDB.
4. npm run dev (en producción: npm start).
5. Abrir http://localhost:3000

## Endpoints
| Método | Ruta | Acceso | Respuesta |
|---|---|---|---|
| POST | /api/auth/registro | público (el primero queda admin) | 201 |
| POST | /api/auth/login | público | 200 + token |
| GET | /api/categorias, /api/productos | público | 200 |
| POST, PUT | /api/categorias, /api/productos | con token | 201 / 200 |
| DELETE | /api/categorias/:id, /api/productos/:id | solo admin | 204 |
| POST | /api/productos/:id/imagen | con token (form-data, campo imagen) | 200 |
| GET, POST | /api/clientes | con token | 200 / 201 |
| GET, POST | /api/ventas | con token | 200 / 201 |

Errores: 400 id inválido o archivo no permitido, 401 sin sesión, 403 sin permiso, 404 no existe, 409 repetido o sin stock, 422 datos inválidos.

## Pruebas
La colección de Postman está en la carpeta postman/. Se ejecuta completa con Run collection.

## Producción
Ver .env.produccion.ejemplo y PRODUCCION.md.
