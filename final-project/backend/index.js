// index.js: entry point of the backend. Creates the Express app, registers the
// middlewares and routes IN ORDER, and starts the server.
import express from 'express';
import cors from 'cors';
import healthRouter from './routes/healthRoutes.js';
import authRouter from './routes/authRoutes.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { unknownEndpoint } from './middlewares/unknownEndpoint.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

// 1. CORS first: lets the frontend (another origin, port 5173) call this API.
//    Only the origin from .env is allowed, never '*'.
app.use(cors({ origin: process.env.CORS_ORIGIN }));

// 2. Parses JSON bodies into req.body. Must go before the logger and the routes,
//    otherwise req.body would be undefined there.
app.use(express.json());

// 3. Logs every request (after express.json() so the body can be printed)
app.use(requestLogger);

// 4. Routes of the API
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);

// 5. Only reached if no route matched: 404 in JSON
app.use(unknownEndpoint);

// 6. Error handler LAST: receives every error passed with next(error)
app.use(errorHandler);

// The port comes from .env; 3001 as a fallback
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (${process.env.NODE_ENV})`);
});
