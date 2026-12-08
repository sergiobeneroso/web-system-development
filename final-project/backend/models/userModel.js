// userModel.js: el único sitio con SQL de la tabla users.
// Todas las consultas son PARAMETRIZADAS ($1, $2...): pg envía los valores por separado del texto SQL,
// así que un valor como "' OR 1=1 --" se trata como un dato normal y nunca puede cambiar la consulta.
import pool from '../db/pool.js';

// Columnas que se pueden enviar al cliente sin peligro (nunca password_hash)
const PUBLIC_COLUMNS = 'id, username, email, created_at';

// La usa el login: busca un usuario por username O por email. Es la única consulta que devuelve
// password_hash, porque el controlador lo necesita para bcrypt.compare.
export const findUserByIdentifier = async (identifier) => {
  const result = await pool.query(
    'SELECT id, username, email, password_hash FROM users WHERE username = $1 OR email = LOWER($1)',
    [identifier]
  );
  // rows es un array; [0] es el usuario, o undefined si no hay ninguno
  return result.rows[0] || null;
};

// La usa GET /api/auth/me: busca un usuario por id, sin el hash
export const findUserById = async (id) => {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows[0] || null;
};

// La usa el registro: inserta el usuario y lo devuelve (RETURNING evita un segundo SELECT).
// Si el username o el email ya existen, Postgres lanza el error 23505 (unique violation),
// que el controlador convierte en un 409.
export const createUser = async ({ username, email, passwordHash }) => {
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash]
  );
  return result.rows[0];
};
