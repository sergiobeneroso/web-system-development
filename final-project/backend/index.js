import express from 'express';
import cors from 'cors';
import routes from './routes.js';

const app = express();

// Middleware de logging: método, URL, código de respuesta y tiempo (va primero para registrarlo todo)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start} ms`));
  next();
});

// CORS: solo acepta peticiones del frontend indicado en .env
app.use(cors({ origin: process.env.CORS_ORIGIN }));

// Convierte el cuerpo JSON de las peticiones en req.body
app.use(express.json());

app.use('/api', routes);

// Cualquier otra URL: 404
app.use((req, res) => res.status(404).json({ error: 'Endpoint not found' }));

// Middleware de errores (Express lo reconoce porque tiene 4 parámetros)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status ?? 500; // p. ej. 400 si el JSON del cuerpo está mal formado
  // En producción no enseñamos el detalle de los errores internos
  const message = status === 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  res.status(status).json({ error: message });
});

app.listen(process.env.PORT, (err) => {
  if (err) throw err; // p. ej. el puerto ya está ocupado
  console.log(`API running on http://localhost:${process.env.PORT} (${process.env.NODE_ENV})`);
});
