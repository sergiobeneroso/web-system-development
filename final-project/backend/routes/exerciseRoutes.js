// exerciseRoutes.js: URLs de un ejercicio concreto, montadas en /api/exercises en index.js.
// (Crear un ejercicio va en workoutRoutes, POST /api/workouts/:id/exercises, porque
// un ejercicio siempre se crea DENTRO de un entrenamiento.)
import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { updateExercise, deleteExercise } from '../controllers/exerciseController.js';

const exerciseRouter = Router();

// Todas las rutas de este router están protegidas
exerciseRouter.use(authenticate);

exerciseRouter.put('/:id', updateExercise);    // editar
exerciseRouter.delete('/:id', deleteExercise); // borrar

export default exerciseRouter;
