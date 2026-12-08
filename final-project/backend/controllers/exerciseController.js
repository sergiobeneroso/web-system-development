// exerciseController.js: crear, editar y borrar ejercicios. Todas las rutas están protegidas,
// así que req.user (el usuario del token) siempre existe aquí.
import { exerciseSchema } from '../schemas/exerciseSchemas.js';
import { validationError, parseId } from '../utils/validation.js';
import { findWorkoutByIdForUser } from '../models/workoutModel.js';
import {
  createExercise as insertExercise,
  updateExercise as replaceExercise,
  deleteExercise as removeExercise,
} from '../models/exerciseModel.js';

// Respuestas repetidas (404 tanto si no existe como si es de otro usuario, para no revelar nada)
const malformattedId = (res) => res.status(400).json({ error: 'malformatted id' });

// POST /api/workouts/:id/exercises -> añade un ejercicio al entrenamiento :id
export const createExercise = async (req, res, next) => {
  try {
    const workoutId = parseId(req.params.id);
    if (!workoutId) {
      return malformattedId(res);
    }
    const result = exerciseSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }

    // Autorización: solo se pueden añadir ejercicios a entrenamientos PROPIOS
    const workout = await findWorkoutByIdForUser(workoutId, req.user.id);
    if (!workout) {
      return res.status(404).json({ error: 'workout not found' });
    }

    const exercise = await insertExercise(workoutId, result.data);
    res.status(201).json(exercise);
  } catch (error) {
    next(error);
  }
};

// PUT /api/exercises/:id
export const updateExercise = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return malformattedId(res);
    }
    const result = exerciseSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }
    // El modelo ya comprueba con el JOIN que el ejercicio es del usuario
    const exercise = await replaceExercise(id, req.user.id, result.data);
    if (!exercise) {
      return res.status(404).json({ error: 'exercise not found' });
    }
    res.status(200).json(exercise);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/exercises/:id -> 204 No Content
export const deleteExercise = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return malformattedId(res);
    }
    const deleted = await removeExercise(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'exercise not found' });
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
