// userModel.js: the only place with SQL for the users table.
// Every query is PARAMETERIZED ($1, $2...): pg sends the values separately from the SQL text,
// so a value like "' OR 1=1 --" is treated as plain data and can never change the query.
import pool from '../db/pool.js';

// Columns that are safe to send to the client (never password_hash)
const PUBLIC_COLUMNS = 'id, username, email, created_at';

// Used by login: finds a user by username OR email. It is the only query that returns
// password_hash, because the controller needs it for bcrypt.compare.
export const findUserByIdentifier = async (identifier) => {
  const result = await pool.query(
    'SELECT id, username, email, password_hash FROM users WHERE username = $1 OR email = LOWER($1)',
    [identifier]
  );
  // rows is an array; [0] is the user or undefined if there is none
  return result.rows[0] || null;
};

// Used by GET /api/auth/me: finds a user by id, without the hash
export const findUserById = async (id) => {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows[0] || null;
};

// Used by register: inserts the user and returns it (RETURNING avoids a second SELECT).
// If the username or email already exists, Postgres throws error code 23505 (unique violation),
// which the controller turns into a 409.
export const createUser = async ({ username, email, passwordHash }) => {
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING ${PUBLIC_COLUMNS}`,
    [username, email, passwordHash]
  );
  return result.rows[0];
};
