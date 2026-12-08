// exerciseService.js: llamadas al CRUD de ejercicios del backend.
import api from './axiosClient.js';

// POST /api/workouts/:workoutId/exercises -> crea un ejercicio dentro de un entrenamiento
export const createExercise = async (workoutId, exercise) => {
  const response = await api.post(`/workouts/${workoutId}/exercises`, exercise);
  return response.data;
};

// PUT /api/exercises/:id -> reemplaza el ejercicio entero y devuelve el actualizado
export const updateExercise = async (id, exercise) => {
  const response = await api.put(`/exercises/${id}`, exercise);
  return response.data;
};

// DELETE /api/exercises/:id -> 204 sin contenido
export const deleteExercise = async (id) => {
  await api.delete(`/exercises/${id}`);
};
