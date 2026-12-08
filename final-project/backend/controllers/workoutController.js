// workoutController.js: CRUD de entrenamientos. Todas las rutas están protegidas, así que
// req.user (el usuario del token) siempre existe aquí.
import { workoutSchema } from '../schemas/workoutSchemas.js';
import { validationError, parseId } from '../utils/validation.js';
import {
  findWorkoutsByUser,
  findWorkoutByIdForUser,
  createWorkout as insertWorkout,
  updateWorkout as replaceWorkout,
  deleteWorkout as removeWorkout,
} from '../models/workoutModel.js';
import { findExercisesByWorkout } from '../models/exerciseModel.js';

// Respuestas repetidas. 404 tanto si no existe como si es de otro usuario,
// para no revelar que existe un entrenamiento con ese id.
const notFound = (res) => res.status(404).json({ error: 'workout not found' });
const malformattedId = (res) => res.status(400).json({ error: 'malformatted id' });

// GET /api/workouts
export const getWorkouts = async (req, res, next) => {
  try {
    const workouts = await findWorkoutsByUser(req.user.id);
    res.status(200).json(workouts);
  } catch (error) {
    next(error);
  }
};

// GET /api/workouts/:id -> el entrenamiento con su array de ejercicios
export const getWorkout = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return malformattedId(res);
    }

    // Primero se comprueba que el entrenamiento es del usuario; solo entonces se piden sus ejercicios
    const workout = await findWorkoutByIdForUser(id, req.user.id);
    if (!workout) {
      return notFound(res);
    }
    const exercises = await findExercisesByWorkout(id);
    res.status(200).json({ ...workout, exercises });
  } catch (error) {
    next(error);
  }
};

// POST /api/workouts
export const createWorkout = async (req, res, next) => {
  try {
    const result = workoutSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }
    // El dueño es SIEMPRE el usuario del token, nunca un user_id que venga en el body
    const workout = await insertWorkout(req.user.id, result.data);
    res.status(201).json(workout);
  } catch (error) {
    next(error);
  }
};

// PUT /api/workouts/:id
export const updateWorkout = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return malformattedId(res);
    }
    const result = workoutSchema.safeParse(req.body);
    if (!result.success) {
      return validationError(res, result.error);
    }
    const workout = await replaceWorkout(id, req.user.id, result.data);
    if (!workout) {
      return notFound(res);
    }
    res.status(200).json(workout);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/workouts/:id -> 204 No Content (se borró y no hay nada que devolver)
export const deleteWorkout = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return malformattedId(res);
    }
    const deleted = await removeWorkout(id, req.user.id);
    if (!deleted) {
      return notFound(res);
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
