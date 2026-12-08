// healthRoutes.js: maps URL + HTTP method to the controller function.
import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';

const healthRouter = Router();

// Mounted at /api/health in index.js, so '/' here means GET /api/health
healthRouter.get('/', getHealth);

export default healthRouter;
