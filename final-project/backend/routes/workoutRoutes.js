// workoutRoutes.js: URLs de entrenamientos, montadas en /api/workouts en index.js.
import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import {
  getWorkouts,
  getWorkout,
  createWorkout,
  updateWorkout,
  deleteWorkout,
} from '../controllers/workoutController.js';

const workoutRouter = Router();

// Todas las rutas de este router están protegidas: authenticate se ejecuta antes que cualquiera de ellas
workoutRouter.use(authenticate);

// Una URL de colección (/) y una de elemento (/:id); el método HTTP indica la operación (REST)
workoutRouter.get('/', getWorkouts);         // leer todos
workoutRouter.get('/:id', getWorkout);       // leer uno
workoutRouter.post('/', createWorkout);      // crear
workoutRouter.put('/:id', updateWorkout);    // editar
workoutRouter.delete('/:id', deleteWorkout); // borrar

export default workoutRouter;
