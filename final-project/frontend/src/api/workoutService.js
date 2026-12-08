// workoutService.js: llamadas al CRUD de entrenamientos del backend.
// El token lo añade el interceptor de axiosClient, así que aquí no hace falta tocarlo.
import api from './axiosClient.js';

// GET /api/workouts -> array de entrenamientos del usuario (con exercise_count)
export const getWorkouts = async () => {
  const response = await api.get('/workouts');
  return response.data;
};

// GET /api/workouts/:id -> un entrenamiento con su array "exercises"
export const getWorkout = async (id) => {
  const response = await api.get(`/workouts/${id}`);
  return response.data;
};

// POST /api/workouts -> devuelve el entrenamiento creado (con su id)
export const createWorkout = async (workout) => {
  const response = await api.post('/workouts', workout);
  return response.data;
};

// PUT /api/workouts/:id -> reemplaza el entrenamiento entero y devuelve el actualizado
export const updateWorkout = async (id, workout) => {
  const response = await api.put(`/workouts/${id}`, workout);
  return response.data;
};

// DELETE /api/workouts/:id -> 204 sin contenido (sus ejercicios se borran en CASCADE)
export const deleteWorkout = async (id) => {
  await api.delete(`/workouts/${id}`);
};
