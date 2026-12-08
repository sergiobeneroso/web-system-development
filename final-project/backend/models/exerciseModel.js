// exerciseModel.js: el único sitio con SQL de la tabla exercises.
// La tabla exercises no tiene user_id: el dueño de un ejercicio es el dueño de su entrenamiento.
// Por eso la AUTORIZACIÓN se hace uniendo (JOIN) con workouts y filtrando por workouts.user_id.
import pool from '../db/pool.js';

// Columnas que se devuelven al cliente
const COLUMNS = 'id, workout_id, name, sets, reps, weight_kg, notes';

// Ejercicios de un entrenamiento, en el orden en que se añadieron.
// No filtra por usuario porque solo se llama DESPUÉS de comprobar que el entrenamiento es del usuario.
export const findExercisesByWorkout = async (workoutId) => {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM exercises WHERE workout_id = $1 ORDER BY id`,
    [workoutId]
  );
  return result.rows;
};

// POST: añade un ejercicio a un entrenamiento. El controlador comprueba ANTES que el
// entrenamiento es del usuario, así que aquí ya no hace falta filtrar por usuario.
// "?? 0" y "?? null": si no se envió el peso se guarda 0; si no se enviaron notas, NULL.
export const createExercise = async (workoutId, { name, sets, reps, weight_kg, notes }) => {
  const result = await pool.query(
    `INSERT INTO exercises (workout_id, name, sets, reps, weight_kg, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNS}`,
    [workoutId, name, sets, reps, weight_kg ?? 0, notes ?? null]
  );
  return result.rows[0];
};

// PUT: edita un ejercicio solo si su entrenamiento es del usuario.
// "UPDATE ... FROM workouts w" es la forma de hacer un JOIN dentro de un UPDATE en Postgres:
// la fila solo se actualiza si existe un entrenamiento w que sea el suyo Y pertenezca al usuario.
// Si no (no existe o es de otro), no se actualiza ninguna fila y devuelve null.
export const updateExercise = async (id, userId, { name, sets, reps, weight_kg, notes }) => {
  const result = await pool.query(
    `UPDATE exercises e
     SET name = $1, sets = $2, reps = $3, weight_kg = $4, notes = $5
     FROM workouts w
     WHERE e.id = $6 AND e.workout_id = w.id AND w.user_id = $7
     RETURNING e.id, e.workout_id, e.name, e.sets, e.reps, e.weight_kg, e.notes`,
    [name, sets, reps, weight_kg ?? 0, notes ?? null, id, userId]
  );
  return result.rows[0] || null;
};

// DELETE: borra un ejercicio solo si su entrenamiento es del usuario.
// "DELETE ... USING workouts w" es el equivalente al JOIN dentro de un DELETE.
// rowCount: 1 si se borró, 0 si no existía o era de otro usuario.
export const deleteExercise = async (id, userId) => {
  const result = await pool.query(
    `DELETE FROM exercises e
     USING workouts w
     WHERE e.id = $1 AND e.workout_id = w.id AND w.user_id = $2`,
    [id, userId]
  );
  return result.rowCount > 0;
};
