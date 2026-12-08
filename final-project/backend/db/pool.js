// pool.js: pool de conexiones único a PostgreSQL, compartido por todos los modelos.
import pg from 'pg';

const { Pool, types } = pg;

// Conversión de tipos de Postgres a JavaScript (cada tipo se identifica por un número, su OID):
// - DATE (1082): pg lo convertiría en un objeto Date a medianoche de la hora local, y al pasarlo
//   a JSON en UTC saldría el día anterior ("2026-12-01" -> "2026-11-30T23:00:00.000Z").
//   Lo dejamos como texto "YYYY-MM-DD", tal cual está en la base de datos.
// - NUMERIC (1700): pg lo devuelve como texto ("100.00") para no perder precisión. Nuestros pesos
//   (NUMERIC(6,2), máximo 9999.99) caben sin problema en un número de JavaScript.
types.setTypeParser(1082, (value) => value);
types.setTypeParser(1700, (value) => parseFloat(value));

// Un Pool mantiene varias conexiones abiertas y las reutiliza, en lugar de abrir
// una conexión nueva en cada consulta (sería lento).
// Los valores vienen del .env, así que en el código no hay credenciales escritas.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Registra los errores de conexiones inactivas (p. ej. si la base de datos se reinicia)
// en lugar de que el servidor se caiga sin avisar
pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error.message);
});

export default pool;
