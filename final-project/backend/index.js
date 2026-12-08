// index.js: punto de entrada del backend. Crea la app de Express, registra los
// middlewares y las rutas EN ORDEN y arranca el servidor.
import express from 'express';
import cors from 'cors';
import healthRouter from './routes/healthRoutes.js';
import authRouter from './routes/authRoutes.js';
import workoutRouter from './routes/workoutRoutes.js';
import exerciseRouter from './routes/exerciseRoutes.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { unknownEndpoint } from './middlewares/unknownEndpoint.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// 1. CORS primero: permite que el frontend (otro origen, puerto 5173) llame a esta API.
//    Solo se permite el origen del .env, nunca '*'.
app.use(cors({ origin: process.env.CORS_ORIGIN }));

// 2. Convierte los bodies JSON en req.body. Tiene que ir antes del logger y de las rutas;
//    si no, ahí req.body sería undefined.
app.use(express.json());

// 3. Registra cada petición (después de express.json() para poder imprimir el body)
app.use(requestLogger);

// 4. Rutas de la API
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/workouts', workoutRouter);
app.use('/api/exercises', exerciseRouter);

// 5. Solo se llega aquí si ninguna ruta coincidió: 404 en JSON
app.use(unknownEndpoint);

// 6. Manejador de errores el ÚLTIMO: recibe todos los errores que se pasan con next(error)
app.use(errorHandler);

// El puerto viene del .env; 3001 si no está definido
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (${process.env.NODE_ENV})`);
});
