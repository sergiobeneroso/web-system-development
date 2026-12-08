// exerciseModel.js: el único sitio con SQL de la tabla exercises.
// (En la fase 5 se añaden aquí las consultas de crear, editar y borrar ejercicios.)
import pool from '../db/pool.js';

// Ejercicios de un entrenamiento, en el orden en que se añadieron.
// No filtra por usuario porque solo se llama DESPUÉS de comprobar que el entrenamiento es del usuario.
export const findExercisesByWorkout = async (workoutId) => {
  const result = await pool.query(
    'SELECT id, workout_id, name, sets, reps, weight_kg, notes FROM exercises WHERE workout_id = $1 ORDER BY id',
    [workoutId]
  );
  return result.rows;
};
