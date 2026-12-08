// pool.js: single connection pool to PostgreSQL, shared by every model.
import pg from 'pg';

const { Pool } = pg;

// A Pool keeps several connections open and reuses them, instead of opening
// a new connection for every query (which would be slow).
// The values come from .env, so no credentials are written in the code.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Logs errors of idle connections (e.g. the database restarts) instead of crashing silently
pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error.message);
});

export default pool;
