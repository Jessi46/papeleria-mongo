# Papelería "El Estudiante" · API REST

API en Node + Express + Mongoose que administra la base papeleria (categorías y productos), con una página web que la consume.

## Instalación
1. npm install
2. Copiar .env.ejemplo como .env y ajustar los valores
3. Encender MongoDB
4. npm run dev
5. Abrir http://localhost:3000

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| GET | /api/salud | Estado de la API |
| GET | /api/categorias | Listar categorías |
| GET | /api/categorias/:id | Obtener una categoría |
| POST | /api/categorias | Crear categoría |
| PUT | /api/categorias/:id | Actualizar categoría |
| DELETE | /api/categorias/:id | Eliminar (409 si tiene productos) |
| GET | /api/productos?q=texto&categoria=id | Listar y buscar productos |
| GET | /api/productos/:id | Obtener un producto |
| POST | /api/productos | Crear producto |
| PUT | /api/productos/:id | Actualizar producto |
| DELETE | /api/productos/:id | Eliminar producto |

## Pruebas en Postman
Las 12 pruebas de la tabla de la guía se ejecutaron reutilizando una misma
pestaña de Postman, cambiando método, URL y cuerpo en cada una. Por eso no
se guardaron como peticiones separadas. Las evidencias de cada prueba
(petición y código HTTP de respuesta) están en la carpeta capturas/

## Autor
- Jessica Cardona

