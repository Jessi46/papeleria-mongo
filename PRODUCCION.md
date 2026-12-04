# Lista de verificación de producción

- [ ] Cluster gratuito creado en MongoDB Atlas, con usuario de base de datos y acceso de red configurados.
- [x] .env fuera de GitHub y .env.produccion.ejemplo sin claves reales.
- [x] JWT_SECRETO largo y distinto al de desarrollo (ver .env.produccion.ejemplo).
- [x] CORS_ORIGEN con el dominio real de la página, no «*» (ver .env.produccion.ejemplo).
- [x] Los errores 500 no muestran detalles internos al usuario.
- [x] npm start (no npm run dev) para arrancar en el servidor.
- [x] README con pasos de instalación y tabla de endpoints.