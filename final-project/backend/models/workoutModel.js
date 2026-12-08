// workoutModel.js: el único sitio con SQL de la tabla workouts.
// AUTORIZACIÓN: todas las consultas filtran por user_id (el usuario del token), así que un usuario
// solo puede leer, editar o borrar SUS entrenamientos. Siempre con parámetros $1, $2...
import pool from '../db/pool.js';

// Columnas que se devuelven al cliente (user_id no hace falta: siempre es el del token)
const COLUMNS = 'id, title, workout_date, duration_min, notes, created_at, updated_at';

// GET /api/workouts: entrenamientos del usuario, del más reciente al más antiguo, con su nº de ejercicios.
// LEFT JOIN para que también salgan los entrenamientos sin ejercicios (con 0).
// COUNT devuelve un BIGINT, que pg entrega como texto; ::int lo convierte en un entero normal.
export const findWorkoutsByUser = async (userId) => {
  const result = await pool.query(
    `SELECT w.id, w.title, w.workout_date, w.duration_min, w.notes, w.created_at, w.updated_at,
            COUNT(e.id)::int AS exercise_count
     FROM workouts w
     LEFT JOIN exercises e ON e.workout_id = w.id
     WHERE w.user_id = $1
     GROUP BY w.id
     ORDER BY w.workout_date DESC, w.id DESC`,
    [userId]
  );
  return result.rows;
};

// Un entrenamiento concreto, solo si es del usuario. Si no existe O es de otro, devuelve null.
export const findWorkoutByIdForUser = async (id, userId) => {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM workouts WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return result.rows[0] || null;
};

// POST: inserta el entrenamiento a nombre del usuario del token y lo devuelve con RETURNING.
// "?? null" convierte un campo opcional que no se envió (undefined) en NULL para la base de datos.
export const createWorkout = async (userId, { title, workout_date, duration_min, notes }) => {
  const result = await pool.query(
    `INSERT INTO workouts (user_id, title, workout_date, duration_min, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNS}`,
    [userId, title, workout_date, duration_min ?? null, notes ?? null]
  );
  return result.rows[0];
};

// PUT: reemplaza los campos y actualiza updated_at. El "AND user_id = $6" impide editar
// entrenamientos de otro usuario: en ese caso no se actualiza ninguna fila y devuelve null.
export const updateWorkout = async (id, userId, { title, workout_date, duration_min, notes }) => {
  const result = await pool.query(
    `UPDATE workouts
     SET title = $1, workout_date = $2, duration_min = $3, notes = $4, updated_at = now()
     WHERE id = $5 AND user_id = $6
     RETURNING ${COLUMNS}`,
    [title, workout_date, duration_min ?? null, notes ?? null, id, userId]
  );
  return result.rows[0] || null;
};

// DELETE: borra el entrenamiento (sus ejercicios se borran solos por el ON DELETE CASCADE).
// rowCount es el número de filas borradas: 1 si se borró, 0 si no existía o era de otro usuario.
export const deleteWorkout = async (id, userId) => {
  const result = await pool.query('DELETE FROM workouts WHERE id = $1 AND user_id = $2', [id, userId]);
  return result.rowCount > 0;
};
