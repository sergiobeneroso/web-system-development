// healthRoutes.js: asocia URL + método HTTP con la función del controlador.
import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';

const healthRouter = Router();

// Se monta en /api/health en index.js, así que '/' aquí significa GET /api/health
healthRouter.get('/', getHealth);

export default healthRouter;
